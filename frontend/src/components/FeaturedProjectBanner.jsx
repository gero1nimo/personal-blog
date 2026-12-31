import { useState, useEffect } from 'react';
import { projectsApi } from '../services/api';
import { FramedTitle } from './ui/SectionTitle';
import { ProjectCard } from './ProjectCard';
import Button from './ui/Button';
import { SkeletonCard, StateMessage } from './ui/States';
import { PROJECT_STATUS_LABEL_EN } from './ui/status';
import { useProfile } from '../context/profile';

const MAX_CARDS = 6;

// Ana sayfadaki "Portfolio" bölümü: öne çıkan projeler önce gelir, en fazla 6 kart.
const FeaturedProjectBanner = () => {
  const profile = useProfile();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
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
        setProjects([...featured, ...others].slice(0, MAX_CARDS));
        setStatus('ready');
      } catch {
        if (!cancelled) setStatus('error');
      }
    };

    loadFeatured();
    return () => {
      cancelled = true;
    };
  }, []);

  // Hiç proje yoksa bölüm gizlenir. Yüklenirken iskelet kartlar yer tutar.
  if (status === 'ready' && projects.length === 0) return null;

  const projectStatuses = [...new Set(projects.map((p) => p.status).filter(Boolean))];
  const visible = filter === 'all' ? projects : projects.filter((p) => p.status === filter);
  const tabs = [
    { key: 'all', label: 'All', count: projects.length },
    ...projectStatuses.map((s) => ({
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

        {status === 'loading' ? (
          <p role="status" className="sr-only">
            Loading projects
          </p>
        ) : null}
        {status === 'error' ? (
          <StateMessage tone="error" icon="cloud_off" title="Projects could not be loaded" text="Please try again later." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {status === 'loading'
              ? [0, 1, 2].map((n) => <SkeletonCard key={n} className="min-h-72" />)
              : visible.map((project) => <ProjectCard key={project.id} project={project} headingLevel="h3" />)}
          </div>
        )}

        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <Button to="/portfolio" variant="outline" iconRight="arrow_forward">
            See all projects
          </Button>
          {profile.githubUrl ? (
            <Button href={profile.githubUrl} target="_blank" rel="noopener noreferrer" variant="ghost" iconRight="open_in_new">
              GitHub
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProjectBanner;
