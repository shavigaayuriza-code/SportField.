import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useLapangan } from '../../context/LapanganContext';
import { useBookings } from '../../context/BookingContext';
import { hariIni, jam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';

const HARI_SINGKAT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const tambahHari = (iso, delta) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  const p = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
};

const labelHariTanggal = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return `${HARI_SINGKAT[dt.getDay()]}, ${d} ${BULAN_SINGKAT[m - 1]}`;
};

export default function JadwalLapangan() {
  const { lapanganAktif } = useLapangan();
  const { bookings } = useBookings();

  const [lapanganId, setLapanganId] = useState(() => lapanganAktif[0]?.id ?? '');
  const [mulaiTanggal, setMulaiTanggal] = useState(hariIni());

  const lap = lapanganAktif.find((l) => l.id === Number(lapanganId)) || lapanganAktif[0];

  const tujuhHari = Array.from({ length: 7 }, (_, i) => tambahHari(mulaiTanggal, i));

  const daftarJam = lap
    ? Array.from({ length: Math.max(0, lap.jamTutup - lap.jamBuka) }, (_, i) => lap.jamBuka + i)
    : [];

  const cariBooking = (tanggal, h) =>
    bookings.find(
      (b) =>
        b.status !== 'dibatalkan' &&
        b.status !== 'ditolak' &&
        Number(b.lapanganId) === lap?.id &&
        b.tanggal === tanggal &&
        h >= b.mulai &&
        h < b.selesai
    );

  return (
    <>
      <PageHeader
        title="Jadwal Mingguan (7 Hari)"
        subtitle="Pantau jadwal ketersediaan lapangan selama 7 hari ke depan"
        action={
          <Link to="/petugas/buat-booking" className="btn btn-primary">
            <Plus size={16} />
            Buat Booking
          </Link>
        }
      />

      <div className="filters">
        <div className="field">
          <label>Pilih Lapangan</label>
          <select
            className="input"
            value={lap?.id ?? ''}
            onChange={(e) => setLapanganId(Number(e.target.value))}
          >
            {lapanganAktif.length === 0 && <option value="">Belum ada lapangan aktif</option>}
            {lapanganAktif.map((l) => (
              <option key={l.id} value={l.id}>{l.nama} ({l.jenis})</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Mulai Tanggal</label>
          <input
            className="input"
            type="date"
            value={mulaiTanggal}
            onChange={(e) => setMulaiTanggal(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Navigasi Minggu</label>
          <div className="row">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setMulaiTanggal((t) => tambahHari(t, -7))}
            >
              <ChevronLeft size={15} />
              7 Hari Lalu
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setMulaiTanggal((t) => tambahHari(t, 7))}
            >
              7 Hari Berikutnya
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {!lap ? (
        <div className="card">
          <p className="muted">Belum ada lapangan aktif yang dapat ditampilkan.</p>
        </div>
      ) : (
        <div className="card">
          <div className="between mb" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 className="card-title" style={{ marginBottom: 2 }}>{lap.nama} · {lap.jenis}</h3>
              <p className="muted small">
                Periode {labelHariTanggal(tujuhHari[0])} – {labelHariTanggal(tujuhHari[6])} · Jam operasional {jam(lap.jamBuka)}–{jam(lap.jamTutup)}
              </p>
            </div>
            <div className="row small muted">
              <span><span className="slot-legend slot-available" />Tersedia</span>
              <span style={{ color: 'var(--danger)', fontWeight: 600 }}>
                <span className="slot-legend slot-full" />Terbooking
              </span>
            </div>
          </div>

          <div className="weekly-grid-wrap">
            <table className="weekly-grid">
              <thead>
                <tr>
                  <th>Jam</th>
                  {tujuhHari.map((tgl) => (
                    <th key={tgl}>{labelHariTanggal(tgl)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {daftarJam.map((h) => (
                  <tr key={h}>
                    <td className="weekly-hour-cell">{jam(h)}</td>
                    {tujuhHari.map((tgl) => {
                      const booking = cariBooking(tgl, h);
                      return (
                        <td key={`${tgl}-${h}`}>
                          {booking ? (
                            <div
                              className="weekly-slot-booked"
                              title={`Sudah dibooking oleh ${booking.namaPenyewa} (${booking.kode})`}
                              style={{
                                background: '#fee2e2',
                                borderColor: '#ef4444',
                                color: '#b91c1c',
                                cursor: 'not-allowed',
                              }}
                            >
                              {booking.kode}
                              <small>{booking.namaPenyewa}</small>
                            </div>
                          ) : (
                            <Link
                              to={`/petugas/buat-booking?lapangan=${lap.id}&tanggal=${tgl}&jam=${h}`}
                              className="weekly-slot-open"
                            >
                              Tersedia
                            </Link>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
