import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from './ui/Icon';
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

const Navbar = () => {
  const { name } = useProfile();
  const { firstName, lastName } = splitName(name);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // Sayfa değişince mobil menüyü kapat
  const [lastPath, setLastPath] = useState(location.pathname + location.hash);
  if (lastPath !== location.pathname + location.hash) {
    setLastPath(location.pathname + location.hash);
    setIsMenuOpen(false);
  }

  // Menü açıkken Escape ile kapanır ve arka plan kaydırılmaz
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setIsMenuOpen(false);
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isMenuOpen]);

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
          <Link
            to="/#contact"
            className="px-6 py-2.5 rounded-full border border-brand-accent text-brand-accent font-display font-medium text-xs uppercase tracking-wider hover:bg-brand-accent hover:text-black transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)]"
          >
            Contact Me
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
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
            <span className="font-mono text-label-mono-xs text-outline uppercase tracking-widest mb-3">
              // NAVIGATION
            </span>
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
                  <span className="font-mono text-label-mono text-outline mr-3">0{index + 1}</span>
                  {link.label}
                </span>
                <Icon name="arrow_forward" className="text-[20px]" />
              </NavLink>
            ))}
            <Link
              to="/#contact"
              className="mt-8 min-h-12 flex items-center justify-center rounded-full bg-brand-accent text-black font-display font-semibold uppercase tracking-wider shadow-[0_0_20px_rgba(0,240,255,0.3)]"
            >
              Contact Me
            </Link>
          </div>
        </nav>
      )}
    </>
  );
};

export default Navbar;
