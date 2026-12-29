import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { profileApi } from '../services/api';
import { PROFILE } from '../data/profile';
import SocialLinks from './SocialLinks';
import Icon from './ui/Icon';

const Hero = () => {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    // Fetch profile data from backend (şimdilik null döner; varsayılanlar PROFILE'dan gelir)
    const fetchProfile = async () => {
      try {
        const data = await profileApi.get();
        setProfile(data);
      } catch (error) {
        console.error('Failed to fetch profile:', error);
      }
    };
    fetchProfile();
  }, []);

  const name = profile?.name || PROFILE.name;
  const [firstName, ...rest] = name.split(' ');
  const lastName = rest.join(' ');
  // Profil ucu "available_for_hire" döndürmüyorsa, sitenin genel mesajı geçerli: fırsatlara açık
  const available = profile?.available_for_hire ?? true;
  const photo = profile?.profile_image || PROFILE.photo;

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative min-h-[calc(100svh-4rem)] md:min-h-[calc(100vh-5rem)] flex items-center border-b border-brand-border overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 w-full py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center relative z-10">
        {/* Sol: kimlik */}
        <div className="lg:col-span-7 lg:pr-6 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-brand-surface border border-brand-border font-mono text-label-mono text-brand-accent mb-6">
            <span className="relative flex w-2 h-2">
              <span className={`absolute inset-0 rounded-full ${available ? 'bg-brand-accent animate-ping' : 'bg-slate-500'}`}></span>
              <span className={`relative w-2 h-2 rounded-full ${available ? 'bg-brand-accent' : 'bg-slate-500'}`}></span>
            </span>
            <span className="uppercase">{available ? PROFILE.availability : 'Currently unavailable'}</span>
          </div>

          <p className="text-slate-400 font-mono text-sm tracking-widest uppercase mb-2">Hi, I am</p>
          <h1
            id="hero-title"
            className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight text-white mb-4 leading-none"
          >
            {firstName}{' '}
            {lastName ? (
              <span className="text-brand-accent underline decoration-brand-accent/40 decoration-wavy underline-offset-8">
                {lastName}
              </span>
            ) : null}
          </h1>
          <p className="text-lg md:text-xl text-slate-300 font-medium mb-3">{PROFILE.tagline}</p>
          <p className="text-slate-400 max-w-xl text-base leading-relaxed mb-8">{PROFILE.bio}</p>

          <SocialLinks variant="tile" profile={profile} />
        </div>

        {/* Sağ: çapraz kesimli panel ve portre kartı */}
        <div className="lg:col-span-5 relative h-[440px] sm:h-[520px] flex items-center justify-center">
          <div aria-hidden="true" className="absolute w-72 h-72 rounded-full bg-brand-accent/15 blur-3xl"></div>
          <div aria-hidden="true" className="absolute inset-0 bg-brand-surface-alt clip-diagonal border border-brand-border"></div>

          <div className="relative w-72 sm:w-80 h-96 border border-brand-border bg-brand-surface rounded-2xl overflow-hidden shadow-2xl flex flex-col items-center justify-end group">
            <div aria-hidden="true" className="absolute -top-12 -right-12 w-48 h-48 bg-brand-accent/10 rounded-full blur-xl"></div>
            <div className="absolute z-10 top-4 left-4 font-mono text-[10px] text-brand-accent tracking-widest uppercase">
              ID // PORTFOLIO — {new Date().getFullYear()}
            </div>

            {photo ? (
              <img
                src={photo}
                alt={name}
                className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
              />
            ) : (
              <svg
                aria-hidden="true"
                className="w-64 h-80 text-slate-700/60 transition-transform group-hover:scale-105 duration-300"
                viewBox="0 0 200 240"
                fill="currentColor"
              >
                <path d="M100,30 C75,30 55,50 55,75 C55,100 75,120 100,120 C125,120 145,100 145,75 C145,50 125,30 100,30 Z M40,190 C40,150 70,140 100,140 C130,140 160,150 160,190 L160,240 L40,240 Z" />
              </svg>
            )}

            <div className="absolute bottom-4 left-4 right-4 bg-brand-black/90 backdrop-blur-sm border border-brand-border p-3 rounded-xl flex items-center justify-between">
              <div>
                <p className="font-mono text-label-mono text-brand-accent">STATUS</p>
                <p className="text-xs text-slate-300 font-medium">{PROFILE.role}</p>
              </div>
              <span
                aria-label={available ? 'Available' : 'Not available'}
                className={`w-2.5 h-2.5 rounded-full ${available ? 'bg-emerald-400' : 'bg-slate-500'}`}
              ></span>
            </div>
          </div>
        </div>
      </div>

      <Link
        to="/#intro"
        className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center text-slate-500 hover:text-brand-accent transition-colors font-mono text-label-mono"
      >
        <span className="tracking-widest uppercase mb-1">Scroll</span>
        <Icon name="arrow_downward" className="text-[16px] animate-bounce" />
      </Link>
    </section>
  );
};

export default Hero;
