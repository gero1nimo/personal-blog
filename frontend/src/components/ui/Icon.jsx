// Material Symbols ikonu. Dekoratif olduğu için ekran okuyuculardan gizlenir;
// anlam taşıyan butonlarda aria-label / görünür metin kullanılmalı.
const Icon = ({ name, filled = false, className = '' }) => (
  <span
    aria-hidden="true"
    className={`material-symbols-outlined ${className}`}
    style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
  >
    {name}
  </span>
);

export default Icon;
