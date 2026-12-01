import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { tglPanjang, rentangJam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';

export default function BookingSaya() {
  const { user } = useAuth();
  const { getBookingPenyewa, updateStatus } = useBookings();

  const bookings = getBookingPenyewa(user?.username);

  const handleBatalkan = (kode) => {
    if (window.confirm(`Batalkan booking ${kode}?`)) {
      updateStatus(kode, 'dibatalkan', user?.nama || 'Penyewa');
    }
  };

  return (
    <>
      <PageHeader
        title="Booking Saya"
        subtitle="Daftar pemesanan lapangan yang sudah kamu buat."
      />

      {bookings.length === 0 ? (
        <div className="card">
          <h3 className="card-title">Belum ada booking</h3>
          <p className="muted mt">
            Kamu belum melakukan pemesanan lapangan.
          </p>
          <Link
            to="/penyewa/lapangan"
            className="btn btn-primary mt"
          >
            Daftar Lapangan
          </Link>
        </div>
      ) : (
        <div className="stack">
          {bookings.map((booking) => {
            const bisaBatal =
              booking.status === 'menunggu_pembayaran' ||
              booking.status === 'menunggu_bayar';

            return (
              <div className="card" key={booking.kode}>
                <div className="between">
                  <div>
                    <h3 className="card-title">
                      {booking.namaLapangan}
                    </h3>
                    <p className="muted small">
                      Kode: {booking.kode}
                    </p>
                  </div>

                  <Badge status={booking.status}>
                    {booking.status.replaceAll('_', ' ')}
                  </Badge>
                </div>

                <div className="summary-line mt">
                  <span>Tanggal bermain</span>
                  <strong>{tglPanjang(booking.tanggal)}</strong>
                </div>

                <div className="summary-line">
                  <span>Waktu</span>
                  <strong>
                    {rentangJam(booking.mulai, booking.selesai)}
                  </strong>
                </div>

                <div className="summary-line">
                  <span>Durasi</span>
                  <strong>{booking.durasi} jam</strong>
                </div>

                <div className="summary-line summary-total">
                  <span>Total pembayaran</span>
                  <strong>{formatRupiah(booking.total)}</strong>
                </div>

                <div className="flex-wrap mt">
                  <Link
                    to={`/penyewa/bukti/${booking.kode}`}
                    className="btn btn-outline"
                  >
                    Lihat Bukti
                  </Link>

                  {bisaBatal && (
                    <button
                      type="button"
                      className="btn"
                      style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                      onClick={() => handleBatalkan(booking.kode)}
                    >
                      Batalkan Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
