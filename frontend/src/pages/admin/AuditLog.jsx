import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { getAuditLogs } from '../../utils/auditLogger';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import InfoBox from '../../components/ui/InfoBox';

const LIMIT = 8;

export default function AuditLog() {
  const [localLogs] = useState(() => getAuditLogs());
  const [q, setQ] = useState('');
  const [fAksi, setFAksi] = useState('');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [serverData, setServerData] = useState(null);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('sf_token');
    if (!token) {
      setServerData(null);
      return undefined;
    }

    api
      .get('/audit', {
        headers: { Authorization: `Bearer ${token}` },
        params: { page, limit: LIMIT, search: q, aksi: fAksi, sortOrder },
      })
      .then((res) => {
        if (!active) return;
        const payload = res.data;
        const mapped = (payload.data || []).map((r) => ({
          id: `LOG-${r.id}`,
          waktu: r.waktu,
          aktor: `${r.nama_pengguna} (${r.role})`,
          aksi: r.aksi,
          objek: r.booking_id ? `SF-${r.booking_id}` : '-',
          ringkasan: r.nama_lapangan || r.aksi,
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
  }, [page, q, fAksi, sortOrder]);

  const localFiltered = localLogs
    .filter((l) =>
      `${l.aktor} ${l.objek} ${l.ringkasan}`.toLowerCase().includes(q.toLowerCase())
    )
    .filter((l) => !fAksi || l.aksi === fAksi)
    .sort((a, b) => {
      const cmp = String(a.waktu).localeCompare(String(b.waktu));
      return sortOrder === 'ASC' ? cmp : -cmp;
    });

  const totalRows = serverData ? serverData.total : localFiltered.length;
  const totalPages = serverData ? serverData.totalPages : Math.max(1, Math.ceil(localFiltered.length / LIMIT));
  const safePage = Math.min(page, totalPages);
  const pageItems = serverData
    ? serverData.rows
    : localFiltered.slice((safePage - 1) * LIMIT, safePage * LIMIT);

  const columns = [
    {
      key: 'waktu',
      label: 'Waktu',
      render: (l) => (l.waktu ? new Date(l.waktu).toLocaleString('id-ID') : '-'),
    },
    { key: 'aktor', label: 'Aktor' },
    { key: 'aksi', label: 'Aksi' },
    { key: 'objek', label: 'Objek', render: (l) => <strong>{l.objek}</strong> },
    { key: 'ringkasan', label: 'Ringkasan' },
    {
      key: 'detail',
      label: 'Detail',
      render: (l) => (
        <button type="button" className="link" onClick={() => setSelected(l)}>
          Lihat
        </button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Audit Log"
        subtitle="Pencarian, pengurutan, dan pagination diproses di server (LIMIT 8/halaman)"
      />

      <div className="filters">
        <div className="field">
          <label>Cari aktor atau objek</label>
          <input
            className="input"
            placeholder="Cari aktor atau kode..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
        </div>
        <div className="field">
          <label>Jenis aksi</label>
          <select className="input" value={fAksi} onChange={(e) => { setFAksi(e.target.value); setPage(1); }}>
            <option value="">Semua aksi</option>
            <option value="Login">Login</option>
            <option value="Booking">Booking</option>
            <option value="Bayar">Bayar</option>
            <option value="Batal">Batal</option>
            <option value="Ekspor">Ekspor</option>
          </select>
        </div>
        <div className="field">
          <label>Urutkan</label>
          <select className="input" value={sortOrder} onChange={(e) => { setSortOrder(e.target.value); setPage(1); }}>
            <option value="DESC">Terbaru</option>
            <option value="ASC">Terlama</option>
          </select>
        </div>
      </div>

      <DataTable columns={columns} rows={pageItems} empty="Belum ada aktivitas sistem yang tercatat." />

      <div className="between mt">
        <span className="muted small">Menampilkan {pageItems.length} dari {totalRows} log (LIMIT {LIMIT})</span>
        <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
      </div>

      {selected && (
        <div className="mt">
          <InfoBox title={`Detail aktivitas · ${selected.objek}`}>
            <p>
              Aktor: <strong>{selected.aktor}</strong> · Waktu:{' '}
              {selected.waktu ? new Date(selected.waktu).toLocaleString('id-ID') : '-'}
            </p>
            <p>Aksi: {selected.aksi} · Ringkasan: {selected.ringkasan}</p>
          </InfoBox>
        </div>
      )}
    </>
  );
}
