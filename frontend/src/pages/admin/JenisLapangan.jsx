import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useLapangan } from '../../context/LapanganContext';
import usePagination from '../../hooks/usePagination';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';
import InfoBox from '../../components/ui/InfoBox';
import Modal from '../../components/ui/Modal';

const KOSONG = { nama: '', status: 'aktif' };
const idLabel = (id) => `JN-${String(id).padStart(3, '0')}`;

export default function JenisLapangan() {
  const { jenisList, lapanganList, tarifList, addJenis, updateJenis, deleteJenis } = useLapangan();
  const [q, setQ] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [form, setForm] = useState(KOSONG);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const rows = jenisList
    .filter((j) => j.nama.toLowerCase().includes(q.toLowerCase()))
    .filter((j) => !fStatus || j.status === fStatus);
  const { page, setPage, totalPages, pageItems } = usePagination(rows, 8);

  const tutupModal = () => {
    setModalOpen(false);
    setForm(KOSONG);
    setEditId(null);
    setError('');
  };

  const bukaTambah = () => {
    setForm(KOSONG);
    setEditId(null);
    setError('');
    setModalOpen(true);
  };

  const edit = (j) => {
    setEditId(j.id);
    setError('');
    setForm({ nama: j.nama, status: j.status });
    setModalOpen(true);
  };

  const submit = (e) => {
    e.preventDefault();
    const nama = form.nama.trim();
    if (jenisList.some((j) => j.id !== editId && j.nama.toLowerCase() === nama.toLowerCase())) {
      return setError('Nama jenis sudah ada.');
    }
    const data = { nama, status: form.status };
    if (editId) updateJenis(editId, data);
    else addJenis(data);
    tutupModal();
  };

  const hapus = (j) => {
    const dipakai = lapanganList.some((l) => l.jenisId === j.id) || tarifList.some((t) => t.jenisId === j.id);
    if (dipakai) {
      return window.alert('Jenis ini sedang dipakai lapangan atau tarif. Nonaktifkan dulu, atau pindahkan datanya ke jenis lain.');
    }
    if (window.confirm(`Hapus jenis ${j.nama}?`)) {
      deleteJenis(j.id);
      if (editId === j.id) tutupModal();
    }
  };

  const columns = [
    { key: 'id', label: 'ID', render: (j) => <strong>{idLabel(j.id)}</strong> },
    { key: 'nama', label: 'Jenis olahraga' },
    { key: 'jumlah', label: 'Lapangan', render: (j) => `${lapanganList.filter((l) => l.jenisId === j.id).length} lapangan` },
    { key: 'status', label: 'Status', render: (j) => <Badge status={j.status} /> },
    {
      key: 'aksi',
      label: 'Aksi',
      render: (j) => (
        <div className="row">
          <button type="button" className="link" onClick={() => edit(j)}>Edit</button>
          <button type="button" className="link danger" onClick={() => hapus(j)}>Hapus</button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Manajemen Jenis Lapangan"
        subtitle="Atur kategori olahraga untuk pengelompokan lapangan"
        action={
          <button type="button" className="btn btn-primary" onClick={bukaTambah}>
            <Plus size={16} />
            Tambah Jenis
          </button>
        }
      />

      <div className="filters">
        <div className="field">
          <label>Cari</label>
          <input
            className="input"
            placeholder="Cari jenis olahraga..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
        </div>
        <div className="field">
          <label>Status</label>
          <select className="input" value={fStatus} onChange={(e) => { setFStatus(e.target.value); setPage(1); }}>
            <option value="">Semua status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={pageItems}
        empty="Belum ada jenis lapangan. Klik Tambah Jenis untuk menambahkan."
      />

      <div className="between mt">
        <span className="muted small">Menampilkan {pageItems.length} dari {rows.length} jenis olahraga</span>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <div className="mt">
        <InfoBox title="Jenis yang sedang digunakan tidak dapat dihapus">
          Nonaktifkan jenis terlebih dahulu, atau pindahkan lapangan ke jenis lain untuk menjaga konsistensi data booking.
        </InfoBox>
      </div>

      <Modal
        open={modalOpen}
        onClose={tutupModal}
        title={editId ? 'Edit Jenis Lapangan' : 'Tambah Jenis Lapangan'}
        subtitle="Jenis yang aktif akan tersedia pada form lapangan"
        maxWidth={460}
      >
        <form onSubmit={submit}>
          {error && <p className="alert alert-error">{error}</p>}

          <div className="field">
            <label>Nama jenis olahraga</label>
            <input
              className="input"
              placeholder="Contoh: Padel"
              value={form.nama}
              onChange={(e) => set('nama', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Status</label>
            <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="button" className="btn" onClick={tutupModal}>Batal</button>
            <button type="submit" className="btn btn-primary">Simpan</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
