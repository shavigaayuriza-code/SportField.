import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useBookings } from '../../context/BookingContext';
import { useLapangan } from '../../context/LapanganContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { rentangJam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';
import InfoBox from '../../components/ui/InfoBox';

const LIMIT = 8;

export default function DataBooking() {
  const { bookings } = useBookings();
  const { lapanganList } = useLapangan();

  const [q, setQ] = useState('');
  const [fTanggal, setFTanggal] = useState('');
  const [fLapangan, setFLapangan] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [sort, setSort] = useState('created_at:DESC');
  const [page, setPage] = useState(1);

  const [serverData, setServerData] = useState(null);

  useEffect(() => {
    let active = true;
    const [sortBy, sortOrder] = sort.split(':');
    const token = localStorage.getItem('sf_token');
    if (!token) {
      setServerData(null);
      return undefined;
    }

    api
      .get('/booking', {
        headers: { Authorization: `Bearer ${token}` },
        params: { page, limit: LIMIT, search: q, status: fStatus, tanggal: fTanggal, sortBy, sortOrder },
      })
      .then((res) => {
        if (!active) return;
        const payload = res.data;
        const mapped = (payload.data || []).map((r) => ({
          kode: r.kode || `SF-${r.id}`,
          namaPenyewa: r.nama_penyewa || r.namaPenyewa,
          namaLapangan: r.nama_lapangan || r.namaLapangan,
          tanggal: String(r.tanggal || '').slice(0, 10),
          mulai: Number(r.jam_mulai ?? r.mulai),
          selesai: Number(r.jam_selesai ?? r.selesai),
          total: Number(r.total_biaya ?? r.total),
          status: r.status,
        }));
        setServerData({
          rows: mapped,
          total: payload.total ?? mapped.length,
          totalPages: payload.totalPages ?? 1,
        });
      })
      .catch(() => {
        if (active) setServerData(null);
      });

    return () => {
      active = false;
    };
  }, [page, q, fStatus, fTanggal, sort]);

  const [sortBy, sortOrder] = sort.split(':');
  const localFiltered = bookings
    .filter((b) =>
      `${b.kode} ${b.namaPenyewa} ${b.namaLapangan}`.toLowerCase().includes(q.toLowerCase())
    )
    .filter((b) => !fTanggal || b.tanggal === fTanggal)
    .filter((b) => !fLapangan || Number(b.lapanganId) === Number(fLapangan))
    .filter((b) => !fStatus || b.status === fStatus)
    .sort((a, b) => {
      const dir = sortOrder === 'ASC' ? 1 : -1;
      if (sortBy === 'total_biaya') return (a.total - b.total) * dir;
      if (sortBy === 'tanggal') return String(a.tanggal).localeCompare(String(b.tanggal)) * dir;
      return String(a.dibuatPada || a.kode).localeCompare(String(b.dibuatPada || b.kode)) * dir;
    });

  const totalRows = serverData ? serverData.total : localFiltered.length;
  const totalPages = serverData ? serverData.totalPages : Math.max(1, Math.ceil(localFiltered.length / LIMIT));
  const safePage = Math.min(page, totalPages);
  const pageItems = serverData
    ? serverData.rows
    : localFiltered.slice((safePage - 1) * LIMIT, safePage * LIMIT);

  const dikonfirmasi = bookings.filter(
    (b) => b.status === 'dibayar' || b.status === 'dikonfirmasi'
  ).length;
  const menunggu = bookings.filter(
    (b) => b.status === 'menunggu_pembayaran' || b.status === 'menunggu_bayar'
  ).length;
  const selesai = bookings.filter((b) => b.status === 'selesai').length;

  const columns = [
    { key: 'kode', label: 'Kode booking', render: (b) => <strong>{b.kode}</strong> },
    { key: 'namaPenyewa', label: 'Penyewa' },
    { key: 'lapangan', label: 'Lapangan & tanggal', render: (b) => `${b.namaLapangan} · ${b.tanggal}` },
    { key: 'jam', label: 'Jam', render: (b) => rentangJam(b.mulai, b.selesai) },
    { key: 'total', label: 'Total', render: (b) => formatRupiah(b.total) },
    { key: 'status', label: 'Status', render: (b) => <Badge status={b.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Data Booking"
        subtitle="Pencarian, pengurutan, dan pagination server-side (LIMIT 8/halaman)"
        action={
          <Link to="/admin/export" className="btn btn-primary">
            Export Excel
          </Link>
        }
      />

      <div className="filters">
        <div className="field">
          <label>Cari kode / penyewa</label>
          <input
            className="input"
            placeholder="Cari kode atau penyewa..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
        </div>
        <div className="field">
          <label>Tanggal</label>
          <input
            className="input"
            type="date"
            value={fTanggal}
            onChange={(e) => { setFTanggal(e.target.value); setPage(1); }}
          />
        </div>
        <div className="field">
          <label>Lapangan</label>
          <select
            className="input"
            value={fLapangan}
            onChange={(e) => { setFLapangan(e.target.value); setPage(1); }}
          >
            <option value="">Semua lapangan</option>
            {lapanganList.map((l) => (
              <option key={l.id} value={l.id}>{l.nama}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Status</label>
          <select
            className="input"
            value={fStatus}
            onChange={(e) => { setFStatus(e.target.value); setPage(1); }}
          >
            <option value="">Semua status</option>
            <option value="menunggu_pembayaran">Menunggu pembayaran</option>
            <option value="dibayar">Dibayar</option>
            <option value="dikonfirmasi">Dikonfirmasi</option>
            <option value="selesai">Selesai</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>
        </div>
        <div className="field">
          <label>Urutkan</label>
          <select
            className="input"
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
          >
            <option value="created_at:DESC">Terbaru</option>
            <option value="created_at:ASC">Terlama</option>
            <option value="tanggal:ASC">Tanggal main terdekat</option>
            <option value="total_biaya:DESC">Total tertinggi</option>
            <option value="total_biaya:ASC">Total terendah</option>
          </select>
        </div>
      </div>

      <div className="grid-4 mb">
        <div className="card">
          <p className="muted small">Total booking</p>
          <h2>{bookings.length}</h2>
        </div>
        <div className="card">
          <p className="muted small">Dikonfirmasi</p>
          <h2>{dikonfirmasi}</h2>
        </div>
        <div className="card">
          <p className="muted small">Menunggu pembayaran</p>
          <h2>{menunggu}</h2>
        </div>
        <div className="card">
          <p className="muted small">Selesai</p>
          <h2>{selesai}</h2>
        </div>
      </div>

      <DataTable columns={columns} rows={pageItems} empty="Tidak ada data booking yang cocok." />

      <div className="between mt">
        <span className="muted small">Menampilkan {pageItems.length} dari {totalRows} data (LIMIT {LIMIT})</span>
        <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
      </div>

      <div className="mt">
        <InfoBox title="Status booking">
          Menunggu pembayaran → Dikonfirmasi → Selesai. Pembatalan disimpan untuk kebutuhan audit.
        </InfoBox>
      </div>
    </>
  );
}
