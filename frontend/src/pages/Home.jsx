import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import FeaturedProjectBanner from '../components/FeaturedProjectBanner';
import SkillsSection from '../components/SkillsSection';
import LatestPosts from '../components/LatestPosts';
import ContactSection from '../components/ContactSection';
import { FramedTitle, ZigzagDivider } from '../components/ui/SectionTitle';
import Icon from '../components/ui/Icon';
import { useProfile } from '../context/profile';
import { QUICK_STATS, VALUES } from '../data/profile';
import { initials } from '../utils/format';
import { splitName } from '../utils/profile';

const Home = () => {
  const profile = useProfile();

  return (
    <>
      {/* Hero Section */}
      <Hero />

      {/* Kısa tanıtım bandı */}
      <section id="intro" className="relative py-20 md:py-24 bg-brand-surface border-b border-brand-border overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-12 top-1/2 -translate-y-1/2 font-display text-[160px] md:text-[260px] font-black text-white/[0.02] select-none pointer-events-none"
        >
          {initials(profile.name)}
        </div>
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center relative z-10">
          <p className="font-mono text-xs text-brand-accent tracking-[0.3em] uppercase mb-4">{profile.role}</p>
          <h2 className="text-2xl md:text-3xl font-display font-semibold text-white leading-snug mb-6">{profile.tagline}</h2>
          <p className="text-slate-400 text-base leading-relaxed mb-8 max-w-2xl mx-auto">{profile.bio}</p>
          <Link
            to="/about"
            className="inline-flex items-center gap-3 min-h-11 font-mono text-xs uppercase tracking-widest text-brand-accent group"
          >
            <span aria-hidden="true" className="w-px h-4 bg-brand-accent group-hover:h-6 transition-all"></span>
            <span className="group-hover:translate-x-1 transition-transform">Read more about {splitName(profile.name).firstName}</span>
            <span aria-hidden="true" className="w-px h-4 bg-brand-accent group-hover:h-6 transition-all"></span>
          </Link>
        </div>
      </section>

      {/* About Me */}
      <section id="about" aria-labelledby="about-title" className="py-20 md:py-28 border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col items-center mb-12 md:mb-14 gap-6">
            <FramedTitle id="about-title">About Me</FramedTitle>
            <dl className="flex flex-wrap justify-center gap-x-10 gap-y-4">
              {QUICK_STATS.map((stat) => (
                <div key={stat.label} className="text-center flex flex-col-reverse">
                  <dt className="font-mono text-label-mono-xs uppercase tracking-widest text-slate-500">{stat.label}</dt>
                  <dd className="font-display text-3xl font-bold text-white">{stat.value}</dd>
                </div>
              ))}
            </dl>
            <Link
              to="/#skills"
              className="px-6 py-2.5 min-h-11 inline-flex items-center rounded border border-brand-border font-mono text-xs uppercase tracking-wider text-slate-300 hover:border-brand-accent hover:text-brand-accent transition-all"
            >
              Explore capabilities →
            </Link>
            <ZigzagDivider className="mt-4" />
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((value) => (
              <li
                key={value.title}
                className="p-6 md:p-8 rounded-2xl bg-brand-surface border border-brand-border hover:border-brand-accent/60 hover:-translate-y-1.5 transition-all duration-300 group shadow-lg"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-surface-alt border border-brand-border flex items-center justify-center text-brand-accent mb-6 group-hover:scale-110 transition-transform">
                  <Icon name={value.icon} className="text-[24px]" />
                </div>
                <h3 className="font-display font-semibold text-lg text-white mb-2">{value.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{value.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Skills Section */}
      <SkillsSection />

      {/* Portfolio (öne çıkan projeler) */}
      <FeaturedProjectBanner />

      {/* Son yazılar */}
      <LatestPosts />

      {/* Contact Section */}
      <ContactSection />
    </>
  );
};

export default Home;
