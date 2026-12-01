import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Upload, Image as ImageIcon, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { useLapangan } from '../../context/LapanganContext';
import { useBookings } from '../../context/BookingContext';
import usePagination from '../../hooks/usePagination';
import { jam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';
import InfoBox from '../../components/ui/InfoBox';
import Modal from '../../components/ui/Modal';

const KOSONG = {
  nama: '',
  jenisId: '',
  fasilitas: '',
  jamBuka: 8,
  jamTutup: 23,
  jamMulaiLampu: 17,
  deskripsi: '',
  status: 'aktif',
  foto: '',
};
const idLabel = (id) => `LP-${String(id).padStart(3, '0')}`;

// Kompres gambar agar ringan disimpan di localStorage
const compressImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

export default function ManajemenLapangan() {
  const { lapanganList, jenisList, addLapangan, updateLapangan, deleteLapangan } = useLapangan();
  const { bookings } = useBookings();
  const [q, setQ] = useState('');
  const [fJenis, setFJenis] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [form, setForm] = useState(KOSONG);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const rows = lapanganList
    .filter((l) => l.nama.toLowerCase().includes(q.toLowerCase()))
    .filter((l) => !fJenis || l.jenisId === Number(fJenis))
    .filter((l) => !fStatus || l.status === fStatus);
  const { page, setPage, totalPages, pageItems } = usePagination(rows, 8);

  const jenisPilihan = jenisList.filter((j) => j.status === 'aktif' || j.id === Number(form.jenisId));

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

  const edit = (l) => {
    setEditId(l.id);
    setError('');
    setForm({
      nama: l.nama,
      jenisId: l.jenisId,
      fasilitas: Array.isArray(l.fasilitas) ? l.fasilitas.join(', ') : '',
      jamBuka: l.jamBuka,
      jamTutup: l.jamTutup,
      jamMulaiLampu: l.jamMulaiLampu ?? 17,
      deskripsi: l.deskripsi || '',
      status: l.status,
      foto: l.foto || '',
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 5 MB.');
      return;
    }
    try {
      if (localStorage.getItem('sf_token')) {
        const fd = new FormData();
        fd.append('gambar', file);
        const res = await api.post('/lapangan/upload', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const apiOrigin = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/api\/?$/, '');
        set('foto', `${apiOrigin}${res.data.url}`);
        setError('');
        return;
      }
      const dataUrl = await compressImage(file);
      set('foto', dataUrl);
      setError('');
    } catch (err) {
      try {
        const dataUrl = await compressImage(file);
        set('foto', dataUrl);
        setError('');
      } catch {
        setError(err.message || 'Gagal mengunggah gambar.');
      }
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const nama = form.nama.trim();
    if (!form.jenisId) return setError('Pilih jenis lapangan.');
    if (Number(form.jamTutup) <= Number(form.jamBuka)) return setError('Jam tutup harus setelah jam buka.');
    if (lapanganList.some((l) => l.id !== editId && l.nama.toLowerCase() === nama.toLowerCase())) {
      return setError('Nama lapangan sudah dipakai.');
    }
    const data = {
      nama,
      jenisId: Number(form.jenisId),
      fasilitas: form.fasilitas.split(',').map((s) => s.trim()).filter(Boolean),
      jamBuka: Number(form.jamBuka),
      jamTutup: Number(form.jamTutup),
      jamMulaiLampu: Number(form.jamMulaiLampu),
      deskripsi: form.deskripsi.trim(),
      status: form.status,
      foto: form.foto,
    };
    try {
      if (editId) {
        await updateLapangan(editId, data);
        tutupModal();
      } else {
        await addLapangan(data);
        tutupModal();
      }
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data lapangan.');
    }
  };

  const hapus = async (l) => {
    if (bookings.some((b) => Number(b.lapanganId) === Number(l.id))) {
      return window.alert('Lapangan ini sudah punya riwayat booking sehingga tidak dapat dihapus.');
    }
    if (!window.confirm(`Hapus permanen lapangan "${l.nama}"?`)) return;
    try {
      await deleteLapangan(l.id);
      if (editId === l.id) tutupModal();
    } catch (err) {
      window.alert(err.message || 'Gagal menghapus lapangan.');
    }
  };

  const columns = [
    { key: 'id', label: 'ID', render: (l) => <strong>{idLabel(l.id)}</strong> },
    {
      key: 'foto',
      label: 'Foto',
      render: (l) =>
        l.foto ? (
          <img src={l.foto} alt={l.nama} className="table-thumb" />
        ) : (
          <div className="table-thumb-empty" title="Belum ada foto">
            <ImageIcon size={15} />
          </div>
        ),
    },
    { key: 'nama', label: 'Nama lapangan' },
    { key: 'jenis', label: 'Jenis' },
    { key: 'deskripsi', label: 'Deskripsi', render: (l) => l.deskripsi || '-' },
    { key: 'jam', label: 'Jam operasional', render: (l) => `${jam(l.jamBuka)}–${jam(l.jamTutup)}` },
    {
      key: 'fasilitas',
      label: 'Fasilitas',
      render: (l) => (Array.isArray(l.fasilitas) && l.fasilitas.length ? l.fasilitas.join(', ') : '-'),
    },
    { key: 'status', label: 'Status', render: (l) => <Badge status={l.status} /> },
    {
      key: 'aksi',
      label: 'Aksi',
      render: (l) => (
        <div className="row">
          <button type="button" className="link" onClick={() => edit(l)}>Edit</button>
          <button type="button" className="link danger" onClick={() => hapus(l)}>Hapus</button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Manajemen Lapangan"
        subtitle="Kelola informasi, foto, fasilitas, dan status operasional lapangan"
        action={
          <button type="button" className="btn btn-primary" onClick={bukaTambah}>
            <Plus size={16} />
            Tambah Lapangan
          </button>
        }
      />

      <div className="filters">
        <div className="field">
          <label>Cari</label>
          <input
            className="input"
            placeholder="Cari nama lapangan..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
        </div>
        <div className="field">
          <label>Jenis</label>
          <select className="input" value={fJenis} onChange={(e) => { setFJenis(e.target.value); setPage(1); }}>
            <option value="">Semua jenis</option>
            {jenisList.map((j) => <option key={j.id} value={j.id}>{j.nama}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Status</label>
          <select className="input" value={fStatus} onChange={(e) => { setFStatus(e.target.value); setPage(1); }}>
            <option value="">Semua status</option>
            <option value="aktif">Aktif</option>
            <option value="perawatan">Perawatan</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={pageItems}
        empty="Belum ada lapangan. Klik Tambah Lapangan untuk menambahkan."
      />

      <div className="between mt">
        <span className="muted small">Menampilkan {pageItems.length} dari {rows.length} lapangan</span>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <div className="mt">
        <InfoBox title="Catatan status">
          Lapangan berstatus Perawatan atau Nonaktif tidak ditampilkan pada pencarian penyewa.
          Tarif dikelola pada menu Manajemen Tarif.
        </InfoBox>
      </div>

      <Modal
        open={modalOpen}
        onClose={tutupModal}
        title={editId ? 'Edit Lapangan' : 'Tambah Lapangan'}
        subtitle="Lengkapi detail informasi, foto, dan jam operasional lapangan"
      >
        <form onSubmit={submit}>
          {error && <p className="alert alert-error">{error}</p>}

          <div className="field">
            <label>Foto lapangan</label>
            {form.foto ? (
              <div className="upload-preview">
                <img src={form.foto} alt="Preview lapangan" />
                <button
                  type="button"
                  className="upload-remove row"
                  onClick={() => set('foto', '')}
                >
                  <Trash2 size={13} />
                  Hapus foto
                </button>
              </div>
            ) : (
              <label className="upload-box">
                <Upload size={22} className="muted" />
                <span style={{ fontWeight: 600 }}>Klik untuk upload foto lapangan</span>
                <span className="muted small">Format JPG, PNG, atau WebP (maks. 5 MB)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  style={{ display: 'none' }}
                />
              </label>
            )}
          </div>

          <div className="field">
            <label>Nama lapangan</label>
            <input
              className="input"
              placeholder="Contoh: Futsal C"
              value={form.nama}
              onChange={(e) => set('nama', e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Jenis lapangan</label>
            <select className="input" value={form.jenisId} onChange={(e) => set('jenisId', e.target.value)}>
              <option value="">Pilih jenis</option>
              {jenisPilihan.map((j) => <option key={j.id} value={j.id}>{j.nama}</option>)}
            </select>
            {jenisList.length === 0 && (
              <small className="muted">
                Belum ada jenis. <Link className="link" to="/admin/jenis-lapangan">Tambah jenis dulu</Link>
              </small>
            )}
          </div>

          <div className="field">
            <label>Fasilitas</label>
            <input
              className="input"
              placeholder="Toilet, parkir, ruang ganti"
              value={form.fasilitas}
              onChange={(e) => set('fasilitas', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Jam buka</label>
              <select className="input" value={form.jamBuka} onChange={(e) => set('jamBuka', Number(e.target.value))}>
                {Array.from({ length: 24 }, (_, h) => h).map((h) => <option key={h} value={h}>{jam(h)}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Jam tutup</label>
              <select className="input" value={form.jamTutup} onChange={(e) => set('jamTutup', Number(e.target.value))}>
                {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => <option key={h} value={h}>{jam(h)}</option>)}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Jam mulai lampu</label>
            <select className="input" value={form.jamMulaiLampu} onChange={(e) => set('jamMulaiLampu', Number(e.target.value))}>
              {Array.from({ length: 24 }, (_, h) => h).map((h) => <option key={h} value={h}>{jam(h)}</option>)}
            </select>
          </div>

          <div className="field">
            <label>Deskripsi (opsional)</label>
            <input
              className="input"
              placeholder="Keterangan singkat lapangan"
              value={form.deskripsi}
              onChange={(e) => set('deskripsi', e.target.value)}
            />
          </div>

          <div className="field">
            <label>Status</label>
            <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="aktif">Aktif</option>
              <option value="perawatan">Perawatan</option>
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
