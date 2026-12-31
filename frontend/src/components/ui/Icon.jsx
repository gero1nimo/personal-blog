// Material Symbols ikonu. Dekoratif olduğu için ekran okuyuculardan gizlenir;
// anlam taşıyan butonlarda aria-label / görünür metin kullanılmalı.
// Boyut className ile verilir (text-[18px] gibi); verilmezse yazının 1.25 katıdır.
const Icon = ({ name, filled = false, className = '' }) => (
  <span
    aria-hidden="true"
    className={`icon-symbol ${className}`}
    style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
  >
    {name}
  </span>
);

export default Icon;
