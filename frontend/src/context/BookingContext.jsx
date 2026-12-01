import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { recordAudit } from '../utils/auditLogger';

const BookingContext = createContext(null);
const KEY = 'sf_bookings';

const toTimeStr = (hour) => `${String(Number(hour) || 0).padStart(2, '0')}:00:00`;
const toHour = (timeStr) => parseInt(String(timeStr || '0'), 10) || 0;
const formatKode = (id) => `BK-${String(id).padStart(5, '0')}`;

const INITIAL_BOOKINGS = [
  {
    kode: 'BK-00001',
    penyewaId: 'penyewa1',
    namaPenyewa: 'Penyewa Pertama',
    telepon: '081234567890',
    lapanganId: 1,
    namaLapangan: 'Lapangan Futsal A',
    jenisLapangan: 'Futsal',
    tanggal: new Date().toISOString().slice(0, 10),
    mulai: 18,
    selesai: 20,
    durasi: 2,
    tarif: 75000,
    rincianTarif: [75000, 75000],
    total: 150000,
    status: 'dibayar',
    metode: 'Tunai',
    catatan: '',
    dibuatPada: new Date().toISOString(),
  },
];

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      return saved !== null ? JSON.parse(saved) : INITIAL_BOOKINGS;
    } catch {
      return INITIAL_BOOKINGS;
    }
  });
  const [serverSlots, setServerSlots] = useState({});

  const syncBookings = useCallback(async () => {
    if (!localStorage.getItem('sf_token')) return;
    try {
      const res = await api.get('/booking', { params: { limit: 200, page: 1 } });
      const rows = (res.data?.data || []).map((b) => {
        const mulai = toHour(b.jam_mulai);
        const selesai = toHour(b.jam_selesai);
        const durasi = Number(b.durasi_jam) || Math.max(1, selesai - mulai);
        const total = Number(b.total_biaya) || 0;
        return {
          id: b.id,
          kode: formatKode(b.id),
          penyewaId: b.user_id,
          namaPenyewa: b.nama_penyewa,
          telepon: '',
          lapanganId: b.lapangan_id,
          namaLapangan: b.nama_lapangan,
          jenisLapangan: '',
          tanggal: String(b.tanggal).slice(0, 10),
          mulai,
          selesai,
          durasi,
          tarif: Math.round(total / durasi),
          rincianTarif: Array(durasi).fill(Math.round(total / durasi)),
          total,
          status: b.status,
          metode: 'Tunai',
          catatan: '',
          dibuatPada: b.created_at,
        };
      });
      setBookings(rows);
    } catch {
      // Backend offline -> gunakan localStorage
    }
  }, []);

  useEffect(() => {
    syncBookings();
    const onAuth = () => syncBookings();
    window.addEventListener('sf:auth-changed', onAuth);
    return () => window.removeEventListener('sf:auth-changed', onAuth);
  }, [syncBookings]);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(bookings));
  }, [bookings]);

  //Jadwal bentrok
  const fetchSlotTerisi = useCallback(async (lapanganId, tanggal) => {
    if (!lapanganId || !tanggal) return;
    try {
      const res = await api.get(`/lapangan/${lapanganId}/slots`, {
        params: { tanggal },
      });
      const rows = res.data?.data || [];
      const hours = [];
      rows.forEach((r) => {
        const s = toHour(r.jam_mulai);
        const e = toHour(r.jam_selesai);
        for (let h = s; h < e; h++) {
          hours.push(h);
        }
      });
      setServerSlots((prev) => ({
        ...prev,
        [`${lapanganId}_${tanggal}`]: hours,
      }));
    } catch {
      // Backend offline -> gunakan data lokal
    }
  }, []);

  const slotTerisi = (lapanganId, tanggal) => {
    const slots = new Set();

    const cached = serverSlots[`${lapanganId}_${tanggal}`];
    if (Array.isArray(cached)) {
      cached.forEach((h) => slots.add(h));
    }

    bookings
      .filter(
        (b) =>
          b.status !== 'dibatalkan' &&
          Number(b.lapanganId) === Number(lapanganId) &&
          b.tanggal === tanggal
      )
      .forEach((b) => {
        for (let h = b.mulai; h < b.selesai; h++) {
          slots.add(h);
        }
      });

    return slots;
  };

  const addBooking = async (data) => {
    if (localStorage.getItem('sf_token')) {
      try {
        const res = await api.post('/booking', {
          lapangan_id: data.lapanganId,
          tanggal: data.tanggal,
          jam_mulai: toTimeStr(data.mulai),
          jam_selesai: toTimeStr(data.selesai),
          user_id: data.userId || undefined,
        });
        const serverData = res.data?.data || {};
        const serverId = serverData.id;
        const realKode = serverId ? formatKode(serverId) : formatKode(Date.now());
        const baru = {
          ...data,
          id: serverId,
          kode: realKode,
          total: serverData.total_biaya !== undefined ? Number(serverData.total_biaya) : data.total,
          status: serverData.status || data.status,
          dibuatPada: new Date().toISOString(),
        };
        setBookings((prev) => [baru, ...prev]);

        recordAudit({
          aktor: baru.namaPenyewa || 'Pengguna',
          aksi: 'Booking',
          objek: baru.kode,
          ringkasan: `${baru.namaLapangan} · ${baru.tanggal} (${baru.mulai}:00–${baru.selesai}:00)`,
        });

        return baru;
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal membuat booking');
        }
      }
    }

    const nomor = bookings
      .map((b) => Number(String(b.kode || '').replace(/\D+/g, '')))
      .filter(Number.isFinite);

    const next = nomor.length ? Math.max(...nomor) + 1 : 1;
    const baru = {
      ...data,
      kode: formatKode(next),
      dibuatPada: new Date().toISOString(),
    };

    setBookings((prev) => [baru, ...prev]);

    recordAudit({
      aktor: baru.namaPenyewa || 'Pengguna',
      aksi: 'Booking',
      objek: baru.kode,
      ringkasan: `${baru.namaLapangan} · ${baru.tanggal} (${baru.mulai}:00–${baru.selesai}:00)`,
    });

    return baru;
  };

  const updateStatus = (kode, status, aktor = 'Petugas') => {
    const target = bookings.find((b) => b.kode === kode);

    setBookings((prev) =>
      prev.map((b) => (b.kode === kode ? { ...b, status } : b))
    );

    if (localStorage.getItem('sf_token') && target?.id) {
      const endpointMap = {
        dibayar: `/booking/${target.id}/confirm-payment`,
        dikonfirmasi: `/booking/${target.id}/confirm-payment`,
        dibatalkan: `/booking/${target.id}/cancel`,
        selesai: `/booking/${target.id}/complete`,
      };
      const ep = endpointMap[status];
      if (ep) {
        api.patch(ep).catch((err) => console.error('Gagal update status di database:', err));
      }
    }

    const aksiMap = {
      dibayar: 'Bayar',
      dikonfirmasi: 'Bayar',
      dibatalkan: 'Batal',
      ditolak: 'Tolak pembayaran',
      selesai: 'Selesai',
    };

    recordAudit({
      aktor,
      aksi: aksiMap[status] || `Status: ${status}`,
      objek: kode,
      ringkasan: `Status diubah menjadi ${status.replaceAll('_', ' ')}`,
    });
  };

  const getByKode = (kode) => {
    if (!kode) return undefined;
    const clean = String(kode).trim().toLowerCase();
    const numOnly = clean.replace(/\D+/g, '');
    return bookings.find(
      (b) =>
        String(b.kode || '').toLowerCase() === clean ||
        (b.id && String(b.id) === clean) ||
        (b.id && numOnly && Number(b.id) === Number(numOnly))
    );
  };

  const getBookingPenyewa = (userOrId) => {
    let userObj = null;
    if (userOrId && typeof userOrId === 'object') {
      userObj = userOrId;
    } else {
      try {
        userObj = JSON.parse(localStorage.getItem('sf_user'));
      } catch {
        userObj = null;
      }
    }

    const idMatch = userObj?.id;
    const usernameMatch = typeof userOrId === 'string' ? userOrId : userObj?.username;
    const namaMatch = userObj?.nama;

    return bookings.filter((b) => {
      if (idMatch && Number(b.penyewaId) === Number(idMatch)) return true;
      if (usernameMatch && String(b.penyewaId).toLowerCase() === String(usernameMatch).toLowerCase()) return true;
      if (namaMatch && String(b.namaPenyewa || '').toLowerCase() === String(namaMatch).toLowerCase()) return true;
      return false;
    });
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        slotTerisi,
        fetchSlotTerisi,
        addBooking,
        updateStatus,
        getByKode,
        getBookingPenyewa,
        syncBookings,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export const useBookings = () => useContext(BookingContext);
