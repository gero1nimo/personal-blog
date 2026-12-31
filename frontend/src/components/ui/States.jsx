import Icon from './Icon';

// Yükleniyor durumu: dönen ikon + terminal tarzı metin
export const LoadingState = ({ label = 'LOADING', className = '' }) => (
  <div role="status" aria-live="polite" className={`flex flex-col items-center justify-center gap-3 py-20 ${className}`}>
    <Icon name="progress_activity" className="text-[32px] text-brand-accent animate-spin" />
    <span className="font-mono text-label-mono uppercase tracking-widest text-on-surface-variant">
      {label}
      <span aria-hidden="true" className="animate-blink">_</span>
    </span>
  </div>
);

// Yüklenen kartın yerini tutan iskelet. Boyu gerçek karta yakın olmalı ki içerik gelince sayfa az kaysın.
export const SkeletonCard = ({ className = '' }) => (
  <div aria-hidden="true" className={`border border-brand-border bg-brand-surface p-5 flex flex-col gap-4 ${className}`}>
    <div className="h-5 w-2/3 bg-brand-raised animate-pulse"></div>
    <div className="h-4 w-full bg-brand-raised animate-pulse"></div>
    <div className="h-4 w-4/5 bg-brand-raised animate-pulse"></div>
    <div className="mt-auto h-11 w-1/2 bg-brand-raised animate-pulse"></div>
  </div>
);

// Hata / boş durum kutusu
export const StateMessage = ({ icon = 'info', tone = 'default', title, text, action, className = '' }) => {
  const isError = tone === 'error';
  return (
    <div
      role={isError ? 'alert' : undefined}
      className={`flex flex-col items-center text-center gap-4 py-16 px-6 border ${
        isError ? 'border-error/60 bg-error-container/10' : 'border-brand-border bg-brand-surface'
      } ${className}`}
    >
      <div
        className={`w-14 h-14 flex items-center justify-center border ${
          isError ? 'border-error text-error' : 'border-brand-border text-brand-accent bg-brand-black'
        }`}
      >
        <Icon name={icon} className="text-[28px]" />
      </div>
      {title ? <h3 className="font-display text-headline-sm text-brand-ink">{title}</h3> : null}
      {text ? <p className="text-body-md text-on-surface-variant max-w-md">{text}</p> : null}
      {action}
    </div>
  );
};

// Form/sayfa içi uyarı şeridi
export const Alert = ({ tone = 'error', children, className = '' }) => {
  const tones = {
    error: 'border-error bg-error-container/20 text-error',
    success: 'border-brand-accent/60 bg-brand-accent/10 text-brand-accent',
    info: 'border-outline-variant bg-surface-container-low text-on-surface-variant',
  };
  const icons = { error: 'warning', success: 'check_circle', info: 'info' };
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`relative border pl-4 pr-3 py-2.5 flex items-start gap-2 font-mono text-label-mono ${tones[tone]} ${className}`}
    >
      <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-1 bg-current"></span>
      <Icon name={icons[tone]} className="text-[18px] shrink-0" />
      <div className="flex-1 normal-case">{children}</div>
    </div>
  );
};
