import { Link } from 'react-router-dom';
import { Wallet, CalendarCheck, MapPin, Users } from 'lucide-react';
import { useBookings } from '../../context/BookingContext';
import { useLapangan } from '../../context/LapanganContext';
import { usePengguna } from '../../context/PenggunaContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { hariIni, rentangJam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';

export default function DashboardAdmin() {
  const { bookings } = useBookings();
  const { lapanganList, jenisList } = useLapangan();
  const { penggunaList } = usePengguna();

  const today = hariIni();
  const validBookings = bookings.filter((b) =>
    ['dibayar', 'dikonfirmasi', 'selesai'].includes(b.status)
  );
  const totalPendapatan = validBookings.reduce((sum, b) => sum + (b.total || 0), 0);
  const lapanganAktifCount = lapanganList.filter((l) => l.status === 'aktif').length;
  const penyewaCount = penggunaList.filter((u) => u.role === 'penyewa').length;

  const menungguBayar = bookings.filter(
    (b) => b.status === 'menunggu_pembayaran' || b.status === 'menunggu_bayar'
  ).length;
  const menungguVerifikasi = bookings.filter((b) => b.status === 'menunggu_konfirmasi').length;
  const bookingHariIni = bookings.filter((b) => b.tanggal === today).length;

  // Pendapatan per minggu berdasarkan tanggal booking dari database (Minggu 1–4)
  const mingguData = [
    { w: 1, label: 'Minggu 1 (1–7)' },
    { w: 2, label: 'Minggu 2 (8–14)' },
    { w: 3, label: 'Minggu 3 (15–21)' },
    { w: 4, label: 'Minggu 4 (22–31)' },
  ].map(({ w, label }) => {
    const nilai = validBookings
      .filter((b) => {
        const day = parseInt(String(b.tanggal || '').slice(8, 10), 10);
        if (!Number.isFinite(day)) return false;
        const weekOfMonth = Math.min(4, Math.ceil(day / 7));
        return weekOfMonth === w;
      })
      .reduce((sum, b) => sum + Number(b.total || 0), 0);
    return { label, nilai };
  });
  const maxMinggu = Math.max(...mingguData.map((m) => m.nilai), 1);

  const terbaru = bookings.slice(0, 5);

  const columns = [
    { key: 'kode', label: 'Kode booking', render: (b) => <strong>{b.kode}</strong> },
    { key: 'namaPenyewa', label: 'Penyewa' },
    {
      key: 'jadwal',
      label: 'Lapangan & jadwal',
      render: (b) => `${b.namaLapangan} · ${b.tanggal} ${rentangJam(b.mulai, b.selesai)}`,
    },
    { key: 'total', label: 'Total', render: (b) => formatRupiah(b.total) },
    { key: 'status', label: 'Status', render: (b) => <Badge status={b.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard Statistik"
        subtitle="Ringkasan operasional dan pendapatan SportField"
        action={
          <Link to="/admin/pendapatan" className="btn btn-primary">
            Lihat Laporan
          </Link>
        }
      />

      <div className="grid-4">
        <div className="card stat-card">
          <div className="stat-icon stat-icon-green">
            <Wallet size={22} />
          </div>
          <div>
            <p className="muted small">Pendapatan Terverifikasi</p>
            <h2>{formatRupiah(totalPendapatan)}</h2>
            <p className="muted small">{validBookings.length} transaksi</p>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-blue">
            <CalendarCheck size={22} />
          </div>
          <div>
            <p className="muted small">Total Booking</p>
            <h2>{bookings.length}</h2>
            <p className="muted small">{bookings.filter((b) => b.status === 'selesai').length} selesai</p>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-amber">
            <MapPin size={22} />
          </div>
          <div>
            <p className="muted small">Lapangan Aktif</p>
            <h2>{lapanganAktifCount}</h2>
            <p className="muted small">{jenisList.length} jenis olahraga</p>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-green">
            <Users size={22} />
          </div>
          <div>
            <p className="muted small">Pengguna Terdaftar</p>
            <h2>{penggunaList.length}</h2>
            <p className="muted small">{penyewaCount} penyewa</p>
          </div>
        </div>
      </div>

      <div className="grid-side mt">
        <div className="card">
          <div className="between mb">
            <div>
              <h3 className="card-title" style={{ marginBottom: 2 }}>Pendapatan Mingguan</h3>
              <p className="muted small">Distribusi pendapatan terverifikasi</p>
            </div>
          </div>

          <div className="bar-chart">
            {mingguData.map((m) => (
              <div className="bar-col" key={m.label}>
                <span className="muted small">{m.nilai > 0 ? formatRupiah(m.nilai) : 'Rp0'}</span>
                <div
                  className="bar-fill"
                  style={{ height: `${Math.max(8, Math.round((m.nilai / maxMinggu) * 100))}%` }}
                />
                <span className="bar-label">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Ringkasan Aktivitas</h3>
          <div className="summary-line">
            <span>Menunggu pembayaran</span>
            <strong>{menungguBayar} booking</strong>
          </div>
          <div className="summary-line">
            <span>Menunggu verifikasi</span>
            <strong>{menungguVerifikasi} pembayaran</strong>
          </div>
          <div className="summary-line">
            <span>Booking hari ini</span>
            <strong>{bookingHariIni} booking</strong>
          </div>
          <div className="summary-line">
            <span>Total lapangan</span>
            <strong>{lapanganList.length} unit</strong>
          </div>
          <div className="summary-line">
            <span>Pengguna aktif</span>
            <strong>{penggunaList.filter((u) => u.status === 'aktif').length} akun</strong>
          </div>
        </div>
      </div>

      <div className="mt">
        <div className="between mb">
          <h3 className="card-title" style={{ marginBottom: 0 }}>Booking Terbaru</h3>
          <Link to="/admin/booking" className="link">
            Lihat semua booking
          </Link>
        </div>
        <DataTable columns={columns} rows={terbaru} empty="Belum ada transaksi booking." />
      </div>
    </>
  );
}
