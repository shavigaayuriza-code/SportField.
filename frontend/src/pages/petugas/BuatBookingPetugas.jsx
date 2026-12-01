import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useBookings } from '../../context/BookingContext';
import { useLapangan } from '../../context/LapanganContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { hariIni, tglPanjang, rentangJam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';

export default function BuatBookingPetugas() {
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const { slotTerisi, fetchSlotTerisi, addBooking } = useBookings();
  const { lapanganAktif, getLapangan, hitungBiaya } = useLapangan();

  const defaultLapId = Number(sp.get('lapangan')) || lapanganAktif[0]?.id || '';

  const [form, setForm] = useState({
    namaPenyewa: '',
    telepon: '',
    lapanganId: defaultLapId,
    tanggal: sp.get('tanggal') || hariIni(),
    mulai: sp.get('jam') ? Number(sp.get('jam')) : 8,
    durasi: 1,
    metode: 'Tunai',
    catatan: '',
  });
  const [error, setError] = useState('');

  const set = (k, v) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    setError('');
  };

  const lap = getLapangan(form.lapanganId);

  useEffect(() => {
    if (lap?.id && form.tanggal) {
      fetchSlotTerisi(lap.id, form.tanggal);
    }
  }, [lap?.id, form.tanggal, fetchSlotTerisi]);

  if (!lap) {
    return (
      <div className="card">
        <h3 className="card-title">Belum ada lapangan aktif</h3>
        <p className="muted mb">Admin perlu menambahkan lapangan aktif terlebih dahulu.</p>
        <Link to="/petugas" className="btn">Kembali ke Dashboard</Link>
      </div>
    );
  }

  const terisi = slotTerisi(lap.id, form.tanggal);
  const selesai = form.mulai + form.durasi;
  const bentrok = Array.from({ length: form.durasi }, (_, i) => form.mulai + i).some((h) => terisi.has(h));
  const lewatTutup = selesai > lap.jamTutup;

  const jamOptions = Array.from(
    { length: Math.max(0, lap.jamTutup - lap.jamBuka) },
    (_, i) => lap.jamBuka + i
  );

  //perhitungan total biaya
  const biaya = hitungBiaya(lap.jenisId, form.tanggal, form.mulai, form.durasi);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.namaPenyewa.trim()) return setError('Nama penyewa wajib diisi.');
    if (bentrok) return setError('Jadwal bentrok dengan booking lain.');
    if (lewatTutup) return setError(`Booking melewati jam tutup (${lap.jamTutup}:00).`);
    if (!biaya.lengkap) return setError('Tarif untuk jam yang dipilih belum diatur oleh Admin.');

    try {
      const baru = await addBooking({
        penyewaId: form.namaPenyewa.trim().toLowerCase().replace(/\s+/g, '_'),
        namaPenyewa: form.namaPenyewa.trim(),
        telepon: form.telepon.trim(),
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
        status: form.metode === 'Tunai' ? 'dikonfirmasi' : 'menunggu_pembayaran',
        metode: form.metode,
        catatan: form.catatan.trim(),
      });

      navigate(`/petugas/booking/${baru.kode}`);
    } catch (err) {
      setError(err.message || 'Gagal membuat booking.');
    }
  };

  return (
    <>
      <PageHeader
        title="Buat Booking untuk Penyewa"
        subtitle="Lengkapi data penyewa dan pilih jadwal yang tersedia"
      />

      <form className="grid-side" onSubmit={handleSubmit}>
        <div className="card">
          <h3 className="card-title">1. Data Penyewa</h3>
          {error && <p className="alert alert-error">{error}</p>}

          <div className="form-row">
            <div className="field">
              <label>Nama penyewa</label>
              <input
                className="input"
                placeholder="Nama lengkap penyewa"
                value={form.namaPenyewa}
                onChange={(e) => set('namaPenyewa', e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Nomor telepon</label>
              <input
                className="input"
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={form.telepon}
                onChange={(e) => set('telepon', e.target.value)}
              />
            </div>
          </div>

          <h3 className="card-title mt">2. Detail Jadwal</h3>

          <div className="form-row">
            <div className="field">
              <label>Lapangan</label>
              <select
                className="input"
                value={form.lapanganId}
                onChange={(e) => set('lapanganId', Number(e.target.value))}
              >
                {lapanganAktif.map((l) => (
                  <option key={l.id} value={l.id}>{l.nama} ({l.jenis})</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Tanggal booking</label>
              <input
                className="input"
                type="date"
                min={hariIni()}
                value={form.tanggal}
                onChange={(e) => set('tanggal', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label>Jam mulai</label>
              <select
                className="input"
                value={form.mulai}
                onChange={(e) => set('mulai', Number(e.target.value))}
              >
                {jamOptions.map((h) => (
                  <option key={h} value={h} disabled={terisi.has(h)}>
                    {String(h).padStart(2, '0')}:00 {terisi.has(h) ? '(Terisi)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Durasi</label>
              <select
                className="input"
                value={form.durasi}
                onChange={(e) => set('durasi', Number(e.target.value))}
              >
                {[1, 2, 3, 4].map((d) => (
                  <option key={d} value={d}>{d} jam</option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Catatan (opsional)</label>
            <input
              className="input"
              placeholder="Contoh: Latihan rutin tim kantor"
              value={form.catatan}
              onChange={(e) => set('catatan', e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Ringkasan Booking</h3>
          <div className="summary-line">
            <span>Penyewa</span>
            <strong>{form.namaPenyewa || '-'}</strong>
          </div>
          <div className="summary-line">
            <span>Lapangan</span>
            <strong>{lap.nama}</strong>
          </div>
          <div className="summary-line">
            <span>Tanggal</span>
            <strong>{tglPanjang(form.tanggal)}</strong>
          </div>
          <div className="summary-line">
            <span>Waktu</span>
            <strong>{rentangJam(form.mulai, selesai)}</strong>
          </div>

          <div className="field mt">
            <label>Metode pembayaran</label>
            <select
              className="input"
              value={form.metode}
              onChange={(e) => set('metode', e.target.value)}
            >
              <option value="Tunai">Tunai</option>
              <option value="Transfer bank">Transfer bank</option>
            </select>
          </div>

          <div className="summary-line summary-total">
            <span>Total pembayaran</span>
            <span className="price">{biaya.lengkap ? formatRupiah(biaya.total) : '-'}</span>
          </div>

          <div className="form-actions mt">
            <Link to="/petugas/booking" className="btn">Batal</Link>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={bentrok || lewatTutup || !biaya.lengkap}
            >
              Simpan Booking
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
