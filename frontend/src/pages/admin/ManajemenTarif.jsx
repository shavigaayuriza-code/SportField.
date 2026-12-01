import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useLapangan } from '../../context/LapanganContext';
import usePagination from '../../hooks/usePagination';
import { PILIHAN_HARI, NAMA_HARI, labelHari } from '../../utils/hari';
import { formatRupiah } from '../../utils/formatRupiah';
import { jam, hariIni } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import InfoBox from '../../components/ui/InfoBox';
import Modal from '../../components/ui/Modal';

const kosong = (lapanganId = '') => ({
  lapanganId: lapanganId ? String(lapanganId) : '',
  hari: '1-5',
  jamMulai: 8,
  jamSelesai: 17,
  tarif: '',
  berlakuMulai: hariIni(),
});

const tumpangTindih = (a, b) =>
  a.hariMulai <= b.hariSelesai && b.hariMulai <= a.hariSelesai &&
  a.jamMulai < b.jamSelesai && b.jamMulai < a.jamSelesai;

export default function ManajemenTarif() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lapanganList, tarifList, addTarif, updateTarif, deleteTarif } = useLapangan();
  const [q, setQ] = useState('');
  const [fLapangan, setFLapangan] = useState('');
  const [fHari, setFHari] = useState('');
  const [form, setForm] = useState(() => kosong());
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Jika diarahkan dari modal Tambah Lapangan (?lapanganId=...), langsung buka modal Tambah Tarif
  useEffect(() => {
    const paramLapId = searchParams.get('lapanganId');
    if (paramLapId) {
      setEditId(null);
      setError('');
      setForm(kosong(paramLapId));
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const namaLapangan = (t) => {
    const byId = t.lapanganId && lapanganList.find((l) => Number(l.id) === Number(t.lapanganId));
    if (byId) return byId.nama;
    const byJenis = t.jenisId && lapanganList.find((l) => Number(l.jenisId) === Number(t.jenisId));
    return byJenis ? byJenis.nama : '-';
  };

  const resolveLapanganId = (t) => {
    if (t.lapanganId) return Number(t.lapanganId);
    const lap = lapanganList.find((l) => Number(l.jenisId) === Number(t.jenisId));
    return lap ? lap.id : '';
  };

  const rows = tarifList
    .filter((t) => namaLapangan(t).toLowerCase().includes(q.toLowerCase()))
    .filter((t) => !fLapangan || Number(resolveLapanganId(t)) === Number(fLapangan))
    .filter((t) => !fHari || (t.hariMulai <= Number(fHari) && Number(fHari) <= t.hariSelesai))
    .sort((a, b) => namaLapangan(a).localeCompare(namaLapangan(b)) || a.hariMulai - b.hariMulai || a.jamMulai - b.jamMulai);
  const { page, setPage, totalPages, pageItems } = usePagination(rows, 8);

  const tutupModal = () => {
    setModalOpen(false);
    setForm(kosong());
    setEditId(null);
    setError('');
  };

  const bukaTambah = () => {
    setForm(kosong());
    setEditId(null);
    setError('');
    setModalOpen(true);
  };

  const edit = (t) => {
    setEditId(t.id);
    setError('');
    setForm({
      lapanganId: String(resolveLapanganId(t)),
      hari: `${t.hariMulai}-${t.hariSelesai}`,
      jamMulai: t.jamMulai,
      jamSelesai: t.jamSelesai,
      tarif: t.tarif,
      berlakuMulai: t.berlakuMulai || hariIni(),
    });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.lapanganId) return setError('Pilih lapangan terlebih dahulu.');
    const lap = lapanganList.find((l) => Number(l.id) === Number(form.lapanganId));
    const [hm, hs] = form.hari.split('-').map(Number);
    const baru = {
      lapanganId: Number(form.lapanganId),
      jenisId: lap?.jenisId ?? 0,
      hariMulai: hm,
      hariSelesai: hs,
      jamMulai: Number(form.jamMulai),
      jamSelesai: Number(form.jamSelesai),
      tarif: Number(form.tarif),
      berlakuMulai: form.berlakuMulai,
    };
    if (baru.jamSelesai <= baru.jamMulai) return setError('Jam selesai harus setelah jam mulai.');
    if (!(baru.tarif > 0)) return setError('Tarif per jam harus lebih dari 0.');
    if (tarifList.some((t) => t.id !== editId && Number(resolveLapanganId(t)) === baru.lapanganId && tumpangTindih(t, baru))) {
      return setError('Tarif tumpang tindih dengan tarif lain untuk lapangan, hari, dan jam yang sama.');
    }

    try {
      if (editId) await updateTarif(editId, baru);
      else await addTarif(baru);
      tutupModal();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan tarif.');
    }
  };

  const hapus = async (t) => {
    if (!window.confirm('Hapus tarif ini? Booking yang sudah dibuat tidak berubah.')) return;
    try {
      await deleteTarif(t.id);
      if (editId === t.id) tutupModal();
    } catch (err) {
      window.alert(err.message || 'Gagal menghapus tarif.');
    }
  };

  const columns = [
    { key: 'lapangan', label: 'Lapangan', render: (t) => <strong>{namaLapangan(t)}</strong> },
    { key: 'hari', label: 'Hari berlaku', render: (t) => labelHari(t.hariMulai, t.hariSelesai) },
    { key: 'jam', label: 'Rentang jam', render: (t) => `${jam(t.jamMulai)}–${jam(t.jamSelesai)}` },
    { key: 'berlakuMulai', label: 'Berlaku mulai' },
    { key: 'tarif', label: 'Tarif / jam', render: (t) => <strong className="price">{formatRupiah(t.tarif)}</strong> },
    {
      key: 'aksi',
      label: 'Aksi',
      render: (t) => (
        <div className="row">
          <button type="button" className="link" onClick={() => edit(t)}>Edit</button>
          <button type="button" className="link danger" onClick={() => hapus(t)}>Hapus</button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Manajemen Tarif"
        subtitle="Atur tarif per jam untuk setiap lapangan berdasarkan hari dan jam bermain"
        action={
          <button type="button" className="btn btn-primary" onClick={bukaTambah}>
            <Plus size={16} />
            Tambah Tarif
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
          <label>Lapangan</label>
          <select className="input" value={fLapangan} onChange={(e) => { setFLapangan(e.target.value); setPage(1); }}>
            <option value="">Semua lapangan</option>
            {lapanganList.map((l) => <option key={l.id} value={l.id}>{l.nama}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Hari</label>
          <select className="input" value={fHari} onChange={(e) => { setFHari(e.target.value); setPage(1); }}>
            <option value="">Semua hari</option>
            {NAMA_HARI.slice(1).map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={pageItems}
        empty="Belum ada tarif. Klik Tambah Tarif untuk menambahkan."
      />

      <div className="between mt">
        <span className="muted small">Menampilkan {pageItems.length} dari {rows.length} tarif</span>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <div className="mt">
        <InfoBox title="Aturan tarif">
          Setiap lapangan memiliki tarif untuk weekday &amp; weekend serta jam siang &amp; jam malam (pakai lampu).
          Tarif tidak boleh tumpang tindih pada lapangan, hari, dan jam yang sama.
        </InfoBox>
      </div>

      <Modal
        open={modalOpen}
        onClose={tutupModal}
        title={editId ? 'Ubah Tarif' : 'Tambah Tarif'}
        subtitle="Atur tarif sewa per jam untuk lapangan yang dipilih"
      >
        <form onSubmit={submit}>
          {error && <p className="alert alert-error">{error}</p>}

          <div className="field">
            <label>Lapangan</label>
            <select className="input" value={form.lapanganId} onChange={(e) => set('lapanganId', e.target.value)} required>
              <option value="">Pilih lapangan</option>
              {lapanganList.map((l) => (
                <option key={l.id} value={l.id}>{l.nama} ({l.jenis})</option>
              ))}
            </select>
            {lapanganList.length === 0 && (
              <small className="muted">
                Belum ada lapangan. <Link className="link" to="/admin/lapangan">Tambah lapangan dulu</Link>
              </small>
            )}
          </div>

          <div className="field">
            <label>Hari berlaku</label>
            <select className="input" value={form.hari} onChange={(e) => set('hari', e.target.value)}>
              {PILIHAN_HARI.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
            </select>
          </div>

          <div className="form-row">
            <div className="field">
              <label>Jam mulai</label>
              <select className="input" value={form.jamMulai} onChange={(e) => set('jamMulai', Number(e.target.value))}>
                {Array.from({ length: 24 }, (_, h) => h).map((h) => <option key={h} value={h}>{jam(h)}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Jam selesai</label>
              <select className="input" value={form.jamSelesai} onChange={(e) => set('jamSelesai', Number(e.target.value))}>
                {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => <option key={h} value={h}>{jam(h)}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label>Tarif per jam (Rp)</label>
              <input
                className="input"
                type="number"
                min="1"
                step="any"
                placeholder="150000"
                value={form.tarif}
                onChange={(e) => set('tarif', e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label>Berlaku mulai</label>
              <input
                className="input"
                type="date"
                value={form.berlakuMulai}
                onChange={(e) => set('berlakuMulai', e.target.value)}
                required
              />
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
