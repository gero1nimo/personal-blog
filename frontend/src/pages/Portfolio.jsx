import { useState, useEffect } from 'react';
import { projectsApi } from '../services/api';
import { ProjectCard } from '../components/ProjectCard';
import Pagination from '../components/ui/Pagination';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import { LoadingState, StateMessage } from '../components/ui/States';
import { searchInput } from '../components/ui/fieldStyles';
import { PROJECT_STATUS_LABEL_EN, PROJECT_STATUS_TONE, STATUS_TONES } from '../components/ui/status';
import { useProfile } from '../context/profile';

const PAGE_SIZE = 9; // 3 sütunlu ızgarada 3 satır

// Backend status değerleri: planned | in-progress | completed | archived
const statusLabel = (status) => (status === 'all' ? 'All' : PROJECT_STATUS_LABEL_EN[status] ?? status);

const Portfolio = () => {
  const { githubUrl } = useProfile();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadProjects = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await projectsApi.getAll({ size: 100 });
        if (cancelled) return;
        setProjects(data?.items ?? []);
      } catch {
        if (cancelled) return;
        setProjects([]);
        setError('Failed to load projects. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProjects();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const statuses = ['all', ...new Set(projects.map((p) => p.status).filter(Boolean))];

  const filteredProjects = projects.filter((project) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      project.name.toLowerCase().includes(q) ||
      (project.description ?? '').toLowerCase().includes(q) ||
      (project.techStack ?? []).some((tech) => tech.toLowerCase().includes(q));
    const matchesFilter = filter === 'all' || project.status === filter;
    return matchesSearch && matchesFilter;
  });

  // İstemci tarafı sayfalama (liste tek seferde çekiliyor)
  const pages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const pageItems = filteredProjects.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const changeFilter = (status) => {
    setFilter(status);
    setPage(1);
  };

  const changePage = (p) => {
    setPage(p);
    document.getElementById('project-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilter('all');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 w-full py-10">
      {/* Sayfa başlığı */}
      <section className="mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-outline-variant/60">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 border-2 border-brand-accent px-3 py-1 bg-surface-container-low shadow-[0_0_12px_rgba(0,240,255,0.15)]">
              <span aria-hidden="true" className="w-2 h-2 bg-brand-accent"></span>
              <span className="font-mono text-title-tech text-brand-accent">PORTFOLIO</span>
              <span className="text-outline font-mono text-label-mono-xs">// MY WORK</span>
            </div>
            <div aria-hidden="true" className="flex items-center gap-1.5 text-brand-accent select-none opacity-80">
              <span className="font-mono text-label-mono tracking-tighter">⟁ ⟁ ⟁ ⟁ ⟁ ⟁</span>
              <div className="h-px bg-outline-variant grow ml-2 w-24"></div>
            </div>
            <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary max-w-3xl">
              A collection of my work showcasing backend development, DevOps automation, and scalable system architecture.
            </h1>
          </div>

          {/* Gerçek verilerden özet modülü */}
          <dl className="hidden lg:flex flex-col gap-1.5 font-mono text-label-mono-xs border border-outline-variant bg-surface-container-low p-3 w-64 shrink-0">
            <div className="flex items-center justify-between w-full text-on-surface-variant">
              <dt>TOTAL_PROJECTS:</dt>
              <dd className="text-brand-accent font-bold">{loading ? '…' : projects.length}</dd>
            </div>
            <div className="flex items-center justify-between w-full text-on-surface-variant">
              <dt>COMPLETED:</dt>
              <dd className="text-on-surface">{loading ? '…' : projects.filter((p) => p.status === 'completed').length}</dd>
            </div>
            <div className="flex items-center justify-between w-full text-on-surface-variant">
              <dt>IN_PROGRESS:</dt>
              <dd className="text-on-surface">{loading ? '…' : projects.filter((p) => p.status === 'in-progress').length}</dd>
            </div>
          </dl>
        </div>

        {/* Filtreler ve arama */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mt-6">
          <div role="group" aria-label="Filter by status" className="flex items-center gap-1 overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
            {statuses.map((status) => {
              const active = filter === status;
              const count = status === 'all' ? projects.length : projects.filter((p) => p.status === status).length;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={active}
                  onClick={() => changeFilter(status)}
                  className={`shrink-0 min-h-11 px-4 py-2 border-b-2 font-mono text-label-mono uppercase tracking-wider flex items-center gap-2 transition-colors ${
                    active
                      ? 'bg-surface-container-low border-brand-accent text-brand-accent shadow-[0_0_8px_rgba(0,240,255,0.2)]'
                      : 'bg-transparent border-transparent text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
                  }`}
                >
                  {active ? <span aria-hidden="true" className="w-1.5 h-1.5 bg-brand-accent"></span> : null}
                  {statusLabel(status)} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <label htmlFor="project-search" className="sr-only">
              Search projects
            </label>
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]" />
            <input
              id="project-search"
              type="search"
              placeholder="Search projects, technologies..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className={searchInput}
            />
          </div>
        </div>

        <div aria-hidden="true" className="hidden sm:flex flex-wrap items-center gap-4 mt-4 font-mono text-label-mono-xs text-on-surface-variant">
          {['completed', 'in-progress', 'planned', 'archived'].map((s) => (
            <span key={s} className="flex items-center gap-1.5 uppercase">
              <span className={`w-2 h-2 ${STATUS_TONES[PROJECT_STATUS_TONE[s]].dot}`}></span> {statusLabel(s)}
            </span>
          ))}
        </div>
      </section>

      {/* Proje ızgarası */}
      <section id="project-grid" aria-label="Projects" className="scroll-mt-24">
        {loading ? (
          <LoadingState label="Loading projects" />
        ) : error ? (
          <StateMessage
            tone="error"
            icon="error"
            title={error}
            action={
              <Button onClick={() => setReloadKey((k) => k + 1)} icon="refresh">
                Try again
              </Button>
            }
          />
        ) : filteredProjects.length > 0 ? (
          <>
            <p className="font-mono text-label-mono text-on-surface-variant mb-6 tracking-wider" aria-live="polite">
              SHOWING {pageItems.length} OF {filteredProjects.length} PROJECTS
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pageItems.map((project, idx) => (
                <ProjectCard key={project.id} project={project} index={(currentPage - 1) * PAGE_SIZE + idx} />
              ))}
            </div>
          </>
        ) : (
          <StateMessage
            icon="search_off"
            title="No projects found"
            text="Try adjusting your search or filter criteria."
            action={
              <Button variant="outline" onClick={clearFilters} icon="filter_alt_off">
                Clear filters
              </Button>
            }
          />
        )}
      </section>

      {/* Sayfalama ve kapanış notu */}
      <div className="mt-14 pt-8 border-t border-outline-variant flex flex-col items-center justify-center gap-6">
        {!loading && !error ? <Pagination page={currentPage} pages={pages} onChange={changePage} /> : null}
        {githubUrl ? (
        <div className="flex flex-wrap items-center justify-center gap-2 text-on-surface-variant font-mono text-label-mono tracking-wider text-center">
          <span>// And many more builds on GitHub</span>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-accent hover:underline inline-flex items-center gap-1 font-bold min-h-11"
          >
            [VIEW_ALL_REPOS]
            <Icon name="open_in_new" className="text-[14px]" />
          </a>
        </div>
        ) : null}
      </div>

      {/* CTA */}
      <section className="mt-16 border-2 border-brand-accent bg-surface-container-lowest p-6 md:p-12 shadow-[0_0_24px_rgba(0,240,255,0.2)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary uppercase">Let&apos;s build something amazing</h2>
          <p className="text-body-md text-on-surface-variant">
            Have a project in mind? I&apos;m always excited to collaborate on innovative ideas and bring them to life with clean,
            scalable code.
          </p>
        </div>
        <Button to="/#contact" size="lg" iconRight="arrow_forward">
          Start a conversation
        </Button>
      </section>
    </div>
  );
};

export default Portfolio;
