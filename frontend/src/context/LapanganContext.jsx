import { createContext, useContext, useEffect, useCallback } from 'react';
import api from '../api/axios';
import usePersistentState from '../hooks/usePersistentState';
import { hariKe } from '../utils/hari';

const LapanganContext = createContext(null);

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/api\/?$/, '');

const nextId = (list) =>
  list.length
    ? Math.max(...list.map((x) => x.id)) + 1
    : 1;

const toTimeStr = (hour) => `${String(Number(hour) || 0).padStart(2, '0')}:00:00`;
const toHour = (timeStr, fallback = 8) => {
  if (typeof timeStr === 'number') return timeStr;
  const parsed = parseInt(String(timeStr || ''), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const formatFotoUrl = (gambar) => {
  if (!gambar) return '';
  if (gambar.startsWith('http') || gambar.startsWith('data:')) return gambar;
  if (gambar.startsWith('/uploads')) return `${API_ORIGIN}${gambar}`;
  return gambar;
};

const INITIAL_JENIS = [
  { id: 1, nama: 'Sepak Bola', deskripsi: 'Lapangan rumput ukuran standar penuh', status: 'aktif' },
  { id: 2, nama: 'Mini Soccer', deskripsi: 'Lapangan rumput sintetis 7v7 / 9v9', status: 'aktif' },
  { id: 3, nama: 'Futsal', deskripsi: 'Lapangan rumput sintetis & vinyl indoor', status: 'aktif' },
  { id: 4, nama: 'Voli', deskripsi: 'Lapangan voli indoor/outdoor standar', status: 'aktif' },
  { id: 5, nama: 'Tennis', deskripsi: 'Lapangan hard court / clay', status: 'aktif' },
  { id: 6, nama: 'Padel', deskripsi: 'Lapangan padel kaca dengan rumput biru/teal', status: 'aktif' },
  { id: 7, nama: 'Badminton', deskripsi: 'Lapangan karpet standar BWF', status: 'aktif' },
];

const INITIAL_LAPANGAN = [
  {
    id: 1,
    nama: 'Lapangan Futsal A',
    jenisId: 3,
    fasilitas: ['Toilet', 'Parkir', 'Ruang ganti', 'Kantin'],
    jamBuka: 8,
    jamTutup: 23,
    jamMulaiLampu: 17,
    deskripsi: 'Lapangan futsal indoor dengan rumput sintetis standar nasional.',
    status: 'aktif',
    foto: '',
  },
  {
    id: 2,
    nama: 'Lapangan Badminton A',
    jenisId: 7,
    fasilitas: ['Toilet', 'Parkir', 'Sewa raket'],
    jamBuka: 8,
    jamTutup: 21,
    jamMulaiLampu: 17,
    deskripsi: 'Lapangan badminton karpet anti-slip dengan pencahayaan LED.',
    status: 'aktif',
    foto: '',
  },
  {
    id: 3,
    nama: 'Lapangan Voli A',
    jenisId: 4,
    fasilitas: ['Toilet', 'Parkir', 'Ruang ganti'],
    jamBuka: 8,
    jamTutup: 22,
    jamMulaiLampu: 17,
    deskripsi: 'Lapangan voli standar dengan pencahayaan lengkap.',
    status: 'aktif',
    foto: '',
  },
];

const INITIAL_TARIF = [
  { id: 1, jenisId: 3, hariMulai: 1, hariSelesai: 5, jamMulai: 8, jamSelesai: 17, tarif: 50000, berlakuMulai: '2026-01-01' },
  { id: 2, jenisId: 3, hariMulai: 1, hariSelesai: 5, jamMulai: 17, jamSelesai: 23, tarif: 75000, berlakuMulai: '2026-01-01' },
  { id: 3, jenisId: 3, hariMulai: 6, hariSelesai: 7, jamMulai: 8, jamSelesai: 17, tarif: 75000, berlakuMulai: '2026-01-01' },
  { id: 4, jenisId: 3, hariMulai: 6, hariSelesai: 7, jamMulai: 17, jamSelesai: 23, tarif: 100000, berlakuMulai: '2026-01-01' },
];

export function LapanganProvider({ children }) {
  const [jenisList, setJenisList] = usePersistentState('sf_jenis', INITIAL_JENIS);
  const [lapanganRaw, setLapanganRaw] = usePersistentState('sf_lapangan', INITIAL_LAPANGAN);
  const [tarifList, setTarifList] = usePersistentState('sf_tarif', INITIAL_TARIF);

  const syncFromBackend = useCallback(async () => {
    try {
      const [resJenis, resLap, resTarif] = await Promise.all([
        api.get('/jenis-lapangan'),
        api.get('/lapangan'),
        api.get('/tarif'),
      ]);

      const apiJenis = (resJenis.data?.data || []).map((j) => ({
        id: j.id,
        nama: j.nama,
        deskripsi: j.deskripsi || '',
        status: 'aktif',
      }));

      const apiLap = (resLap.data?.data || []).map((l) => ({
        id: l.id,
        nama: l.nama,
        jenisId: l.jenis_id,
        fasilitas: ['Toilet', 'Parkir'],
        jamBuka: toHour(l.jam_buka, 8),
        jamTutup: toHour(l.jam_tutup, 22),
        jamMulaiLampu: toHour(l.jam_mulai_lampu, 17),
        deskripsi: l.deskripsi || '',
        status: l.status || 'aktif',
        foto: formatFotoUrl(l.gambar),
      }));

      const apiTarif = (resTarif.data?.data || []).map((t) => {
        const lap = apiLap.find((l) => l.id === t.lapangan_id);
        const jamBuka = lap?.jamBuka ?? 8;
        const jamTutup = lap?.jamTutup ?? 23;
        const jamLampu = lap?.jamMulaiLampu ?? 17;
        const isWeekend = t.tipe_hari === 'weekend';
        const pakaiLampu = Number(t.pakai_lampu) === 1;

        return {
          id: t.id,
          lapanganId: t.lapangan_id,
          jenisId: lap?.jenisId ?? 0,
          tipeHari: t.tipe_hari,
          pakaiLampu: Number(t.pakai_lampu),
          hariMulai: isWeekend ? 6 : 1,
          hariSelesai: isWeekend ? 7 : 5,
          jamMulai: pakaiLampu ? jamLampu : jamBuka,
          jamSelesai: pakaiLampu ? jamTutup : jamLampu,
          tarif: Number(t.harga_per_jam),
          berlakuMulai: '2026-01-01',
        };
      });

      if (apiJenis.length) setJenisList(apiJenis);
      if (apiLap.length) setLapanganRaw(apiLap);
      if (apiTarif.length) setTarifList(apiTarif);
    } catch {
      // Backend offline -> tetap gunakan data localStorage
    }
  }, [setJenisList, setLapanganRaw, setTarifList]);

  useEffect(() => {
    syncFromBackend();
  }, [syncFromBackend]);

  // Tarif per jam (total biaya)
  const tarifJam = (jenisId, tanggal, jam, lapanganId = null) => {
    const hari = hariKe(tanggal);

    const cocok = (x) =>
      x.hariMulai <= hari &&
      hari <= x.hariSelesai &&
      x.jamMulai <= jam &&
      jam < x.jamSelesai &&
      x.berlakuMulai <= tanggal;

    const t =
      (lapanganId && tarifList.find((x) => Number(x.lapanganId) === Number(lapanganId) && cocok(x))) ||
      tarifList.find((x) => x.jenisId === jenisId && cocok(x));

    return t ? t.tarif : null;
  };

  // Menghitung biaya booking
  const hitungBiaya = (jenisId, tanggal, mulai, durasi) => {
    const perJam = Array.from(
      { length: durasi },
      (_, i) => tarifJam(jenisId, tanggal, mulai + i)
    );

    const lengkap = perJam.every((x) => x !== null);
    const total = lengkap
      ? perJam.reduce((a, b) => a + b, 0)
      : 0;

    const seragam =
      lengkap && perJam.every((x) => x === perJam[0])
        ? perJam[0]
        : null;

    return { perJam, lengkap, total, seragam };
  };

  const hargaMulai = (jenisId) => {
    const harga = tarifList
      .filter((t) => t.jenisId === jenisId)
      .map((t) => t.tarif);

    return harga.length ? Math.min(...harga) : null;
  };

  const jenisNama = (id) =>
    jenisList.find((j) => j.id === id)?.nama ?? '-';

  const lapanganList = lapanganRaw.map((l) => ({
    ...l,
    jenis: jenisNama(l.jenisId),
    hargaMulai: hargaMulai(l.jenisId),
  }));

  const lapanganAktif = lapanganList.filter(
    (l) =>
      l.status === 'aktif' &&
      (jenisList.find((j) => j.id === l.jenisId)?.status ?? 'aktif') === 'aktif'
  );

  const getLapangan = (id) =>
    lapanganList.find((l) => l.id === Number(id));

  const namaLapangan = (id) =>
    getLapangan(id)?.nama ?? 'Lapangan dihapus';

  // CRUD jenis lapangan
  const addJenis = async (d) => {
    if (localStorage.getItem('sf_token')) {
      try {
        const res = await api.post('/jenis-lapangan', { nama: d.nama });
        const newId = res.data?.id;
        setJenisList((p) => [...p, { ...d, id: newId || nextId(p) }]);
        return;
      } catch (err) {
        console.error('Gagal simpan jenis ke database:', err);
      }
    }
    setJenisList((p) => [...p, { ...d, id: nextId(p) }]);
  };

  const updateJenis = async (id, d) => {
    if (localStorage.getItem('sf_token')) {
      try {
        await api.put(`/jenis-lapangan/${id}`, { nama: d.nama });
      } catch (err) {
        console.error('Gagal update jenis ke database:', err);
      }
    }
    setJenisList((p) =>
      p.map((x) => (x.id === id ? { ...x, ...d } : x))
    );
  };

  const deleteJenis = async (id) => {
    if (localStorage.getItem('sf_token')) {
      try {
        await api.delete(`/jenis-lapangan/${id}`);
      } catch (err) {
        console.error('Gagal hapus jenis di database:', err);
      }
    }
    setJenisList((p) => p.filter((x) => x.id !== id));
  };

  // CRUD lapangan
  const addLapangan = async (d) => {
    if (localStorage.getItem('sf_token')) {
      try {
        const gambarVal = d.foto && !d.foto.startsWith('data:')
          ? d.foto.replace(API_ORIGIN, '')
          : null;
        const res = await api.post('/lapangan', {
          nama: d.nama,
          jenis_id: d.jenisId,
          gambar: gambarVal,
          deskripsi: d.deskripsi || null,
          jam_buka: toTimeStr(d.jamBuka),
          jam_tutup: toTimeStr(d.jamTutup),
          jam_mulai_lampu: toTimeStr(d.jamMulaiLampu ?? 17),
        });
        const newId = res.data?.id || nextId(lapanganRaw);
        const baru = { ...d, id: newId };
        setLapanganRaw((p) => [...p, baru]);
        return baru;
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal menambah lapangan');
        }
      }
    }
    const baru = { ...d, id: nextId(lapanganRaw) };
    setLapanganRaw((p) => [...p, baru]);
    return baru;
  };

  const updateLapangan = async (id, d) => {
    if (localStorage.getItem('sf_token')) {
      try {
        const gambarVal = d.foto && !d.foto.startsWith('data:')
          ? d.foto.replace(API_ORIGIN, '')
          : null;
        await api.put(`/lapangan/${id}`, {
          nama: d.nama,
          jenis_id: d.jenisId,
          gambar: gambarVal,
          deskripsi: d.deskripsi || null,
          jam_buka: toTimeStr(d.jamBuka),
          jam_tutup: toTimeStr(d.jamTutup),
          jam_mulai_lampu: toTimeStr(d.jamMulaiLampu ?? 17),
        });
        if (d.status === 'nonaktif') {
          await api.patch(`/lapangan/${id}/deactivate`);
        }
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal memperbarui lapangan');
        }
      }
    }
    setLapanganRaw((p) =>
      p.map((x) => (x.id === id ? { ...x, ...d } : x))
    );
  };

  const deleteLapangan = async (id) => {
    if (localStorage.getItem('sf_token')) {
      try {
        await api.delete(`/lapangan/${id}`);
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal menghapus lapangan');
        }
      }
    }
    setLapanganRaw((p) => p.filter((x) => x.id !== id));
    setTarifList((p) => p.filter((t) => Number(t.lapanganId) !== Number(id)));
  };

  // CRUD tarif
  const addTarif = async (d) => {
    const lapTarget =
      lapanganRaw.find((l) => Number(l.id) === Number(d.lapanganId)) ||
      lapanganRaw.find((l) => Number(l.jenisId) === Number(d.jenisId));
    const jenisId = d.jenisId || lapTarget?.jenisId || 0;
    const lapanganId = Number(d.lapanganId || lapTarget?.id || 0);

    if (localStorage.getItem('sf_token') && lapanganId) {
      try {
        const tipeHari = Number(d.hariMulai) >= 6 ? 'weekend' : 'weekday';
        const pakaiLampu = Number(d.jamMulai) >= (lapTarget?.jamMulaiLampu ?? 17) ? 1 : 0;
        const res = await api.post('/tarif', {
          lapangan_id: lapanganId,
          tipe_hari: tipeHari,
          pakai_lampu: pakaiLampu,
          harga_per_jam: Number(d.tarif),
        });
        setTarifList((p) => [
          ...p,
          { ...d, id: res.data?.id || nextId(p), lapanganId, jenisId },
        ]);
        return;
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal menambah tarif ke database');
        }
      }
    }
    setTarifList((p) => [...p, { ...d, id: nextId(p), lapanganId, jenisId }]);
  };

  const updateTarif = async (id, d) => {
    const existing = tarifList.find((x) => x.id === id);
    const lapTarget =
      lapanganRaw.find((l) => Number(l.id) === Number(d.lapanganId || existing?.lapanganId)) ||
      lapanganRaw.find((l) => Number(l.jenisId) === Number(d.jenisId));
    const lapId = Number(d.lapanganId || existing?.lapanganId || lapTarget?.id || 0);
    const jenisId = d.jenisId || lapTarget?.jenisId || existing?.jenisId || 0;

    if (localStorage.getItem('sf_token') && lapId) {
      try {
        const tipeHari = Number(d.hariMulai) >= 6 ? 'weekend' : 'weekday';
        const pakaiLampu = Number(d.jamMulai) >= (lapTarget?.jamMulaiLampu ?? 17) ? 1 : 0;
        await api.put(`/tarif/${id}`, {
          lapangan_id: lapId,
          tipe_hari: tipeHari,
          pakai_lampu: pakaiLampu,
          harga_per_jam: Number(d.tarif),
        });
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal memperbarui tarif di database');
        }
      }
    }
    setTarifList((p) =>
      p.map((x) => (x.id === id ? { ...x, ...d, lapanganId: lapId, jenisId } : x))
    );
  };

  const deleteTarif = async (id) => {
    if (localStorage.getItem('sf_token')) {
      try {
        await api.delete(`/tarif/${id}`);
      } catch (err) {
        if (err.response) {
          throw new Error(err.response.data?.message || 'Gagal menghapus tarif');
        }
      }
    }
    setTarifList((p) => p.filter((x) => x.id !== id));
  };

  return (
    <LapanganContext.Provider
      value={{
        jenisList,
        addJenis,
        updateJenis,
        deleteJenis,

        lapanganList,
        lapanganAktif,
        getLapangan,
        namaLapangan,
        addLapangan,
        updateLapangan,
        deleteLapangan,

        tarifList,
        addTarif,
        updateTarif,
        deleteTarif,

        tarifJam,
        hitungBiaya,
        hargaMulai,
        syncFromBackend,
      }}
    >
      {children}
    </LapanganContext.Provider>
  );
}

export const useLapangan = () => useContext(LapanganContext);
