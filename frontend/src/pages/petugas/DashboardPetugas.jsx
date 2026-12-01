import { Link } from 'react-router-dom';
import { CalendarDays, Clock, BadgeCheck, MapPin } from 'lucide-react';
import { useBookings } from '../../context/BookingContext';
import { useLapangan } from '../../context/LapanganContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { hariIni, tglPanjang, rentangJam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import InfoBox from '../../components/ui/InfoBox';

export default function DashboardPetugas() {
  const { bookings } = useBookings();
  const { lapanganList, lapanganAktif } = useLapangan();

  const today = hariIni();
  const bookingHariIni = bookings.filter((b) => b.tanggal === today).length;
  const menungguBayar = bookings.filter(
    (b) => b.status === 'menunggu_pembayaran' || b.status === 'menunggu_bayar'
  ).length;
  const perluKonfirmasi = bookings.filter(
    (b) =>
      b.status === 'menunggu_pembayaran' ||
      b.status === 'menunggu_bayar' ||
      b.status === 'menunggu_konfirmasi'
  ).length;

  const terdekat = bookings.slice(0, 6);

  const columns = [
    { key: 'kode', label: 'ID Booking', render: (b) => <strong>{b.kode}</strong> },
    { key: 'namaPenyewa', label: 'Penyewa' },
    { key: 'namaLapangan', label: 'Lapangan' },
    { key: 'jadwal', label: 'Jadwal', render: (b) => `${b.tanggal} · ${rentangJam(b.mulai, b.selesai)}` },
    { key: 'total', label: 'Total', render: (b) => formatRupiah(b.total) },
    { key: 'status', label: 'Status', render: (b) => <Badge status={b.status} /> },
    {
      key: 'aksi',
      label: 'Aksi',
      render: (b) => (
        <Link to={`/petugas/booking/${b.kode}`} className="link">
          Detail
        </Link>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard Petugas"
        subtitle={`${tglPanjang(today)} · Ringkasan operasional hari ini`}
      />

      <div className="grid-4">
        <div className="card stat-card">
          <div className="stat-icon stat-icon-green">
            <CalendarDays size={22} />
          </div>
          <div>
            <p className="muted small">Booking hari ini</p>
            <h2>{bookingHariIni}</h2>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-amber">
            <Clock size={22} />
          </div>
          <div>
            <p className="muted small">Menunggu pembayaran</p>
            <h2>{menungguBayar}</h2>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-blue">
            <BadgeCheck size={22} />
          </div>
          <div>
            <p className="muted small">Perlu konfirmasi</p>
            <h2>{perluKonfirmasi}</h2>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-green">
            <MapPin size={22} />
          </div>
          <div>
            <p className="muted small">Lapangan tersedia</p>
            <h2>{lapanganAktif.length} / {lapanganList.length}</h2>
          </div>
        </div>
      </div>

      <div className="mt">
        <div className="between mb">
          <h3 className="card-title" style={{ marginBottom: 0 }}>Booking Terdekat</h3>
          <Link to="/petugas/booking" className="link">
            Lihat semua
          </Link>
        </div>

        <DataTable columns={columns} rows={terdekat} empty="Belum ada jadwal booking." />
      </div>

      <div className="mt">
        <InfoBox title="Prioritas petugas" type={perluKonfirmasi > 0 ? 'warning' : 'info'}>
          {perluKonfirmasi > 0
            ? `${perluKonfirmasi} pembayaran menunggu pemeriksaan. Periksa konfirmasi pembayaran dan bentrok jadwal sebelum membuat booking baru.`
            : 'Semua pembayaran telah terkonfirmasi. Periksa jadwal lapangan secara berkala.'}
        </InfoBox>
      </div>
    </>
  );
}
