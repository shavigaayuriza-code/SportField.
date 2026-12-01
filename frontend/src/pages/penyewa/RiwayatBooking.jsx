import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import usePagination from '../../hooks/usePagination';
import { formatRupiah } from '../../utils/formatRupiah';
import { tglPanjang, rentangJam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';

export default function RiwayatBooking() {
  const { user } = useAuth();
  const { getBookingPenyewa } = useBookings();
  const [q, setQ] = useState('');
  const [fStatus, setFStatus] = useState('');

  const semuaBooking = getBookingPenyewa(user);

  const riwayat = semuaBooking
    .filter((b) =>
      `${b.kode} ${b.namaLapangan}`.toLowerCase().includes(q.toLowerCase())
    )
    .filter((b) => (!fStatus ? true : b.status === fStatus));

  const { page, setPage, totalPages, pageItems } = usePagination(riwayat, 8);

  const columns = [
    {
      key: 'kode',
      label: 'Kode Booking',
      render: (b) => <strong>{b.kode}</strong>,
    },
    { key: 'namaLapangan', label: 'Lapangan' },
    {
      key: 'tanggal',
      label: 'Tanggal',
      render: (b) => tglPanjang(b.tanggal),
    },
    {
      key: 'waktu',
      label: 'Jam Bermain',
      render: (b) => `${rentangJam(b.mulai, b.selesai)} (${b.durasi} jam)`,
    },
    {
      key: 'total',
      label: 'Total Biaya',
      render: (b) => <strong className="price">{formatRupiah(b.total)}</strong>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (b) => <Badge status={b.status} />,
    },
    {
      key: 'aksi',
      label: 'Aksi',
      render: (b) => (
        <Link to={`/penyewa/bukti/${b.kode}`} className="link" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Eye size={14} />
          Bukti
        </Link>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Riwayat Booking"
        subtitle="Semua aktivitas pemesanan lapangan yang pernah kamu lakukan"
        action={
          <Link to="/penyewa/lapangan" className="btn btn-primary">
            Booking Baru
          </Link>
        }
      />

      <div className="filters">
        <div className="field">
          <label>Cari</label>
          <input
            className="input"
            placeholder="Cari kode booking atau nama lapangan..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="field">
          <label>Status</label>
          <select
            className="input"
            value={fStatus}
            onChange={(e) => {
              setFStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua status ({semuaBooking.length})</option>
            <option value="menunggu_pembayaran">Menunggu Pembayaran</option>
            <option value="dibayar">Dibayar</option>
            <option value="dikonfirmasi">Dikonfirmasi</option>
            <option value="selesai">Selesai</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={pageItems}
        empty="Belum ada riwayat booking. Klik Booking Baru untuk memesan lapangan."
      />

      <div className="between mt">
        <span className="muted small">
          Menampilkan {pageItems.length} dari {riwayat.length} booking
        </span>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </>
  );
}
