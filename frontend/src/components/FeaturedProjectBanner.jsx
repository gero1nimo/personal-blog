import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectsApi } from '../services/api';
import { FramedTitle } from './ui/SectionTitle';
import { ProjectTile } from './ProjectCard';
import { PROJECT_STATUS_LABEL_EN } from './ui/status';
import { useProfile } from '../context/profile';

const MAX_TILES = 6;

// Ana sayfadaki "Portfolio" bölümü: öne çıkan projeler önce gelir, en fazla 6 karo.
const FeaturedProjectBanner = () => {
  const profile = useProfile();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let cancelled = false;

    const loadFeatured = async () => {
      try {
        // Backend'de ?featured filtresi yok; listeyi çekip featured=true projeleri öne alıyoruz.
        const data = await projectsApi.getAll({ size: 100 });
        if (cancelled) return;
        const items = data?.items ?? [];
        const featured = items.filter((p) => p.featured);
        const others = items.filter((p) => !p.featured);
        setProjects([...featured, ...others].slice(0, MAX_TILES));
      } catch {
        if (cancelled) return;
        setProjects([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadFeatured();
    return () => {
      cancelled = true;
    };
  }, []);

  // Yükleniyorken ya da hiç proje yoksa bölümü tamamen gizle.
  if (loading || projects.length === 0) return null;

  const statuses = [...new Set(projects.map((p) => p.status).filter(Boolean))];
  const visible = filter === 'all' ? projects : projects.filter((p) => p.status === filter);
  const tabs = [
    { key: 'all', label: 'All', count: projects.length },
    ...statuses.map((s) => ({
      key: s,
      label: PROJECT_STATUS_LABEL_EN[s] ?? s,
      count: projects.filter((p) => p.status === s).length,
    })),
  ];

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-title"
      className="py-20 md:py-28 border-b border-brand-border relative"
    >
      <div aria-hidden="true" className="absolute top-0 inset-x-0 h-80 bg-brand-surface-alt/60 border-b border-brand-border -z-10"></div>

      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center mb-10 gap-6">
          <FramedTitle id="portfolio-title">Portfolio</FramedTitle>
          {tabs.length > 2 ? (
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-sm tracking-wider" role="group" aria-label="Filter projects">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={filter === tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`relative min-h-11 pb-2 uppercase transition-colors after:content-[''] after:absolute after:bottom-1 after:left-0 after:h-0.5 after:bg-brand-accent after:transition-all ${
                    filter === tab.key
                      ? 'text-brand-accent font-semibold after:w-full'
                      : 'text-slate-400 hover:text-white after:w-0'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mt-8">
          {visible.map((project) => (
            <ProjectTile key={project.id} project={project} />
          ))}
        </div>

        <div className="mt-14 text-center font-mono text-sm text-slate-400 tracking-wider">
          //{' '}
          <Link to="/portfolio" className="text-brand-accent hover:underline underline-offset-4">
            See all projects
          </Link>
          {profile.githubUrl ? (
            <>
              {' '}
              or check{' '}
              <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-brand-accent">
                GitHub
              </a>{' '}
              for more.
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProjectBanner;
