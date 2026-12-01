import { jsPDF } from 'jspdf';
import { formatRupiah } from './formatRupiah';
import { tglPanjang, rentangJam } from './formatTanggal';

export function downloadBuktiPdf(booking) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  doc.setFillColor(15, 94, 87);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('SPORTFIELD', 18, 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Bukti Pemesanan Lapangan Olahraga', 18, 23);

  doc.setTextColor(24, 24, 27);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`Kode Booking: ${booking.kode}`, 18, 48);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Status: ${String(booking.status || '').replaceAll('_', ' ').toUpperCase()}`, 18, 56);

  doc.setDrawColor(226, 232, 240);
  doc.line(18, 62, 192, 62);

  const rows = [
    ['Nama Penyewa', booking.namaPenyewa || '-'],
    ['Lapangan', booking.namaLapangan || '-'],
    ['Jenis Lapangan', booking.jenisLapangan || '-'],
    ['Tanggal Bermain', tglPanjang(booking.tanggal)],
    ['Jam Bermain', rentangJam(booking.mulai, booking.selesai)],
    ['Durasi', `${booking.durasi} jam`],
    ['Metode Pembayaran', booking.metode || '-'],
    ['Total Biaya', formatRupiah(booking.total)],
  ];

  let y = 74;
  rows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(label, 18, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(24, 24, 27);
    doc.text(String(val), 85, y);

    y += 10;
  });

  doc.setDrawColor(226, 232, 240);
  doc.line(18, y + 2, 192, y + 2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Tunjukkan bukti ini kepada petugas saat check-in di lapangan.', 18, y + 12);

  doc.save(`Bukti-Booking-${booking.kode}.pdf`);
}
