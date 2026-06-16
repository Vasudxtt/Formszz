import { IconChevronLeft, IconChevronRight } from './icons.jsx';

/**
 * Pagination controls.
 *
 * @param {{ page: number, totalPages: number, onPageChange: (p: number) => void }} props
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const go = (p) => {
    if (p >= 1 && p <= totalPages && p !== page) onPageChange(p);
  };

  // Build a compact window of page numbers around the current page.
  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        className="pagination__btn pagination__btn--nav"
        onClick={() => go(page - 1)}
        disabled={page === 1}
      >
        <IconChevronLeft width={16} height={16} /> Prev
      </button>

      {start > 1 && (
        <>
          <button className="pagination__btn" onClick={() => go(1)}>
            1
          </button>
          {start > 2 && <span className="pagination__ellipsis">…</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          key={p}
          className={`pagination__btn ${p === page ? 'is-active' : ''}`}
          onClick={() => go(p)}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="pagination__ellipsis">…</span>}
          <button className="pagination__btn" onClick={() => go(totalPages)}>
            {totalPages}
          </button>
        </>
      )}

      <button
        className="pagination__btn pagination__btn--nav"
        onClick={() => go(page + 1)}
        disabled={page === totalPages}
      >
        Next <IconChevronRight width={16} height={16} />
      </button>
    </nav>
  );
}
