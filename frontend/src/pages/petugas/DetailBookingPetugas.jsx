import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer, Download, CheckCircle, XCircle, Flag } from 'lucide-react';
import api from '../../api/axios';
import { useBookings } from '../../context/BookingContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { tglPanjang, rentangJam } from '../../utils/formatTanggal';
import { downloadBuktiPdf } from '../../utils/pdfBukti';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';

export default function DetailBookingPetugas() {
  const { kode } = useParams();
  const { getByKode, updateStatus } = useBookings();
  const [fetched, setFetched] = useState(null);

  const localBooking = getByKode(kode);

  useEffect(() => {
    if (localBooking || !localStorage.getItem('sf_token')) return;
    const numericId = String(kode || '').replace(/\D+/g, '');
    if (!numericId) return;

    api
      .get(`/booking/${Number(numericId)}`)
      .then((res) => {
        const b = res.data?.data;
        if (!b) return;
        const mulai = parseInt(String(b.jam_mulai), 10) || 0;
        const selesai = parseInt(String(b.jam_selesai), 10) || 0;
        setFetched({
          id: b.id,
          kode: `BK-${String(b.id).padStart(5, '0')}`,
          penyewaId: b.user_id,
          namaPenyewa: b.nama_penyewa,
          namaLapangan: b.nama_lapangan,
          tanggal: String(b.tanggal).slice(0, 10),
          mulai,
          selesai,
          durasi: Number(b.durasi_jam) || Math.max(1, selesai - mulai),
          total: Number(b.total_biaya) || 0,
          status: b.status,
          metode: 'Transfer bank',
          catatan: '',
        });
      })
      .catch(() => {});
  }, [kode, localBooking]);

  const booking = localBooking || fetched;

  const ubahStatus = (status) => {
    updateStatus(booking.kode, status);
    setFetched((prev) => (prev ? { ...prev, status } : prev));
  };

  if (!booking) {
    return (
      <div className="card">
        <h3 className="card-title">Booking tidak ditemukan</h3>
        <p className="muted mb">Data booking dengan kode {kode} tidak tersedia.</p>
        <Link to="/petugas/booking" className="btn btn-primary">
          Kembali ke Daftar Booking
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={`Detail Booking · ${booking.kode}`}
        subtitle="Informasi pemesanan dan tindakan petugas"
        action={
          <div className="row">
            <Link to="/petugas/booking" className="btn">
              Kembali
            </Link>
            <button type="button" className="btn btn-outline" onClick={() => downloadBuktiPdf(booking)}>
              <Download size={16} />
              Unduh PDF
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={16} />
              Cetak Bukti
            </button>
          </div>
        }
      />

      <div className="grid-side">
        <div className="stack-lg">
          <div className="card">
            <div className="between mb">
              <h3 className="card-title" style={{ marginBottom: 0 }}>Informasi Booking</h3>
              <Badge status={booking.status} />
            </div>

            <div className="summary-line">
              <span>Nama penyewa</span>
              <strong>{booking.namaPenyewa}</strong>
            </div>
            <div className="summary-line">
              <span>Lapangan</span>
              <strong>{booking.namaLapangan}</strong>
            </div>
            <div className="summary-line">
              <span>Tanggal</span>
              <strong>{tglPanjang(booking.tanggal)}</strong>
            </div>
            <div className="summary-line">
              <span>Waktu booking</span>
              <strong>{rentangJam(booking.mulai, booking.selesai)} ({booking.durasi} jam)</strong>
            </div>
            <div className="summary-line">
              <span>Catatan penyewa</span>
              <strong>{booking.catatan || '-'}</strong>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title">Tindakan Petugas</h3>
            <div className="flex-wrap">
              {(booking.status === 'menunggu_pembayaran' ||
                booking.status === 'menunggu_bayar' ||
                booking.status === 'menunggu_konfirmasi') && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => ubahStatus('dikonfirmasi')}
                >
                  <CheckCircle size={16} />
                  Konfirmasi Pembayaran
                </button>
              )}

              {(booking.status === 'dibayar' || booking.status === 'dikonfirmasi') && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => ubahStatus('selesai')}
                >
                  <Flag size={16} />
                  Tandai Selesai
                </button>
              )}

              {booking.status !== 'selesai' && booking.status !== 'dibatalkan' && (
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                  onClick={() => {
                    if (window.confirm(`Batalkan booking ${booking.kode}?`)) {
                      ubahStatus('dibatalkan');
                    }
                  }}
                >
                  <XCircle size={16} />
                  Batalkan Booking
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Pembayaran</h3>
          <div className="summary-line">
            <span>Metode</span>
            <strong>{booking.metode}</strong>
          </div>
          <div className="summary-line">
            <span>Durasi</span>
            <strong>{booking.durasi} jam</strong>
          </div>
          <div className="summary-line summary-total">
            <span>Total</span>
            <span className="price">{formatRupiah(booking.total)}</span>
          </div>
        </div>
      </div>
    </>
  );
}
