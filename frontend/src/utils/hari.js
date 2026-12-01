export const NAMA_HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

// 1 = Senin ... 7 = Minggu
export const hariKe = (iso) => {
  const d = new Date(iso + 'T00:00:00').getDay();
  return d === 0 ? 7 : d;
};

export const labelHari = (a, b) =>
  a === 1 && b === 7 ? 'Setiap hari' : a === b ? NAMA_HARI[a] : `${NAMA_HARI[a]}–${NAMA_HARI[b]}`;

export const PILIHAN_HARI = [
  { value: '1-7', label: 'Setiap hari' },
  { value: '1-5', label: 'Senin–Jumat' },
  { value: '6-7', label: 'Sabtu–Minggu' },
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: `${n}-${n}`, label: NAMA_HARI[n] })),
];