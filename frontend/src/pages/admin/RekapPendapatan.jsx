import { useState } from 'react';
import { Download } from 'lucide-react';
import { useBookings } from '../../context/BookingContext';
import { useLapangan } from '../../context/LapanganContext';
import { useAuth } from '../../context/AuthContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { hariIni } from '../../utils/formatTanggal';
import { recordAudit } from '../../utils/auditLogger';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import usePersistentState from '../../hooks/usePersistentState';

export default function RekapPendapatan() {
  const { bookings } = useBookings();
  const { lapanganList } = useLapangan();
  const { user } = useAuth();
  const [riwayat, setRiwayat] = usePersistentState('sf_export_history', []);

  const [jenisLaporan, setJenisLaporan] = useState('rekap_pendapatan');
  const [mulai, setMulai] = useState('');
  const [akhir, setAkhir] = useState('');
  const [lapanganId, setLapanganId] = useState('');
  const [format, setFormat] = useState('csv');

  const filtered = bookings
    .filter((b) => !mulai || b.tanggal >= mulai)
    .filter((b) => !akhir || b.tanggal <= akhir)
    .filter((b) => !lapanganId || Number(b.lapanganId) === Number(lapanganId));

  const totalPendapatan = filtered
    .filter((b) => ['dibayar', 'dikonfirmasi', 'selesai'].includes(b.status))
    .reduce((sum, b) => sum + Number(b.total || 0), 0);

  const namaBerkas = `SportField_${jenisLaporan}_${hariIni()}.${format === 'csv' ? 'csv' : 'xls'}`;

  const handleExport = () => {
    const header = ['Kode', 'Penyewa', 'Lapangan', 'Tanggal', 'Jam Mulai', 'Durasi', 'Total', 'Status'];
    const csvRows = [
      header.join(','),
      ...filtered.map((b) =>
        [
          b.kode,
          `"${b.namaPenyewa || ''}"`,
          `"${b.namaLapangan || ''}"`,
          b.tanggal,
          `${b.mulai}:00`,
          `${b.durasi} jam`,
          b.total,
          b.status,
        ].join(',')
      ),
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = namaBerkas;
    link.click();
    URL.revokeObjectURL(url);

    setRiwayat((prev) => [
      {
        id: Date.now(),
        tanggal: new Date().toLocaleString('id-ID'),
        laporan: namaBerkas,
        dibuatOleh: user?.nama || 'Admin',
        jumlah: `${filtered.length} baris`,
        status: 'selesai',
      },
      ...prev,
    ]);

    recordAudit({
      aktor: `${user?.nama || 'Admin'} (${user?.role || 'admin'})`,
      aksi: 'Ekspor',
      objek: namaBerkas,
      ringkasan: `Ekspor ${filtered.length} baris (${jenisLaporan})`,
    });
  };

  const previewColumns = [
    { key: 'kode', label: 'Kode' },
    { key: 'namaLapangan', label: 'Lapangan' },
    { key: 'tanggal', label: 'Tanggal' },
    { key: 'total', label: 'Total', render: (b) => formatRupiah(b.total) },
    { key: 'status', label: 'Status', render: (b) => <Badge status={b.status} /> },
  ];

  const historyColumns = [
    { key: 'tanggal', label: 'Tanggal' },
    { key: 'laporan', label: 'Nama berkas' },
    { key: 'dibuatOleh', label: 'Dibuat oleh' },
    { key: 'jumlah', label: 'Jumlah data' },
    { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Rekap Pendapatan & Export Excel"
        subtitle="Filter data pendapatan per lapangan & rentang tanggal, lalu ekspor ke CSV/Excel"
      />

      <div className="grid-side">
        <div className="card">
          <h3 className="card-title">Konfigurasi laporan & ekspor</h3>

          <div className="field">
            <label>Jenis laporan</label>
            <select
              className="input"
              value={jenisLaporan}
              onChange={(e) => setJenisLaporan(e.target.value)}
            >
              <option value="rekap_pendapatan">Rekap pendapatan</option>
              <option value="data_booking">Data booking</option>
              <option value="riwayat_transaksi">Riwayat transaksi</option>
            </select>
          </div>

          <div className="form-row">
            <div className="field">
              <label>Tanggal mulai</label>
              <input className="input" type="date" value={mulai} onChange={(e) => setMulai(e.target.value)} />
            </div>
            <div className="field">
              <label>Tanggal akhir</label>
              <input className="input" type="date" value={akhir} onChange={(e) => setAkhir(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label>Lapangan</label>
            <select className="input" value={lapanganId} onChange={(e) => setLapanganId(e.target.value)}>
              <option value="">Semua lapangan</option>
              {lapanganList.map((l) => (
                <option key={l.id} value={l.id}>{l.nama}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Format berkas</label>
            <select className="input" value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="csv">CSV (.csv)</option>
              <option value="xlsx">Excel (.xls)</option>
            </select>
          </div>

          <div className="summary-line summary-total mt">
            <span>Total pendapatan terverifikasi</span>
            <strong className="price">{formatRupiah(totalPendapatan)}</strong>
          </div>

          <button type="button" className="btn btn-primary btn-block mt" onClick={handleExport}>
            <Download size={16} />
            Export & Unduh ({filtered.length} data)
          </button>
        </div>

        <div className="card">
          <h3 className="card-title">Pratinjau laporan</h3>
          <p className="muted small mb">
            Berkas target: <strong>{namaBerkas}</strong> ({filtered.length} baris)
          </p>

          <DataTable
            columns={previewColumns}
            rows={filtered.slice(0, 6)}
            empty="Tidak ada data untuk diekspor pada filter ini."
          />
        </div>
      </div>

      <div className="mt">
        <h3 className="card-title">Riwayat ekspor</h3>
        <DataTable columns={historyColumns} rows={riwayat.slice(0, 6)} empty="Belum ada riwayat ekspor." />
      </div>
    </>
  );
}
