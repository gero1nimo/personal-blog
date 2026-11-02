import Icon from './Icon';

// Gösterilecek sayfa numaraları: mevcut sayfanın çevresinde en fazla 5 numara
const pageWindow = (page, pages) => {
  const size = Math.min(5, pages);
  let start = Math.max(1, page - Math.floor(size / 2));
  start = Math.min(start, pages - size + 1);
  return Array.from({ length: size }, (_, i) => start + i);
};

const Pagination = ({
  page,
  pages,
  onChange,
  prevLabel = 'Previous page',
  nextLabel = 'Next page',
  navLabel = 'Pagination',
  className = '',
}) => {
  const total = Math.max(pages, 1);
  if (total <= 1) return null;

  const base =
    'w-11 h-11 sm:w-10 sm:h-10 flex items-center justify-center border font-mono text-label-mono transition-colors';

  return (
    <nav aria-label={navLabel} className={`flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        aria-label={prevLabel}
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={`${base} border-brand-border bg-brand-surface text-on-surface-variant hover:text-brand-accent hover:border-brand-accent disabled:opacity-40 disabled:pointer-events-none`}
      >
        <Icon name="chevron_left" className="text-[20px]" />
      </button>
      {pageWindow(page, total).map((n) =>
        n === page ? (
          <span
            key={n}
            aria-current="page"
            className={`${base} border-brand-accent bg-brand-accent text-brand-black font-bold shadow-[0_0_8px_rgba(0,240,255,0.4)]`}
          >
            {n}
          </span>
        ) : (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`${base} border-brand-border bg-brand-surface text-on-surface-variant hover:text-brand-accent hover:border-brand-accent`}
          >
            {n}
          </button>
        )
      )}
      <button
        type="button"
        aria-label={nextLabel}
        onClick={() => onChange(page + 1)}
        disabled={page >= total}
        className={`${base} border-brand-border bg-brand-surface text-on-surface-variant hover:text-brand-accent hover:border-brand-accent disabled:opacity-40 disabled:pointer-events-none`}
      >
        <Icon name="chevron_right" className="text-[20px]" />
      </button>
    </nav>
  );
};

export default Pagination;
