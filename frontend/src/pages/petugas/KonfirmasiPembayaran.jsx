import { useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { formatRupiah } from '../../utils/formatRupiah';
import { tglPanjang, rentangJam } from '../../utils/formatTanggal';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';

export default function KonfirmasiPembayaran() {
  const { user } = useAuth();
  const { bookings, updateStatus } = useBookings();
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);

  const pending = bookings
    .filter(
      (b) =>
        b.status === 'menunggu_pembayaran' ||
        b.status === 'menunggu_bayar' ||
        b.status === 'menunggu_konfirmasi'
    )
    .filter((b) =>
      `${b.kode} ${b.namaPenyewa} ${b.namaLapangan}`
        .toLowerCase()
        .includes(q.toLowerCase())
    );

  const handleKonfirmasi = (kode) => {
    updateStatus(kode, 'dikonfirmasi', user?.nama || 'Petugas');
    setSelected(null);
  };

  const handleTolak = (kode) => {
    updateStatus(kode, 'dibatalkan', user?.nama || 'Petugas');
    setSelected(null);
  };

  return (
    <>
      <PageHeader
        title="Konfirmasi Pembayaran"
        subtitle="Cocokkan nominal dan data transfer sebelum mengonfirmasi booking"
      />

      <div className="filters">
        <div className="field">
          <label>Cari pembayaran</label>
          <input
            className="input"
            placeholder="Cari kode booking atau nama penyewa..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <p className="muted small mb">{pending.length} pembayaran menunggu pemeriksaan</p>

      {pending.length === 0 ? (
        <div className="card">
          <p className="muted">Tidak ada pembayaran yang perlu dikonfirmasi saat ini.</p>
        </div>
      ) : (
        <div className="stack">
          {pending.map((b) => (
            <div className="card" key={b.kode}>
              <div className="between">
                <div>
                  <h3 className="card-title" style={{ marginBottom: 4 }}>
                    {b.kode} · {b.namaPenyewa}
                  </h3>
                  <p className="muted small">
                    {b.namaLapangan} · {tglPanjang(b.tanggal)} ({rentangJam(b.mulai, b.selesai)}) · {b.metode}
                  </p>
                </div>

                <div className="row">
                  <strong className="price">{formatRupiah(b.total)}</strong>
                  <Badge status={b.status} />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setSelected(b)}
                  >
                    Periksa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Konfirmasi Pembayaran"
        subtitle="Periksa detail booking dan pastikan nominal sudah sesuai sebelum konfirmasi"
        maxWidth={480}
      >
        {selected && (
          <div>
            <div
              style={{
                background: 'var(--bg-muted, #f6f5f1)',
                borderRadius: 12,
                padding: '14px 16px',
                border: '1px solid var(--border)',
              }}
            >
              <div className="between" style={{ marginBottom: 10 }}>
                <strong style={{ fontSize: '0.95rem' }}>{selected.kode}</strong>
                <Badge status={selected.status} />
              </div>

              <div className="summary-line">
                <span>Penyewa</span>
                <strong>{selected.namaPenyewa}</strong>
              </div>
              <div className="summary-line">
                <span>Lapangan</span>
                <strong>{selected.namaLapangan}</strong>
              </div>
              <div className="summary-line">
                <span>Tanggal</span>
                <strong>{tglPanjang(selected.tanggal)}</strong>
              </div>
              <div className="summary-line">
                <span>Jam bermain</span>
                <strong>
                  {rentangJam(selected.mulai, selected.selesai)} ({selected.durasi} jam)
                </strong>
              </div>
              <div className="summary-line">
                <span>Metode</span>
                <strong>{selected.metode || 'Transfer bank'}</strong>
              </div>
              <div className="summary-line summary-total" style={{ marginTop: 8, paddingTop: 10 }}>
                <span>Total tagihan</span>
                <strong className="price" style={{ fontSize: '1.1rem' }}>
                  {formatRupiah(selected.total)}
                </strong>
              </div>
            </div>

            <div className="form-actions" style={{ marginTop: 20 }}>
              <button type="button" className="btn" onClick={() => setSelected(null)}>
                Tutup
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                onClick={() => handleTolak(selected.kode)}
              >
                <XCircle size={15} />
                Tolak
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleKonfirmasi(selected.kode)}
              >
                <CheckCircle size={15} />
                Konfirmasi
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
