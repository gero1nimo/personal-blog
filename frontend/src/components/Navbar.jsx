import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from './ui/Icon';
import Button from './ui/Button';
import { useProfile } from '../context/profile';
import { initials } from '../utils/format';
import { splitName } from '../utils/profile';

const navLinks = [
  { to: '/about', label: 'About' },
  { to: '/#skills', label: 'Skills', hash: true },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/blog', label: 'Blog' },
];

const linkBase =
  "relative py-1 font-mono text-label-mono uppercase tracking-widest transition-colors after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-brand-accent after:transition-all";

// Menünün açık/kapalı durumu PublicLayout'tadır: menü açıkken arkadaki sayfayı da o devre dışı bırakır.
const Navbar = ({ isMenuOpen, onMenuChange }) => {
  const { name } = useProfile();
  const { firstName, lastName } = splitName(name);
  const location = useLocation();
  const toggleRef = useRef(null);

  // Menü açıkken Escape ile kapanır (odak menü düğmesine döner) ve arka plan kaydırılmaz.
  // Ekran masaüstü genişliğine çıkarsa menü CSS ile gizlenir; sayfa kilitli kalmasın diye state de kapatılır.
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      onMenuChange(false);
      toggleRef.current?.focus();
    };
    const desktop = window.matchMedia('(min-width: 48rem)'); // Tailwind md
    const onDesktop = (e) => e.matches && onMenuChange(false);
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onDesktop);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onDesktop);
      document.body.style.overflow = prevOverflow;
    };
  }, [isMenuOpen, onMenuChange]);

  const desktopClass = ({ isActive }, hash) => {
    const active = hash ? location.pathname === '/' && location.hash === '#skills' : isActive;
    return `${linkBase} ${
      active ? 'text-brand-accent after:w-full' : 'text-slate-300 hover:text-brand-accent after:w-0 hover:after:w-full'
    }`;
  };

  return (
    <>
    <header className="sticky top-0 z-50 backdrop-blur-md bg-brand-black/80 border-b border-brand-border/60">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group" aria-label={`${name} — Home`}>
          <span className="w-10 h-10 border-2 border-brand-accent flex items-center justify-center font-display font-bold text-brand-accent text-lg tracking-wider group-hover:bg-brand-accent group-hover:text-black transition-all">
            {initials(name)}
          </span>
          <span className="font-display font-semibold text-lg tracking-tight text-white hidden sm:inline uppercase">
            {firstName}
            {lastName ? <span className="text-brand-accent">.{lastName}</span> : null}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={(state) => desktopClass(state, link.hash)}>
              {link.label}
            </NavLink>
          ))}
          <Button to="/#contact" variant="outline">
            Contact Me
          </Button>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => onMenuChange(!isMenuOpen)}
          className="md:hidden w-11 h-11 flex items-center justify-center border border-brand-border text-brand-ink hover:border-brand-accent hover:text-brand-accent transition-colors"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          <Icon name={isMenuOpen ? 'close' : 'menu'} className="text-[24px]" />
        </button>
      </div>
    </header>

      {/* Menü header'ın dışında: header'daki backdrop-blur, fixed öğeler için kapsayıcı blok oluşturur */}
      {isMenuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="md:hidden fixed inset-x-0 top-16 bottom-0 z-40 bg-brand-black border-t border-brand-border grid-bg overflow-y-auto"
        >
          <div className="px-4 py-6 flex flex-col">
            {[{ to: '/', label: 'Home' }, ...navLinks].map((link, index) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between min-h-14 border-b border-brand-border font-display text-2xl transition-colors ${
                    isActive && !link.hash ? 'text-brand-accent' : 'text-brand-ink hover:text-brand-accent'
                  }`
                }
              >
                <span>
                  <span aria-hidden="true" className="font-mono text-label-mono text-outline mr-3">0{index + 1}</span>
                  {link.label}
                </span>
                <Icon name="arrow_forward" className="text-[20px]" />
              </NavLink>
            ))}
            <Button to="/#contact" size="lg" className="mt-8">
              Contact Me
            </Button>
          </div>
        </nav>
      )}
    </>
  );
};

export default Navbar;
