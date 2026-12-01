import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Clock } from 'lucide-react';
import { useLapangan } from '../../context/LapanganContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { jam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';

export default function CariLapangan() {
  const { lapanganAktif } = useLapangan();
  const [pencarian, setPencarian] = useState('');
  const [jenis, setJenis] = useState('semua');

  const daftarJenis = [
    ...new Set(lapanganAktif.map((lap) => lap.jenis).filter(Boolean)),
  ];

  const hasil = lapanganAktif.filter((lap) => {
    const cocokNama = lap.nama
      .toLowerCase()
      .includes(pencarian.toLowerCase());

    const cocokJenis =
      jenis === 'semua' || lap.jenis === jenis;

    return cocokNama && cocokJenis;
  });

  return (
    <>
      <PageHeader
        title="Daftar Lapangan"
        subtitle="Pilih dan cari lapangan olahraga sesuai kebutuhanmu."
      />

      <div className="card cari-filter-card">
        <div className="form-row">
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Cari nama lapangan</label>
            <div className="input-icon-wrapper">
              <Search size={16} className="input-icon-left" />
              <input
                className="input"
                type="text"
                placeholder="Masukkan nama lapangan..."
                value={pencarian}
                onChange={(e) => setPencarian(e.target.value)}
              />
            </div>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label>Jenis lapangan</label>
            <div className="input-icon-wrapper">
              <SlidersHorizontal size={16} className="input-icon-left" />
              <select
                className="input"
                value={jenis}
                onChange={(e) => setJenis(e.target.value)}
              >
                <option value="semua">Semua jenis</option>
                {daftarJenis.map((nama) => (
                  <option key={nama} value={nama}>
                    {nama}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="cari-list-header">
        <h3 className="card-title" style={{ marginBottom: 0 }}>Daftar Lapangan</h3>
        <span className="muted small">
          {hasil.length} lapangan ditemukan
        </span>
      </div>

      {hasil.length === 0 ? (
        <div className="card cari-empty">
          <Search size={32} />
          <h3>Lapangan tidak ditemukan</h3>
          <p className="muted">
            Coba kata kunci atau pilih jenis olahraga lain.
          </p>
        </div>
      ) : (
        <div className="cari-grid">
          {hasil.map((lap) => (
            <div className="card cari-card" key={lap.id}>
              <div className="cari-photo">
                {lap.foto ? (
                  <img src={lap.foto} alt={lap.nama} />
                ) : (
                  `Foto · ${lap.nama}`
                )}
              </div>

              <div className="cari-card-content">
                <div className="between">
                  <h3 className="card-title" style={{ marginBottom: 0 }}>
                    {lap.nama}
                  </h3>
                  <span className="badge badge-success">{lap.jenis}</span>
                </div>

                <p className="cari-info">
                  {lap.deskripsi || 'Belum ada deskripsi.'}
                </p>

                <div className="cari-location">
                  <Clock size={14} />
                  <span>Jam operasional: {jam(lap.jamBuka)} – {jam(lap.jamTutup)}</span>
                </div>

                <p className="cari-price">
                  {lap.hargaMulai !== null && lap.hargaMulai !== undefined
                    ? `${formatRupiah(lap.hargaMulai)} / jam`
                    : 'Tarif belum tersedia'}
                </p>

                <Link
                  to={`/penyewa/lapangan/${lap.id}`}
                  className="btn btn-primary cari-detail-button"
                >
                  Lihat Detail
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
