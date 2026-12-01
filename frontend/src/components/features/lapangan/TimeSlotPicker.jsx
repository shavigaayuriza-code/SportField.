
export default function TimeSlotPicker({
  jamBuka,
  jamTutup,
  terisi = new Set(),
  selected,
  onSelect,
}) {
  const daftarJam = Array.from(
    { length: Math.max(0, jamTutup - jamBuka) },
    (_, i) => jamBuka + i
  );

  if (daftarJam.length === 0) {
    return (
      <p className="muted small">
        Jadwal operasional belum tersedia.
      </p>
    );
  }

  return (
    <div className="time-slot-grid">
      {daftarJam.map((h) => {
        const penuh = terisi.has(h);
        const aktif = selected === h;

        return (
          <button
            key={h}
            type="button"
            disabled={penuh}
            onClick={() => onSelect(penuh ? null : h)}
            className={`time-slot ${
              penuh
                ? 'time-slot-disabled'
                : aktif
                ? 'time-slot-selected'
                : ''
            }`}
            aria-pressed={aktif}
            title={
              penuh
                ? 'Jadwal sudah terisi'
                : aktif
                ? 'Jadwal dipilih'
                : 'Pilih jadwal'
            }
          >
            {String(h).padStart(2, '0')}:00
          </button>
        );
      })}
    </div>
  );
}
