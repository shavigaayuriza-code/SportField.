import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  page,
  currentPage,
  totalPages,
  onChange,
  onPageChange,
}) {
  const activePage = page ?? currentPage ?? 1;
  const handleChange = onChange ?? onPageChange;

  if (!totalPages || totalPages <= 1 || !handleChange) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="pagination">
      <button
        type="button"
        disabled={activePage <= 1}
        onClick={() => handleChange(activePage - 1)}
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeft size={15} />
        Sebelumnya
      </button>

      {pages.map((num) => (
        <button
          key={num}
          type="button"
          className={num === activePage ? 'active' : ''}
          onClick={() => handleChange(num)}
          aria-current={num === activePage ? 'page' : undefined}
        >
          {num}
        </button>
      ))}

      <button
        type="button"
        disabled={activePage >= totalPages}
        onClick={() => handleChange(activePage + 1)}
        aria-label="Halaman berikutnya"
      >
        Berikutnya
        <ChevronRight size={15} />
      </button>
    </div>
  );
}
