export default function Badge({ status, children, variant }) {
  const value = status || variant || '';
  const label = children || value.replaceAll('_', ' ');

  const statusClass = {
    aktif: 'badge-success',
    nonaktif: 'badge-danger',
    perawatan: 'badge-warning',
    tersedia: 'badge-success',
    penuh: 'badge-danger',
    menunggu: 'badge-warning',
    menunggu_bayar: 'badge-warning',
    menunggu_pembayaran: 'badge-warning',
    menunggu_konfirmasi: 'badge-info',
    dibayar: 'badge-success',
    dikonfirmasi: 'badge-success',
    dibatalkan: 'badge-danger',
    ditolak: 'badge-danger',
    selesai: 'badge-success',
  };

  return (
    <span className={`badge ${statusClass[value] || 'badge-secondary'}`}>
      {label}
    </span>
  );
}
