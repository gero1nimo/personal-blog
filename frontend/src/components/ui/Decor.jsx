import Icon from './Icon';

// Panel köşelerindeki cyan köşe braketleri (┌ ┐ └ ┘)
export const CornerBrackets = ({ size = 'w-3 h-3', inset = 'top-0 left-0 right-0 bottom-0', color = 'border-brand-accent' }) => {
  const [top, left, right, bottom] = inset.split(' ');
  return (
    <>
      <span aria-hidden="true" className={`absolute z-10 ${top} ${left} ${size} border-t-2 border-l-2 ${color}`}></span>
      <span aria-hidden="true" className={`absolute z-10 ${top} ${right} ${size} border-t-2 border-r-2 ${color}`}></span>
      <span aria-hidden="true" className={`absolute z-10 ${bottom} ${left} ${size} border-b-2 border-l-2 ${color}`}></span>
      <span aria-hidden="true" className={`absolute z-10 ${bottom} ${right} ${size} border-b-2 border-r-2 ${color}`}></span>
    </>
  );
};

// Görsel alanı boş olduğunda (ya da hiç görsel alanı olmayan projelerde) gösterilen nötr blok
export const ImagePlaceholder = ({ label, icon = 'image', className = '' }) => (
  <div
    className={`relative w-full h-full overflow-hidden bg-linear-to-br from-brand-surface-alt via-brand-surface to-brand-black ${className}`}
  >
    <div aria-hidden="true" className="absolute inset-0 engineering-grid opacity-60"></div>
    <div aria-hidden="true" className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-brand-accent/10 blur-2xl"></div>
    <div className="relative h-full flex flex-col items-center justify-center gap-2 text-outline p-4 text-center">
      <Icon name={icon} className="text-[32px] text-brand-accent/60" />
      {label ? (
        <span className="font-mono text-label-mono uppercase tracking-widest text-on-surface-variant line-clamp-2">
          {label}
        </span>
      ) : null}
    </div>
  </div>
);

// Görsel varsa gösterir, yoksa placeholder'a düşer
export const CoverImage = ({ src, alt, label, icon, className = '', imgClassName = '' }) =>
  src ? (
    <img src={src} alt={alt} loading="lazy" className={`w-full h-full object-cover ${imgClassName}`} />
  ) : (
    <ImagePlaceholder label={label} icon={icon} className={className} />
  );
