
const namaHari = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const namaBulan = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

// Tanggal hari ini dalam format YYYY-MM-DD
export const hariIni = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');

  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

// Mengubah tanggal menjadi format panjang
export const tglPanjang = (tanggal) => {
  if (!tanggal) return '-';

  const [tahun, bulan, hari] = tanggal.split('-').map(Number);
  const d = new Date(tahun, bulan - 1, hari);

  if (Number.isNaN(d.getTime())) return '-';

  return `${namaHari[d.getDay()]}, ${hari} ${namaBulan[bulan - 1]} ${tahun}`;
};

// Mengubah angka jam menjadi HH:00
export const jam = (angka) => {
  return `${String(angka).padStart(2, '0')}:00`;
};

// Mengubah jam mulai dan selesai menjadi rentang
export const rentangJam = (mulai, selesai) => {
  return `${jam(mulai)} - ${jam(selesai)}`;
};
