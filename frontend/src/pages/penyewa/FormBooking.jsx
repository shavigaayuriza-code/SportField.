
import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { useLapangan } from '../../context/LapanganContext';

import { formatRupiah } from '../../utils/formatRupiah';
import {
  tglPanjang,
  rentangJam,
  hariIni,
} from '../../utils/formatTanggal';

import PageHeader from '../../components/ui/PageHeader';
import Stepper from '../../components/ui/Stepper';

export default function FormBooking() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const navigate = useNavigate();

  const { user } = useAuth();

  const { slotTerisi, fetchSlotTerisi, addBooking } = useBookings();

  const {
    lapanganAktif,
    getLapangan,
    hitungBiaya,
  } = useLapangan();

  const lapAwal = getLapangan(id);

  const [form, setForm] = useState(() => ({
    lapanganId: Number(id),
    tanggal: sp.get('tanggal') || hariIni(),
    mulai: sp.get('jam') !== null
      ? Number(sp.get('jam'))
      : lapAwal?.jamBuka ?? 8,
    durasi: 1,
    metode: 'Tunai',
    catatan: '',
    setuju: false,
  }));

  const [error, setError] = useState('');

  const set = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    setError('');
  };

  const lap = getLapangan(form.lapanganId);

  useEffect(() => {
    if (lap?.id && form.tanggal) {
      fetchSlotTerisi(lap.id, form.tanggal);
    }
  }, [lap?.id, form.tanggal, fetchSlotTerisi]);

  if (!user) {
    return (
      <div className="card">
        <p>Silakan login terlebih dahulu.</p>
        <Link to="/login" className="link">
          Login
        </Link>
      </div>
    );
  }

  if (!lap || lap.status !== 'aktif') {
    return (
      <div className="card">
        <p>Lapangan tidak tersedia.</p>
        <Link to="/penyewa/lapangan" className="link">
          Kembali ke daftar lapangan
        </Link>
      </div>
    );
  }

  // Slot yang sudah terisi (variabel bentrok)
  const terisi = slotTerisi(
    lap.id,
    form.tanggal
  );

  // Memeriksa bentrok jadwal
  const bentrok = Array.from(
    { length: form.durasi },
    (_, i) => form.mulai + i
  ).some((h) => terisi.has(h));

  const selesai = form.mulai + form.durasi;

  const lewatTutup = selesai > lap.jamTutup;

  // Menghitung durasi maksimal berdasarkan slot kosong
  let maxDurasi = 0;

  for (let i = 0; i < 4; i++) {
    const h = form.mulai + i;

    if (h >= lap.jamTutup || terisi.has(h)) {
      break;
    }

    maxDurasi++;
  }

  const durasiOptions = Array.from(
    { length: maxDurasi },
    (_, i) => i + 1
  );

  //Pemanggilan total biaya
  const biaya = hitungBiaya(
    lap.jenisId,
    form.tanggal,
    form.mulai,
    form.durasi
  );

  // Pilihan jam mulai
  const jamOptions = Array.from(
    { length: Math.max(0, lap.jamTutup - lap.jamBuka) },
    (_, i) => lap.jamBuka + i
  );

  // Mengganti lapangan
  const pilihLapangan = (value) => {
    const lapBaru = lapanganAktif.find(
      (l) => l.id === Number(value)
    );

    if (!lapBaru) return;

    setForm((prev) => ({
      ...prev,
      lapanganId: lapBaru.id,
      mulai: lapBaru.jamBuka,
      durasi: 1,
    }));

    setError('');
  };

  // Mengganti jam mulai
  const pilihJam = (value) => {
    setForm((prev) => ({
      ...prev,
      mulai: Number(value),
      durasi: 1,
    }));

    setError('');
  };

  // Proses booking
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user || user.role !== 'penyewa') {
      setError('Akun tidak memiliki akses untuk membuat booking.');
      return;
    }

    if (form.tanggal < hariIni()) {
      setError('Tanggal bermain tidak boleh sudah lewat.');
      return;
    }

    if (!Number.isInteger(form.mulai) ||
      !Number.isInteger(form.durasi) ||
      form.durasi < 1) {
      setError('Jam mulai dan durasi tidak valid.');
      return;
    }

    if (form.mulai < lap.jamBuka) {
      setError('Jam mulai berada di luar jam operasional.');
      return;
    }

    if (bentrok) {
      setError('Jadwal sudah terisi. Silakan pilih jam lain.');
      return;
    }

    if (lewatTutup) {
      setError(
        `Booking melewati jam tutup (${lap.jamTutup}:00).`
      );
      return;
    }

    if (!biaya.lengkap) {
      setError(
        'Tarif untuk jam yang dipilih belum diatur. Hubungi pengelola.'
      );
      return;
    }

    if (!form.setuju) {
      setError(
        'Setujui aturan dan kebijakan pembatalan terlebih dahulu.'
      );
      return;
    }

    try {
      const bookingBaru = await addBooking({
        penyewaId: user.id || user.username,
        userId: user.id,
        namaPenyewa: user.nama,
        lapanganId: lap.id,
        namaLapangan: lap.nama,
        jenisLapangan: lap.jenis,
        tanggal: form.tanggal,
        mulai: form.mulai,
        selesai,
        durasi: form.durasi,
        tarif: biaya.seragam,
        rincianTarif: biaya.perJam,
        total: biaya.total,
        status: 'menunggu_pembayaran',
        metode: form.metode,
        catatan: form.catatan.trim(),
      });

      navigate(`/penyewa/bukti/${bookingBaru.kode}`);
    } catch (err) {
      setError(err.message || 'Gagal membuat booking.');
    }
  };

  return (
    <>
      <PageHeader title="Form Booking" />

      <Stepper
        steps={[
          'Pilih lapangan',
          'Isi booking',
          'Pembayaran',
        ]}
        current={2}
      />

      <form
        className="grid-side"
        onSubmit={handleSubmit}
      >
        <div className="card">
          <h3 className="card-title">
            Data booking
          </h3>

          {error && (
            <p className="alert alert-error">
              {error}
            </p>
          )}

          {!error && bentrok && (
            <p className="alert alert-error">
              Slot ini sudah terisi.
            </p>
          )}

          {!error && !biaya.lengkap && (
            <p className="alert alert-error">
              Tarif untuk jam yang dipilih belum diatur.
            </p>
          )}

          {/* Nama penyewa */}
          <div className="field">
            <label>Nama penyewa</label>
            <input
              className="input"
              value={user.nama || ''}
              readOnly
            />
          </div>

          {/* Lapangan dan tanggal */}
          <div className="form-row">
            <div className="field">
              <label>Lapangan</label>

              <select
                className="input"
                value={form.lapanganId}
                onChange={(e) =>
                  pilihLapangan(e.target.value)
                }
                required
              >
                {lapanganAktif.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Tanggal bermain</label>

              <input
                className="input"
                type="date"
                min={hariIni()}
                value={form.tanggal}
                onChange={(e) => {
                  set('tanggal', e.target.value);
                }}
                required
              />
            </div>
          </div>

          {/* Jam dan durasi */}
          <div className="form-row">
            <div className="field">
              <label>Waktu mulai</label>

              <select
                className="input"
                value={form.mulai}
                onChange={(e) =>
                  pilihJam(e.target.value)
                }
                required
              >
                {jamOptions.map((h) => (
                  <option
                    key={h}
                    value={h}
                    disabled={terisi.has(h)}
                  >
                    {String(h).padStart(2, '0')}:00
                    {terisi.has(h) ? ' (Terisi)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Durasi</label>

              <select
                className="input"
                value={form.durasi}
                onChange={(e) =>
                  set('durasi', Number(e.target.value))
                }
                disabled={durasiOptions.length === 0}
                required
              >
                {durasiOptions.map((d) => (
                  <option key={d} value={d}>
                    {d} jam
                  </option>
                ))}
              </select>
            </div>
          </div>

          {maxDurasi === 0 && (
            <p className="alert alert-error">
              Tidak ada slot tersedia pada jam tersebut.
            </p>
          )}

          {/* Metode pembayaran */}
          <div className="field">
            <label>Metode pembayaran</label>

            <select
              className="input"
              value={form.metode}
              onChange={(e) =>
                set('metode', e.target.value)
              }
            >

              <option value="Tunai">
                Tunai
              </option>
            </select>
          </div>

          {/* Catatan */}
          <div className="field">
            <label>Catatan (opsional)</label>

            <input
              className="input"
              placeholder="Tambahkan kebutuhan khusus..."
              value={form.catatan}
              onChange={(e) =>
                set('catatan', e.target.value)
              }
            />
          </div>

          {/* Persetujuan */}
          <label className="checkbox">
            <input
              type="checkbox"
              checked={form.setuju}
              onChange={(e) =>
                set('setuju', e.target.checked)
              }
            />

            Saya menyetujui aturan dan kebijakan pembatalan.
          </label>
        </div>

        {/* Ringkasan biaya */}
        <div className="stack">
          <div className="card">
            <h3 className="card-title">
              Ringkasan biaya
            </h3>

            <p className="big">
              {lap.nama}
            </p>

            <p className="muted small mt-sm">
              {tglPanjang(form.tanggal)}
            </p>

            <p className="muted small">
              {rentangJam(form.mulai, selesai)}
            </p>

            <div className="divider mt" />

            {biaya.lengkap ? (
              biaya.perJam.map((tarif, index) => (
                <div
                  className="summary-line"
                  key={index}
                >
                  <span>
                    Jam {String(form.mulai + index).padStart(2, '0')}:00
                  </span>

                  <span>
                    {formatRupiah(tarif)}
                  </span>
                </div>
              ))
            ) : (
              <p className="muted small mt">
                Rincian tarif belum tersedia.
              </p>
            )}

            <div className="summary-line mt">
              <span>Durasi</span>
              <span>{form.durasi} jam</span>
            </div>

            <div className="summary-line">
              <span>Biaya tambahan</span>
              <span>Rp0</span>
            </div>

            <div className="summary-line summary-total">
              <span>Total pembayaran</span>

              <span>
                {biaya.lengkap
                  ? formatRupiah(biaya.total)
                  : '-'}
              </span>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block mt"
              disabled={
                !biaya.lengkap ||
                bentrok ||
                lewatTutup ||
                maxDurasi === 0
              }
            >
              Buat Booking
            </button>

            <Link
              to={`/penyewa/lapangan/${lap.id}`}
              className="btn btn-block mt"
            >
              Kembali
            </Link>
          </div>

          <p className="muted small">
            Jadwal akan diperiksa kembali sebelum booking disimpan.
          </p>
        </div>
      </form>
    </>
  );
}
