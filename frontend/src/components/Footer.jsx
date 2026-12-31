import Icon from './ui/Icon';
import SocialLinks from './SocialLinks';
import { useProfile } from '../context/profile';

const Footer = () => {
  const profile = useProfile();
  // behavior verilmez: yumuşak kaydırmaya (ve hareket azaltma tercihine) index.css karar verir
  const scrollToTop = () => window.scrollTo({ top: 0 });

  return (
    <footer className="bg-brand-surface-alt/80 border-t border-brand-border py-10 md:py-14">
      <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <button
          type="button"
          onClick={scrollToTop}
          className="flex items-center gap-2 min-h-11 font-mono text-label-mono uppercase tracking-widest text-slate-400 hover:text-brand-accent transition-colors group"
        >
          <Icon name="keyboard_arrow_up" className="text-[20px] text-brand-accent group-hover:-translate-y-1 transition-transform" />
          <span>Back to top</span>
        </button>

        <SocialLinks variant="plain" />

        <p className="font-mono text-label-mono text-brand-text-muted text-center">
          © {new Date().getFullYear()} {profile.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
