import { useState } from 'react';
import { Plus } from 'lucide-react';
import { usePengguna } from '../../context/PenggunaContext';
import usePagination from '../../hooks/usePagination';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';
import InfoBox from '../../components/ui/InfoBox';
import Modal from '../../components/ui/Modal';

const KOSONG = { nama: '', username: '', password: '', no_hp: '', role: '', status: 'aktif' };
const ROLE = { penyewa: 'Penyewa', petugas: 'Petugas', admin: 'Admin' };

export default function ManajemenPengguna() {
  const { penggunaList, addPengguna, updatePengguna, deletePengguna } = usePengguna();
  const [q, setQ] = useState('');
  const [fRole, setFRole] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [form, setForm] = useState(KOSONG);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const rows = penggunaList
    .filter((u) => `${u.nama} ${u.username || u.email || ''}`.toLowerCase().includes(q.toLowerCase()))
    .filter((u) => !fRole || u.role === fRole)
    .filter((u) => !fStatus || u.status === fStatus);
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

  const edit = (u) => {
    setEditId(u.id);
    setError('');
    setForm({
      nama: u.nama,
      username: u.username || u.email || '',
      password: '',
      no_hp: u.no_hp || '',
      role: u.role,
      status: u.status || 'aktif',
    });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const username = form.username.trim().toLowerCase();
    if (!username) return setError('Username wajib diisi.');
    if (!form.role) return setError('Pilih role pengguna.');
    if (penggunaList.some((u) => u.id !== editId && (u.username || u.email || '').toLowerCase() === username)) {
      return setError('Username sudah terdaftar.');
    }

    const data = {
      nama: form.nama.trim(),
      username,
      email: username,
      password: form.password,
      no_hp: form.no_hp.trim(),
      role: form.role,
      status: form.status,
    };

    try {
      if (editId) await updatePengguna(editId, data);
      else await addPengguna(data);
      tutupModal();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data pengguna.');
    }
  };

  const hapus = async (u) => {
    if (!window.confirm(`Hapus pengguna "${u.nama}" (${u.username || u.email})?`)) return;
    try {
      await deletePengguna(u.id);
      if (editId === u.id) tutupModal();
    } catch (err) {
      window.alert(err.message || 'Pengguna tidak dapat dihapus (mungkin masih memiliki data booking atau audit log).');
    }
  };

  const columns = [
    { key: 'nama', label: 'Pengguna', render: (u) => <strong>{u.nama}</strong> },
    { key: 'username', label: 'Username', render: (u) => u.username || u.email },
    { key: 'no_hp', label: 'No. HP', render: (u) => u.no_hp || '-' },
    { key: 'role', label: 'Role', render: (u) => ROLE[u.role] || u.role },
    { key: 'status', label: 'Status', render: (u) => <Badge status={u.status || 'aktif'} /> },
    {
      key: 'aksi',
      label: 'Aksi',
      render: (u) => (
        <div className="row">
          <button type="button" className="link" onClick={() => edit(u)}>Edit</button>
          <button type="button" className="link danger" onClick={() => hapus(u)}>Hapus</button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Manajemen Pengguna"
        subtitle="Kelola akun, hak akses, dan status pengguna aplikasi"
        action={
          <button type="button" className="btn btn-primary" onClick={bukaTambah}>
            <Plus size={16} />
            Tambah Pengguna
          </button>
        }
      />

      <div className="filters">
        <div className="field">
          <label>Cari</label>
          <input
            className="input"
            placeholder="Cari nama atau username..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
        </div>
        <div className="field">
          <label>Role</label>
          <select className="input" value={fRole} onChange={(e) => { setFRole(e.target.value); setPage(1); }}>
            <option value="">Semua role</option>
            {Object.entries(ROLE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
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
        empty="Belum ada pengguna. Klik Tambah Pengguna untuk menambahkan."
      />

      <div className="between mt">
        <span className="muted small">Menampilkan {pageItems.length} dari {rows.length} pengguna</span>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <div className="mt">
        <InfoBox title="Hak akses berdasarkan role">
          Penyewa: booking mandiri · Petugas: operasional &amp; pembayaran ·
          Admin: pengelolaan master data, laporan, dan audit.
        </InfoBox>
      </div>

      <Modal
        open={modalOpen}
        onClose={tutupModal}
        title={editId ? 'Edit Pengguna' : 'Tambah Pengguna'}
        subtitle="Data pengguna tersimpan langsung ke tabel users di database"
        maxWidth={480}
      >
        <form onSubmit={submit}>
          {error && <p className="alert alert-error">{error}</p>}

          <div className="field">
            <label>Nama lengkap</label>
            <input
              className="input"
              placeholder="Masukkan nama"
              value={form.nama}
              onChange={(e) => set('nama', e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Username</label>
              <input
                className="input"
                type="text"
                placeholder="Contoh: budi123"
                value={form.username}
                onChange={(e) => set('username', e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>No. HP (opsional)</label>
              <input
                className="input"
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={form.no_hp}
                onChange={(e) => set('no_hp', e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label>{editId ? 'Kata sandi baru (kosongkan jika tidak diubah)' : 'Kata sandi'}</label>
            <input
              className="input"
              type="password"
              placeholder={editId ? 'Kosongkan jika tetap' : 'Minimal 6 karakter'}
              minLength={editId ? undefined : 6}
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              required={!editId}
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Role</label>
              <select className="input" value={form.role} onChange={(e) => set('role', e.target.value)} required>
                <option value="">Pilih role</option>
                {Object.entries(ROLE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Status akun</label>
              <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>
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
