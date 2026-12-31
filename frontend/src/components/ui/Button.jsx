import { Link } from 'react-router-dom';
import Icon from './Icon';

const VARIANTS = {
  primary:
    'bg-brand-accent text-brand-black border border-brand-accent font-bold hover:bg-brand-accent-hover hover:shadow-[0_0_16px_rgba(0,240,255,0.5)]',
  outline:
    'bg-brand-surface text-brand-ink border border-brand-border font-semibold hover:border-brand-accent hover:text-brand-accent',
  ghost:
    'bg-transparent text-on-surface-variant border border-transparent hover:border-brand-border hover:text-brand-ink',
  danger:
    'bg-error-container/20 text-error border border-error font-bold hover:bg-error hover:text-on-error',
};

// Mobilde en az 44px dokunma alanı
const SIZES = {
  sm: 'px-3 py-1.5 min-h-11 sm:min-h-9',
  md: 'px-5 py-2.5 min-h-11',
  lg: 'px-8 py-3.5 min-h-12',
};

// to -> Link, href -> <a>, aksi halde <button>
const Button = ({
  to,
  href,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const classes = `inline-flex items-center justify-center gap-2 font-mono text-label-mono uppercase tracking-wider transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {icon ? <Icon name={icon} className="text-[18px] shrink-0" /> : null}
      {children}
      {iconRight ? <Icon name={iconRight} className="text-[18px] shrink-0" /> : null}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  );
};

export default Button;
