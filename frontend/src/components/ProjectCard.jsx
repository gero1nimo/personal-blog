import { Link } from 'react-router-dom';
import Button from './ui/Button';
import { TagChip, StatusChip } from './ui/Chips';
import { PROJECT_STATUS_LABEL_EN, PROJECT_STATUS_TONE } from './ui/status';
import { plainText } from '../utils/content';

// Proje kartı (ana sayfa ve Portfolio). Bütün bilgi ve düğmeler her genişlikte görünür; hover yalnızca süs.
// Projelerde görsel alanı olmadığı için boş görsel bloğu çizilmez.
export const ProjectCard = ({ project, headingLevel = 'h2' }) => {
  const HeadingTag = headingLevel;
  const detailPath = `/projects/${project.slug}`;
  const tags = project.tags ?? [];
  const techStack = project.techStack ?? [];
  const description = plainText(project.description);

  return (
    <article className="h-full p-5 flex flex-col gap-4 bg-brand-surface border border-brand-border hover:border-brand-accent focus-within:border-brand-accent transition-colors duration-200">
      <div>
        {project.status ? (
          <StatusChip tone={PROJECT_STATUS_TONE[project.status]} className="mb-3">
            {PROJECT_STATUS_LABEL_EN[project.status] ?? project.status}
          </StatusChip>
        ) : null}
        <HeadingTag className="font-display text-headline-sm text-primary wrap-anywhere">
          <Link to={detailPath} className="hover:text-brand-accent transition-colors">
            {project.name}
          </Link>
        </HeadingTag>
        {tags.length > 0 ? (
          <p className="mt-1 font-mono text-label-mono-xs text-brand-accent uppercase">{tags.join(' • ')}</p>
        ) : null}
        {description ? <p className="mt-3 text-body-md text-on-surface-variant line-clamp-3">{description}</p> : null}
      </div>

      {techStack.length > 0 ? (
        <ul aria-label="Technologies" className="flex flex-wrap gap-1.5">
          {techStack.map((tech) => (
            <li key={tech} className="flex">
              <TagChip variant="muted" size="xs">
                {tech}
              </TagChip>
            </li>
          ))}
        </ul>
      ) : null}

      {/* Düğmeler kartın altına yaslanır: yan yana kartlarda aynı hizada dururlar */}
      <div className="mt-auto pt-1 flex gap-2">
        <Button to={detailPath} variant="outline" className="flex-1" aria-label={`More about ${project.name}`}>
          More
        </Button>
        {project.link ? (
          <Button
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1"
            iconRight="open_in_new"
            aria-label={`Demo of ${project.name} (opens in a new tab)`}
          >
            Demo
          </Button>
        ) : null}
      </div>
    </article>
  );
};
