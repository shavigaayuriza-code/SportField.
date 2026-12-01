import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer, Download, ArrowLeft, Calendar, Clock, MapPin, User, CreditCard, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { tglPanjang, rentangJam } from '../../utils/formatTanggal';
import { downloadBuktiPdf } from '../../utils/pdfBukti';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';

export default function BuktiBooking() {
  const { kode } = useParams();
  const { user } = useAuth();
  const { getByKode } = useBookings();
  const [fetched, setFetched] = useState(null);

  const localBooking = getByKode(kode);

  useEffect(() => {
    if (localBooking || !localStorage.getItem('sf_token')) return;
    const numericId = String(kode || '').replace(/\D+/g, '');
    if (!numericId) return;

    api
      .get(`/booking/${Number(numericId)}/receipt`)
      .then((res) => {
        const d = res.data?.data;
        if (!d) return;
        setFetched({
          id: Number(numericId),
          kode: d.kode_booking || kode,
          penyewaId: user?.id,
          namaPenyewa: d.nama_penyewa,
          namaLapangan: d.nama_lapangan,
          jenisLapangan: d.jenis_lapangan || '-',
          tanggal: String(d.tanggal).slice(0, 10),
          mulai: parseInt(String(d.jam_mulai), 10) || 0,
          selesai: parseInt(String(d.jam_selesai), 10) || 0,
          durasi: Number(d.durasi_jam) || 1,
          total: Number(d.total_biaya) || 0,
          status: d.status,
          metode: 'Transfer bank',
        });
      })
      .catch(() => {});
  }, [kode, localBooking, user?.id]);

  const booking = localBooking || fetched;

  const isOwner =
    booking &&
    (String(booking.penyewaId).toLowerCase() === String(user?.username || '').toLowerCase() ||
      (user?.id && Number(booking.penyewaId) === Number(user.id)) ||
      (user?.nama && String(booking.namaPenyewa || '').toLowerCase() === String(user.nama).toLowerCase()));

  if (!booking || !isOwner) {
    return (
      <div className="card">
        <h3 className="card-title">Bukti booking tidak ditemukan</h3>
        <p className="muted mt">
          Data booking tidak tersedia atau bukan milik akun kamu.
        </p>
        <Link to="/penyewa/booking" className="btn btn-primary mt">
          Kembali ke Booking Saya
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Bukti Booking"
        subtitle="Simpan atau unduh e-ticket ini sebagai bukti pemesanan resmi"
        action={
          <div className="row">
            <Link to="/penyewa/booking" className="btn">
              <ArrowLeft size={16} />
              Kembali
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => window.print()}
            >
              <Printer size={16} />
              Cetak
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => downloadBuktiPdf(booking)}
            >
              <Download size={16} />
              Unduh PDF
            </button>
          </div>
        }
      />

      <div
        className="card"
        style={{
          maxWidth: 720,
          margin: '0 auto',
          padding: 0,
          overflow: 'hidden',
          border: '1px solid var(--border)',
        }}
      >
        {/* Header E-Ticket */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0f5e57 0%, #093e3a 100%)',
            color: '#ffffff',
            padding: '24px 28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.8 }}>
              E-Ticket Pemesanan Lapangan
            </div>
            <h2 style={{ margin: '4px 0 2px', fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>
              SPORTFIELD
            </h2>
            <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.85 }}>
              Kode Booking: <strong>{booking.kode}</strong>
            </p>
          </div>

          <div
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              padding: '6px 12px',
              borderRadius: 999,
            }}
          >
            <Badge status={booking.status} />
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '24px 28px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              marginBottom: 22,
            }}
          >
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <User size={18} style={{ color: 'var(--primary)', marginTop: 2, flexShrink: 0 }} />
              <div>
                <div className="muted small">Nama Penyewa</div>
                <strong>{booking.namaPenyewa}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <MapPin size={18} style={{ color: 'var(--primary)', marginTop: 2, flexShrink: 0 }} />
              <div>
                <div className="muted small">Lapangan</div>
                <strong>{booking.namaLapangan}</strong>
                {booking.jenisLapangan && (
                  <div className="muted small">{booking.jenisLapangan}</div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Calendar size={18} style={{ color: 'var(--primary)', marginTop: 2, flexShrink: 0 }} />
              <div>
                <div className="muted small">Tanggal Bermain</div>
                <strong>{tglPanjang(booking.tanggal)}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Clock size={18} style={{ color: 'var(--primary)', marginTop: 2, flexShrink: 0 }} />
              <div>
                <div className="muted small">Jam & Durasi</div>
                <strong>{rentangJam(booking.mulai, booking.selesai)}</strong>
                <div className="muted small">{booking.durasi} jam</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <CreditCard size={18} style={{ color: 'var(--primary)', marginTop: 2, flexShrink: 0 }} />
              <div>
                <div className="muted small">Metode Pembayaran</div>
                <strong>{booking.metode || 'Transfer bank'}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--primary)', marginTop: 2, flexShrink: 0 }} />
              <div>
                <div className="muted small">Status</div>
                <strong style={{ textTransform: 'capitalize' }}>
                  {String(booking.status || '').replaceAll('_', ' ')}
                </strong>
              </div>
            </div>
          </div>

          {/* Total Box */}
          <div
            style={{
              background: '#f6f5f1',
              borderRadius: 12,
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              border: '1px dashed var(--border)',
            }}
          >
            <div>
              <div className="muted small">Total Pembayaran</div>
              <div className="muted" style={{ fontSize: '0.78rem' }}>
                Tunjukkan bukti ini kepada petugas saat check-in di lapangan
              </div>
            </div>
            <div className="price" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
              {formatRupiah(booking.total)}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
