import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, Trophy, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { useLapangan } from '../../context/LapanganContext';
import { formatRupiah } from '../../utils/formatRupiah';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';

export default function DashboardPenyewa() {
  const { user } = useAuth();
  const { getBookingPenyewa } = useBookings();
  const { lapanganAktif } = useLapangan();

  const bookings = getBookingPenyewa(user);

  const menunggu = bookings.filter(
    (b) => b.status === 'menunggu_pembayaran' || b.status === 'menunggu_bayar'
  ).length;

  const selesai = bookings.filter(
    (b) => b.status === 'selesai'
  ).length;

  const terbaru = bookings.slice(0, 5);
  const rekomendasi = (lapanganAktif || []).slice(0, 3);

  return (
    <>
      <PageHeader
        title="Dashboard Penyewa"
        subtitle={`Selamat datang, ${user?.nama || 'Penyewa'}! Siap bermain hari ini?`}
        action={
          <Link to="/penyewa/lapangan" className="btn btn-primary">
            Daftar Lapangan
          </Link>
        }
      />

      <div className="grid-3">
        <div className="card stat-card">
          <div className="stat-icon stat-icon-green">
            <CalendarCheck size={22} />
          </div>
          <div>
            <p className="muted small">Total Booking</p>
            <h2>{bookings.length}</h2>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-amber">
            <Clock size={22} />
          </div>
          <div>
            <p className="muted small">Menunggu Pembayaran</p>
            <h2>{menunggu}</h2>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon stat-icon-blue">
            <Trophy size={22} />
          </div>
          <div>
            <p className="muted small">Booking Selesai</p>
            <h2>{selesai}</h2>
          </div>
        </div>
      </div>

      <div className="card mt">
        <div className="between mb">
          <h3 className="card-title" style={{ marginBottom: 0 }}>Booking Terbaru</h3>
          <Link to="/penyewa/booking" className="link row">
            Lihat semua <ArrowRight size={14} />
          </Link>
        </div>

        {terbaru.length === 0 ? (
          <p className="muted">
            Kamu belum memiliki booking. Yuk, cari lapangan!
          </p>
        ) : (
          <div className="stack">
            {terbaru.map((b) => (
              <div className="between summary-line" key={b.kode}>
                <div>
                  <strong>{b.namaLapangan}</strong>
                  <p className="muted small">
                    {b.kode} · {b.tanggal}
                  </p>
                </div>

                <div className="row">
                  <div style={{ textAlign: 'right' }}>
                    <strong>{formatRupiah(b.total)}</strong>
                    <div>
                      <Badge status={b.status}>
                        {b.status.replaceAll('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                  <Link to={`/penyewa/bukti/${b.kode}`} className="btn btn-sm">
                    Detail
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt">
        <div className="between mb">
          <h3 className="card-title" style={{ marginBottom: 0 }}>Rekomendasi Lapangan</h3>
          <Link to="/penyewa/lapangan" className="link row">
            Lihat semua ({lapanganAktif?.length ?? 0}) <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid-3">
          {rekomendasi.map((lap) => (
            <div className="card field-card" key={lap.id}>
              <div className="photo-ph">
                {lap.foto ? <img src={lap.foto} alt={lap.nama} /> : `Foto · ${lap.nama}`}
              </div>
              <div className="field-card-body">
                <div>
                  <h4>{lap.nama}</h4>
                  <p className="muted small">{lap.jenis} · Tersedia</p>
                </div>
                <div className="between mt-sm">
                  <span className="price" style={{ fontSize: '14px' }}>
                    {lap.hargaMulai !== null && lap.hargaMulai !== undefined
                      ? `${formatRupiah(lap.hargaMulai)} / jam`
                      : 'Tarif belum tersedia'}
                  </span>
                  <Link to={`/penyewa/lapangan/${lap.id}`} className="btn btn-sm btn-outline">
                    Lihat Detail
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
