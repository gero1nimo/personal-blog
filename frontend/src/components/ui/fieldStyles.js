// Form girdisi sınıfları. İki stil var:
//  - underline: iletişim formu (alt çizgi + sol cyan ray)
//  - boxed: admin formları (koyu iç yüzey + 1px çizgi, odakta cyan çerçeve ve parıltı)

export const underlineInput = (hasError = false) =>
  `w-full bg-transparent border-0 border-b px-0 py-2 text-body-md text-on-surface placeholder:text-outline placeholder:font-mono focus:outline-none transition-colors duration-150 ${
    hasError
      ? 'border-error text-error focus:shadow-[0_1px_0_0_var(--color-error)]'
      : 'border-outline-variant focus:border-brand-accent focus:shadow-[0_1px_0_0_var(--color-brand-accent)]'
  }`;

export const boxedInput = (hasError = false) =>
  `w-full bg-brand-black border px-3 py-2.5 text-body-md text-brand-ink placeholder:text-brand-faint placeholder:font-mono focus:outline-none transition-[border-color,box-shadow] duration-150 ${
    hasError
      ? 'border-error focus:shadow-[0_0_12px_rgba(255,180,171,0.25)]'
      : 'border-brand-border focus:border-brand-accent focus:shadow-[0_0_12px_rgba(0,240,255,0.25)]'
  }`;

export const searchInput =
  'w-full bg-brand-black border border-brand-border pl-10 pr-4 py-2.5 min-h-11 text-body-md text-brand-ink placeholder:text-brand-faint placeholder:font-mono focus:outline-none focus:border-brand-accent focus:shadow-[0_0_12px_rgba(0,240,255,0.25)] transition-colors';
