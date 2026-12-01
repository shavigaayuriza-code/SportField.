import { useState } from 'react';
import { Printer } from 'lucide-react';
import { useBookings } from '../../context/BookingContext';
import usePagination from '../../hooks/usePagination';
import { formatRupiah } from '../../utils/formatRupiah';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';

export default function RiwayatTransaksi() {
  const { bookings } = useBookings();
  const [q, setQ] = useState('');
  const [fMetode, setFMetode] = useState('');

  const transaksi = bookings.filter((b) =>
    ['dibayar', 'dikonfirmasi', 'selesai'].includes(b.status)
  );

  const rows = transaksi
    .filter((b) =>
      `${b.kode} ${b.namaPenyewa}`.toLowerCase().includes(q.toLowerCase())
    )
    .filter((b) => !fMetode || b.metode === fMetode);

  const { page, setPage, totalPages, pageItems } = usePagination(rows, 8);

  const totalPenerimaan = transaksi.reduce((s, b) => s + (b.total || 0), 0);
  const totalTransfer = transaksi
    .filter((b) => b.metode === 'Transfer bank')
    .reduce((s, b) => s + (b.total || 0), 0);
  const totalTunai = transaksi
    .filter((b) => b.metode === 'Tunai')
    .reduce((s, b) => s + (b.total || 0), 0);

  const columns = [
    { key: 'kode', label: 'ID Booking', render: (b) => <strong>{b.kode}</strong> },
    { key: 'namaPenyewa', label: 'Penyewa' },
    { key: 'tanggal', label: 'Tanggal' },
    { key: 'metode', label: 'Metode' },
    { key: 'total', label: 'Nominal', render: (b) => formatRupiah(b.total) },
    { key: 'status', label: 'Status', render: () => <Badge status="selesai">Lunas</Badge> },
  ];

  return (
    <>
      <PageHeader
        title="Riwayat Transaksi"
        subtitle="Daftar transaksi pembayaran yang telah terkonfirmasi"
        action={
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={16} />
            Cetak
          </button>
        }
      />

      <div className="filters">
        <div className="field">
          <label>Pencarian</label>
          <input
            className="input"
            placeholder="Cari ID booking atau penyewa..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
        </div>
        <div className="field">
          <label>Metode pembayaran</label>
          <select
            className="input"
            value={fMetode}
            onChange={(e) => { setFMetode(e.target.value); setPage(1); }}
          >
            <option value="">Semua metode</option>
            <option value="Transfer bank">Transfer bank</option>
            <option value="Tunai">Tunai</option>
          </select>
        </div>
      </div>

      <div className="grid-4 mb">
        <div className="card">
          <p className="muted small">Transaksi berhasil</p>
          <h2>{transaksi.length}</h2>
        </div>
        <div className="card">
          <p className="muted small">Total penerimaan</p>
          <h2 className="price">{formatRupiah(totalPenerimaan)}</h2>
        </div>
        <div className="card">
          <p className="muted small">Transfer bank</p>
          <h2>{formatRupiah(totalTransfer)}</h2>
        </div>
        <div className="card">
          <p className="muted small">Tunai</p>
          <h2>{formatRupiah(totalTunai)}</h2>
        </div>
      </div>

      <DataTable columns={columns} rows={pageItems} empty="Belum ada transaksi pembayaran yang terkonfirmasi." />

      <div className="between mt">
        <span className="muted small">Menampilkan {pageItems.length} dari {rows.length} transaksi</span>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </>
  );
}
