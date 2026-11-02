import { Link } from 'react-router-dom';
import Icon from './ui/Icon';
import { TagChip, StatusChip } from './ui/Chips';
import { ImagePlaceholder } from './ui/Decor';
import { PROJECT_STATUS_LABEL_EN, PROJECT_STATUS_TONE } from './ui/status';
import { hexIndex } from '../utils/format';
import { plainText } from '../utils/content';

// Kartın üstündeki kategori satırı: önce etiketler, yoksa ilk iki teknoloji
const categoryLine = (project) =>
  ((project.tags ?? []).length ? project.tags : (project.techStack ?? []).slice(0, 2)).join(' • ');

// Portfolio sayfası kartı (portfolio_desktop tasarımı)
export const ProjectCard = ({ project, index }) => {
  const statusLabel = PROJECT_STATUS_LABEL_EN[project.status] ?? project.status;
  const detailPath = `/projects/${project.slug}`;

  return (
    <article className="group bg-surface-container-low border border-outline-variant hover:border-brand-accent focus-within:border-brand-accent flex flex-col transition-all duration-200 relative overflow-hidden">
      <div className="border-b border-outline-variant px-4 py-2 flex items-center justify-between gap-2 bg-surface-container-lowest/80 font-mono text-label-mono-xs">
        <span className="text-on-surface-variant tracking-wider">PROJECT_ID // {hexIndex(index + 1)}</span>
        {project.status ? (
          <StatusChip tone={PROJECT_STATUS_TONE[project.status]}>{statusLabel}</StatusChip>
        ) : null}
      </div>

      <div className="relative h-48 w-full overflow-hidden bg-surface-container border-b border-outline-variant">
        {/* Projelerde görsel alanı yok: nötr şema bloğu */}
        <ImagePlaceholder icon="deployed_code" label={project.name} className="transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-surface-container-lowest/90 backdrop-blur-xs opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 hidden md:flex items-center justify-center gap-3 p-4">
          {project.link ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-accent text-brand-black font-mono text-label-mono uppercase px-4 py-2 font-bold tracking-wider hover:brightness-110 transition-all"
            >
              Demo
            </a>
          ) : null}
          <Link
            to={detailPath}
            className="bg-surface-container border border-outline-variant text-primary font-mono text-label-mono uppercase px-4 py-2 hover:border-brand-accent hover:text-brand-accent transition-all"
          >
            More
          </Link>
        </div>
      </div>

      <div className="p-5 grow flex flex-col justify-between gap-4">
        <div>
          {categoryLine(project) ? (
            <p className="font-mono text-label-mono-xs text-brand-accent uppercase tracking-wider mb-1">
              {categoryLine(project)}
            </p>
          ) : null}
          <h2 className="font-display text-headline-sm text-primary mb-2">
            <Link to={detailPath} className="hover:text-brand-accent transition-colors">
              {project.name}
            </Link>
          </h2>
          <p className="text-body-md text-on-surface-variant line-clamp-2">{plainText(project.description)}</p>
        </div>

        {(project.techStack ?? []).length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-outline-variant/40">
            {project.techStack.map((tech) => (
              <TagChip key={tech} variant="muted" size="xs">
                {tech}
              </TagChip>
            ))}
          </div>
        ) : null}

        {/* Dokunmatik ekranlarda hover katmanı yok: bağlantılar burada */}
        <div className="flex gap-2 md:hidden">
          <Link
            to={detailPath}
            className="flex-1 min-h-11 flex items-center justify-center gap-1 border border-outline-variant text-primary font-mono text-label-mono uppercase"
          >
            Details <Icon name="arrow_forward" className="text-[16px]" />
          </Link>
          {project.link ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-11 flex items-center justify-center bg-brand-accent text-brand-black font-mono text-label-mono font-bold uppercase"
            >
              Demo
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
};

// Ana sayfa karo kartı (variant_a tasarımı): gradyan zemin, hover'da açıklama
export const ProjectTile = ({ project }) => {
  const detailPath = `/projects/${project.slug}`;
  return (
    <article className="relative h-72 rounded-2xl overflow-hidden border border-brand-border bg-brand-surface group">
      <div className="absolute inset-0 bg-linear-to-br from-cyan-950/40 via-brand-surface to-brand-black p-6 flex flex-col justify-end">
        <div aria-hidden="true" className="absolute inset-0 engineering-grid opacity-40"></div>
        {categoryLine(project) ? (
          <span className="relative font-mono text-label-mono text-brand-accent uppercase mb-1">{categoryLine(project)}</span>
        ) : null}
        <h3 className="relative font-display font-semibold text-lg text-white">
          {/* Kartın tamamını kaplayan bağlantı (mobilde tek dokunuşla detaya gider) */}
          <Link to={detailPath} className="after:absolute after:inset-0 after:content-['']">
            {project.name}
          </Link>
        </h3>
      </div>
      <div className="absolute inset-0 bg-brand-black/95 p-6 hidden md:flex flex-col justify-center items-center text-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto">
        <h4 className="font-display font-bold text-lg text-white mb-2">{project.name}</h4>
        <p className="text-xs text-slate-300 mb-6 max-w-xs line-clamp-3">{plainText(project.description)}</p>
        <div className="flex items-center gap-3">
          {project.link ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full bg-brand-accent text-black font-mono text-xs font-semibold hover:bg-brand-accent-hover transition-colors"
            >
              Demo
            </a>
          ) : null}
          <Link
            to={detailPath}
            className="px-4 py-2 rounded-full border border-brand-border text-slate-200 font-mono text-xs hover:border-brand-accent transition-colors"
          >
            More
          </Link>
        </div>
      </div>
    </article>
  );
};
