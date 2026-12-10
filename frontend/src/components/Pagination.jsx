import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Compact page list with ellipses: 1 … 4 5 6 … 12 */
const pageList = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i && p - sorted[i - 1] > 1 ? ['…', p] : [p]));
};

const Pagination = ({ page, totalPages, onChange, className = '' }) => {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className={`flex items-center justify-center gap-1 ${className}`}>
      <button onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page" className="btn btn-ghost btn-icon">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pageList(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="w-8 select-none text-center text-bone-4">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={`btn btn-icon num text-sm ${p === page ? 'bg-ink-800 text-bone ring-1 ring-inset ring-line-strong' : 'btn-ghost'}`}
          >
            {p}
          </button>
        ),
      )}
      <button onClick={() => onChange(page + 1)} disabled={page === totalPages} aria-label="Next page" className="btn btn-ghost btn-icon">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
};

export default Pagination;
