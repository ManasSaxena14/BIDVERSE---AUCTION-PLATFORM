import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';

/** Compact page list with ellipses: 1 … 4 5 6 … 12 */
const pageList = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i && p - sorted[i - 1] > 1 ? ['…', p] : [p]));
};

const arrowClass =
  'w-11 h-11 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center text-text-secondary transition-all duration-300 ease-out-expo disabled:opacity-30 disabled:cursor-not-allowed enabled:hover:border-gold/50 enabled:hover:text-gold enabled:hover:-translate-y-0.5';

/**
 * Numbered pagination with a gold indicator that glides between pages.
 * `id` keeps the shared-layout animation scoped when several are on a page.
 */
const Pagination = ({ page, totalPages, onChange, id = 'pagination', className = '' }) => {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className={`flex items-center justify-center gap-3 ${className}`}>
      <button onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page" className={arrowClass}>
        <ArrowLeft className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-1 p-1 rounded-full border border-white/[0.08] bg-white/[0.02] backdrop-blur-md">
        {pageList(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="w-8 text-center text-text-dim select-none">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p)}
              aria-label={`Go to page ${p}`}
              aria-current={p === page ? 'page' : undefined}
              className={`relative w-9 h-9 rounded-full text-sm font-semibold tabular-nums transition-colors duration-300 ${
                p === page ? 'text-bg-deep' : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {p === page && (
                <motion.span
                  layoutId={`${id}-active`}
                  className="absolute inset-0 rounded-full bg-gradient-gold shadow-glow-gold-sm"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{p}</span>
            </button>
          ),
        )}
      </div>

      <button onClick={() => onChange(page + 1)} disabled={page === totalPages} aria-label="Next page" className={arrowClass}>
        <ArrowRight className="w-4 h-4" />
      </button>
    </nav>
  );
};

export default Pagination;
