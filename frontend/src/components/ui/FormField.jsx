import Icon from './Icon';

// Etiket + girdi + hata metni. children bir render fonksiyonu olabilir:
// ({ id, describedBy, invalid }) => <input ... />
// rail: odaklanınca soldaki 2px cyan ray (iletişim formu tasarımı)
const FormField = ({ id, label, required = false, error, hint, rail = false, aside, children, className = '' }) => {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  const railClass = rail
    ? `pl-3 border-l-2 py-1 transition-colors duration-150 ${
        error
          ? 'border-error bg-error-container/10'
          : 'border-transparent focus-within:border-brand-accent focus-within:bg-surface-container-high/40'
      }`
    : '';

  return (
    <div className={`group space-y-1.5 ${railClass} ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className={`block font-mono text-label-mono uppercase transition-colors ${
            error ? 'text-error font-bold' : 'text-on-surface-variant group-focus-within:text-brand-accent'
          }`}
        >
          {label}
          {required ? (
            <span aria-hidden="true" className="text-brand-accent ml-1">
              *
            </span>
          ) : null}
          {error ? <span aria-hidden="true"> [!]</span> : null}
        </label>
        {error ? <Icon name="error" className="text-error text-[16px]" /> : aside}
      </div>
      {typeof children === 'function' ? children({ id, describedBy, invalid: Boolean(error) }) : children}
      {error ? (
        <p id={errorId} className="font-mono text-label-mono text-error normal-case">
          [!] {error}
        </p>
      ) : null}
      {hint && !error ? (
        <p id={hintId} className="font-mono text-label-mono-xs text-outline normal-case">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default FormField;
