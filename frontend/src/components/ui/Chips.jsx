import { STATUS_TONES } from './status';

const TAG_VARIANTS = {
  default: 'bg-surface-container-lowest border-outline-variant text-on-surface',
  muted: 'bg-surface-container border-outline-variant text-on-surface-variant',
  accent: 'bg-surface-container-lowest border-outline-variant text-brand-accent',
  soft: 'bg-brand-accent/10 border-brand-accent/40 text-brand-accent',
  solid: 'bg-brand-black/80 border-brand-border text-brand-accent',
};

const TAG_SIZES = {
  xs: 'text-label-mono-xs px-2 py-0.5',
  sm: 'text-label-mono px-2.5 py-1',
};

// Teknoloji / etiket çipi (JetBrains Mono, büyük harf, köşesiz)
export const TagChip = ({ children, variant = 'default', size = 'sm', bracket = false, className = '' }) => (
  <span
    className={`inline-flex items-center font-mono uppercase border ${TAG_VARIANTS[variant]} ${TAG_SIZES[size]} ${className}`}
  >
    {bracket ? `[${children}]` : children}
  </span>
);

// Durum çipi: tone -> renk (status.js), label metni çağıran tarafından verilir (TR/EN)
export const StatusChip = ({ tone = 'muted', children, size = 'xs', className = '' }) => {
  const t = STATUS_TONES[tone] ?? STATUS_TONES.muted;
  return (
    <span
      className={`inline-flex items-center gap-1.5 border font-mono uppercase tracking-widest font-bold whitespace-nowrap ${t.chip} ${TAG_SIZES[size]} ${className}`}
    >
      <span aria-hidden="true" className={`w-1.5 h-1.5 shrink-0 ${t.dot}`}></span>
      {children}
    </span>
  );
};
