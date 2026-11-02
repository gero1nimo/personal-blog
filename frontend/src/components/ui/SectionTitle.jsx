// Tasarımlardaki iki başlık stili:
//  - FramedTitle: ana sayfadaki ortalanmış, 2px cyan çerçeveli kutu
//  - SectionHeader: About/Portfolio sayfalarındaki tam genişlik çerçeveli şerit

export const ZigzagDivider = ({ className = '' }) => (
  <div aria-hidden="true" className={`flex items-center justify-center gap-4 w-full max-w-xs ${className}`}>
    <div className="h-px flex-1 bg-brand-border"></div>
    <svg className="w-6 h-3 text-brand-accent" viewBox="0 0 24 12" fill="none" stroke="currentColor">
      <path d="M0 6 L6 0 L12 12 L18 0 L24 6" strokeWidth="2" />
    </svg>
    <div className="h-px flex-1 bg-brand-border"></div>
  </div>
);

export const FramedTitle = ({ as = 'h2', id, children, className = '' }) => {
  const Heading = as;
  return (
  <div className={`framed-box px-5 sm:px-8 py-3 bg-brand-surface ${className}`}>
    <Heading
      id={id}
      className="font-display font-bold text-lg sm:text-xl md:text-2xl text-white tracking-[0.18em] sm:tracking-[0.25em] uppercase text-center"
    >
      {children}
    </Heading>
  </div>
  );
};

const ORNAMENTS = {
  chevron: '>'.repeat(320),
  wave: '~'.repeat(320),
};

export const SectionHeader = ({
  as = 'h2',
  id,
  eyebrow,
  title,
  meta,
  ornament,
  className = '',
}) => {
  const Heading = as;
  return (
  <div
    className={`border-2 border-brand-accent bg-surface-container-low p-4 relative shadow-[0_0_12px_rgba(0,240,255,0.15)] ${className}`}
  >
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {eyebrow ? (
          <span className="font-mono text-label-mono text-brand-accent font-bold">{eyebrow}</span>
        ) : null}
        <Heading
          id={id}
          className="font-display text-headline-lg-mobile md:text-headline-lg text-primary uppercase"
        >
          {title}
        </Heading>
      </div>
      {meta ? (
        <div className="font-mono text-label-mono text-on-surface-variant flex flex-wrap items-center gap-2">
          {meta}
        </div>
      ) : null}
    </div>
    {ornament ? (
      <div
        aria-hidden="true"
        className="mt-3 font-mono text-label-mono-xs text-brand-accent overflow-hidden whitespace-nowrap opacity-75 select-none"
      >
        {ORNAMENTS[ornament]}
      </div>
    ) : null}
  </div>
  );
};

// Küçük ">> BAŞLIK // meta" etiket satırı (panel başlıkları için)
export const PanelLabel = ({ children, meta, className = '' }) => (
  <div className={`flex items-center justify-between gap-3 border-b border-brand-border pb-3 ${className}`}>
    <div className="flex items-center gap-2 min-w-0">
      <span aria-hidden="true" className="text-brand-accent font-mono text-label-mono font-bold">
        &gt;&gt;
      </span>
      <h2 className="font-mono text-title-tech uppercase text-primary truncate">{children}</h2>
    </div>
    {meta ? (
      <span className="font-mono text-label-mono-xs text-outline shrink-0 hidden sm:inline">{meta}</span>
    ) : null}
  </div>
);
