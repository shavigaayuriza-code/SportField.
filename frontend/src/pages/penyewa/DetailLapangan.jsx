import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, CheckCircle2, Sparkles } from 'lucide-react';

import { useLapangan } from '../../context/LapanganContext';
import { useBookings } from '../../context/BookingContext';

import { formatRupiah } from '../../utils/formatRupiah';
import {
  tglPanjang,
  hariIni,
  jam,
} from '../../utils/formatTanggal';

import PageHeader from '../../components/ui/PageHeader';
import TimeSlotPicker from '../../components/features/lapangan/TimeSlotPicker';

export default function DetailLapangan() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const navigate = useNavigate();

  const { slotTerisi, fetchSlotTerisi } = useBookings();
  const { getLapangan } = useLapangan();

  const lap = getLapangan(id);

  const tanggalAwal = sp.get('tanggal') || hariIni();

  const [tanggal, setTanggal] = useState(
    tanggalAwal >= hariIni() ? tanggalAwal : hariIni()
  );

  const [jamDipilih, setJamDipilih] = useState(() => {
    const nilai = sp.get('jam');
    return nilai !== null ? Number(nilai) : null;
  });

  useEffect(() => {
    if (lap?.id && tanggal) {
      fetchSlotTerisi(lap.id, tanggal);
    }
  }, [lap?.id, tanggal, fetchSlotTerisi]);

  if (!lap || lap.status !== 'aktif') {
    return (
      <div className="card">
        <p>Lapangan tidak tersedia.</p>
        <Link to="/penyewa/lapangan" className="link">
          Kembali ke daftar lapangan
        </Link>
      </div>
    );
  }

  const fasilitas = Array.isArray(lap.fasilitas)
    ? lap.fasilitas
    : [];

  const terisi = slotTerisi(lap.id, tanggal);

  const jamValid =
    jamDipilih !== null &&
    jamDipilih >= lap.jamBuka &&
    jamDipilih < lap.jamTutup &&
    !terisi.has(jamDipilih);

  const handleTanggal = (e) => {
    setTanggal(e.target.value);
    setJamDipilih(null);
  };

  const lanjut = () => {
    if (tanggal < hariIni()) {
      alert('Tanggal bermain tidak boleh sudah lewat.');
      return;
    }

    if (jamDipilih !== null && !jamValid) {
      alert('Jadwal tersebut sudah terisi. Silakan pilih jam lain.');
      setJamDipilih(null);
      return;
    }

    const params = new URLSearchParams();
    params.set('tanggal', tanggal);

    if (jamValid) {
      params.set('jam', jamDipilih);
    }

    navigate(
      `/penyewa/lapangan/${lap.id}/booking?${params.toString()}`
    );
  };

  return (
    <>
      <PageHeader
        title={lap.nama}
        subtitle={`${lap.jenis} · Operasional ${jam(lap.jamBuka)} – ${jam(lap.jamTutup)}`}
        action={
          <Link to="/penyewa/lapangan" className="btn">
            <ArrowLeft size={16} />
            Daftar Lapangan
          </Link>
        }
      />

      <div className="grid-side">
        <div className="stack-lg">
          {/* Foto utama */}
          <div className="photo-ph photo-lg" style={{ overflow: 'hidden' }}>
            {lap.foto ? (
              <img src={lap.foto} alt={lap.nama} />
            ) : (
              `Foto utama · ${lap.nama}`
            )}
          </div>

          {/* Informasi & fasilitas */}
          <div className="card">
            <div className="between mb">
              <h3 className="card-title" style={{ marginBottom: 0 }}>Tentang Lapangan</h3>
              <span className="badge badge-info">{lap.jenis}</span>
            </div>

            <p style={{ color: 'var(--text-soft)', lineHeight: 1.65 }}>
              {lap.deskripsi || 'Lapangan standar nasional siap digunakan untuk latihan maupun pertandingan.'}
            </p>

            {fasilitas.length > 0 && (
              <div className="mt">
                <p className="muted small" style={{ fontWeight: 600, marginBottom: 10 }}>
                  Fasilitas Tersedia
                </p>

                <div className="flex-wrap">
                  {fasilitas.map((item, index) => (
                    <span className="badge badge-secondary row" key={index} style={{ gap: 6, padding: '6px 12px' }}>
                      <CheckCircle2 size={13} style={{ color: 'var(--primary)' }} />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ketersediaan jadwal */}
          <div className="card">
            <div className="between mb" style={{ flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h3 className="card-title" style={{ marginBottom: 2 }}>Pilih Jadwal Bermain</h3>
                <p className="muted small">{tglPanjang(tanggal)}</p>
              </div>

              <div className="row">
                <Calendar size={16} className="muted" />
                <input
                  className="input"
                  type="date"
                  value={tanggal}
                  min={hariIni()}
                  onChange={handleTanggal}
                  style={{ width: 'auto' }}
                />
              </div>
            </div>

            <TimeSlotPicker
              jamBuka={lap.jamBuka}
              jamTutup={lap.jamTutup}
              terisi={terisi}
              selected={jamDipilih}
              onSelect={setJamDipilih}
            />

            <div className="flex-wrap mt" style={{ gap: 18 }}>
              <span className="muted small">
                <span className="slot-legend slot-available" />
                Tersedia
              </span>

              <span className="muted small">
                <span className="slot-legend slot-selected" />
                Dipilih
              </span>

              <span className="muted small" style={{ color: 'var(--danger)', fontWeight: 600 }}>
                <span className="slot-legend slot-full" />
                Sudah Dibooking
              </span>
            </div>
          </div>
        </div>

        {/* Ringkasan booking sticky */}
        <div className="card" style={{ position: 'sticky', top: 88 }}>
          <div className="between">
            <span className="badge badge-success">Tersedia</span>
            <span className="muted small row" style={{ gap: 5 }}>
              <Clock size={14} />
              {jam(lap.jamBuka)} – {jam(lap.jamTutup)}
            </span>
          </div>

          <div className="mt">
            <p className="muted small">Harga mulai dari</p>
            <p className="price" style={{ fontSize: 24, marginTop: 2 }}>
              {lap.hargaMulai !== null && lap.hargaMulai !== undefined
                ? `${formatRupiah(lap.hargaMulai)}`
                : 'Tarif belum diatur'}
              {lap.hargaMulai !== null && lap.hargaMulai !== undefined && (
                <span className="muted small" style={{ fontWeight: 500 }}> / jam</span>
              )}
            </p>
          </div>

          <div className="divider mt mb" />

          <div className="summary-line">
            <span>Tanggal</span>
            <strong>{tglPanjang(tanggal)}</strong>
          </div>

          <div className="summary-line">
            <span>Jam dipilih</span>
            <strong style={{ color: jamValid ? 'var(--primary)' : 'var(--muted)' }}>
              {jamValid ? `${jam(jamDipilih)} – ${jam(jamDipilih + 1)}` : 'Belum dipilih'}
            </strong>
          </div>

          {jamValid && (
            <div className="alert alert-success mt row" style={{ marginBottom: 0 }}>
              <Sparkles size={15} />
              <span>Slot {jam(jamDipilih)} siap dibooking</span>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-block mt"
            onClick={lanjut}
          >
            Booking Sekarang
          </button>

          <Link
            to="/penyewa/lapangan"
            className="btn btn-block mt-sm"
          >
            Kembali
          </Link>
        </div>
      </div>
    </>
  );
}
