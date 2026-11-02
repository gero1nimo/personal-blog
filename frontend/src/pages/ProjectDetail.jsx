import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { projectsApi } from "../services/api";
import ArticleContent from "../components/ArticleContent";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import { TagChip, StatusChip } from "../components/ui/Chips";
import { CornerBrackets, ImagePlaceholder } from "../components/ui/Decor";
import { PanelLabel } from "../components/ui/SectionTitle";
import { LoadingState, StateMessage } from "../components/ui/States";
import { PROJECT_STATUS_LABEL_EN, PROJECT_STATUS_TONE } from "../components/ui/status";
import { formatDate } from "../utils/format";

// Önceki / sonraki proje kartı
const NeighborLink = ({ project, direction }) => {
  const isNext = direction === "next";
  return (
    <Link
      to={`/projects/${project.slug}`}
      className={`border border-brand-border bg-brand-surface p-5 hover:border-brand-accent hover:bg-surface-container-low transition-all duration-150 group block ${
        isNext ? "md:text-right" : ""
      }`}
    >
      <div className={`font-mono text-label-mono-xs text-outline flex items-center gap-1 mb-1 ${isNext ? "md:justify-end" : ""}`}>
        {!isNext ? <Icon name="arrow_back" className="text-[14px] text-brand-accent" /> : null}
        <span>{isNext ? "NEXT PROJECT" : "PREVIOUS PROJECT"}</span>
        {isNext ? <Icon name="arrow_forward" className="text-[14px] text-brand-accent" /> : null}
      </div>
      <div className="font-display text-headline-sm text-on-surface group-hover:text-brand-accent transition-colors">
        {project.name}
      </div>
      {(project.techStack ?? []).length > 0 ? (
        <div className="font-mono text-label-mono text-secondary mt-1 truncate">{project.techStack.slice(0, 3).join(" / ")}</div>
      ) : null}
    </Link>
  );
};

export default function ProjectDetail() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [allProjects, setAllProjects] = useState([]);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await projectsApi.getBySlug(slug); // GET /projects/slug/{slug}
        setProject(data ?? null);
      } catch (err) {
        setProject(null);
        setError(
          err.response?.status === 404 ? "Project not found." : "Project could not be loaded."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [slug]);

  // Önceki/sonraki proje bağlantıları için liste (başarısız olursa bölüm gizlenir)
  useEffect(() => {
    let cancelled = false;
    projectsApi
      .getAll({ size: 100 })
      .then((data) => {
        if (!cancelled) setAllProjects(data?.items ?? []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <LoadingState label="Loading project" className="min-h-[60vh]" />;
  }

  if (error || !project) {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-20">
        <StateMessage
          tone="error"
          icon="error"
          title={error || "Project not found."}
          text="The project you're looking for doesn't exist or may have been removed."
          action={
            <Button to="/portfolio" icon="arrow_back">
              Back to Portfolio
            </Button>
          }
        />
      </div>
    );
  }

  // Backend alanları camelCase gelir (ProjectRead). Projelerde görsel ve uzun açıklama alanı yok.
  const { name, description, status, techStack, tags, link, githubLink, createdAt, updatedAt, featured } = project;
  const displayTitle = name || "Untitled Project";
  const displayTech = techStack || [];
  const statusLabel = PROJECT_STATUS_LABEL_EN[status] ?? status;

  const index = allProjects.findIndex((p) => p.slug === project.slug);
  const prev = index > 0 ? allProjects[index - 1] : null;
  const next = index >= 0 && index < allProjects.length - 1 ? allProjects[index + 1] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 w-full py-8 space-y-10">
      {/* İz (breadcrumb) */}
      <div className="flex items-center justify-between gap-4 border-b border-brand-border pb-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-label-mono tracking-wider min-w-0">
          <Link to="/portfolio" className="text-on-surface-variant hover:text-brand-accent transition-colors shrink-0 min-h-11 flex items-center">
            PORTFOLIO
          </Link>
          <Icon name="chevron_right" className="text-brand-accent text-[16px] shrink-0" />
          <span aria-current="page" className="text-brand-accent bg-surface-container-low px-2 py-0.5 border border-outline-variant uppercase truncate">
            {displayTitle}
          </span>
        </nav>
        {createdAt ? (
          <span className="hidden sm:inline font-mono text-label-mono-xs text-outline shrink-0">
            CREATED: {formatDate(createdAt).toUpperCase()}
          </span>
        ) : null}
      </div>

      {/* Başlık */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          {status ? (
            <StatusChip tone={PROJECT_STATUS_TONE[status]} size="sm">
              [{statusLabel}]
            </StatusChip>
          ) : null}
          {featured ? (
            <TagChip variant="muted" size="xs">
              Featured project
            </TagChip>
          ) : null}
        </div>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">{displayTitle}</h1>
      </div>

      {/* Kapak bandı: projelerde görsel alanı olmadığından nötr şema bloğu */}
      <div className="relative border border-brand-border bg-surface-container-lowest p-2 overflow-hidden">
        <CornerBrackets />
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-brand-surface border-b border-brand-border mb-2 font-mono text-label-mono-xs text-outline">
          <span className="flex items-center gap-2 truncate">
            <Icon name="memory" className="text-[14px] text-brand-accent" />
            FIG 1.0 // {displayTitle.toUpperCase()}
          </span>
          {displayTech.length > 0 ? (
            <span className="text-brand-accent shrink-0">STACK: {displayTech.length} TECH</span>
          ) : null}
        </div>
        <div className="relative h-56 md:h-[380px] w-full overflow-hidden">
          <ImagePlaceholder icon="deployed_code" label={displayTech.slice(0, 4).join(" • ")} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sol sütun */}
        <div className="lg:col-span-8 space-y-8">
          <section className="border border-brand-border bg-brand-surface p-5 md:p-6 space-y-4">
            <PanelLabel meta="// SCOPE">01 // Overview</PanelLabel>
            <ArticleContent
              text={description ?? ""}
              fallback={<p className="text-body-md text-on-surface-variant">No description provided.</p>}
            />
          </section>

          {displayTech.length > 0 ? (
            <section className="border border-brand-border bg-brand-surface p-5 md:p-6 space-y-6">
              <PanelLabel meta="// BUILT_WITH">02 // Tech Stack</PanelLabel>
              <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {displayTech.map((tech, idx) => (
                  <li
                    key={`${tech}-${idx}`}
                    className="p-4 bg-surface-container-lowest border border-brand-border hover:border-brand-accent transition-colors duration-150 flex items-center justify-between gap-2"
                  >
                    <span className="font-mono text-label-mono text-brand-accent font-bold">[{String(idx + 1).padStart(2, "0")}]</span>
                    <span className="font-display text-headline-sm text-on-surface truncate">{tech}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        {/* Sağ sütun: özellik kartı */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          <div className="border border-brand-border bg-brand-surface p-5 md:p-6 space-y-6 relative shadow-[0_0_12px_rgba(0,240,255,0.15)]">
            <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-transparent via-brand-accent to-transparent"></div>
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <span className="font-mono text-title-tech text-brand-accent">// SPEC_SHEET</span>
            </div>

            <dl className="space-y-4 font-mono text-label-mono">
              {status ? (
                <div>
                  <dt className="text-outline text-label-mono-xs">// STATUS</dt>
                  <dd className="text-on-surface font-semibold text-body-md font-sans">{statusLabel}</dd>
                </div>
              ) : null}
              {createdAt ? (
                <div className="border-t border-brand-border pt-3">
                  <dt className="text-outline text-label-mono-xs">// TIMELINE</dt>
                  <dd className="text-on-surface font-semibold text-body-md font-sans">
                    {formatDate(createdAt)}
                    {updatedAt && formatDate(updatedAt) !== formatDate(createdAt) ? ` — updated ${formatDate(updatedAt)}` : ""}
                  </dd>
                </div>
              ) : null}
              {displayTech.length > 0 ? (
                <div className="border-t border-brand-border pt-3">
                  <dt className="text-outline text-label-mono-xs mb-2">// TECH STACK</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {displayTech.map((tech, idx) => (
                      <TagChip key={`${tech}-${idx}`} variant="accent" size="xs">
                        {tech}
                      </TagChip>
                    ))}
                  </dd>
                </div>
              ) : null}
              {(tags ?? []).length > 0 ? (
                <div className="border-t border-brand-border pt-3">
                  <dt className="text-outline text-label-mono-xs mb-2">// TAGS</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <TagChip key={tag} variant="muted" size="xs" bracket>
                        {tag}
                      </TagChip>
                    ))}
                  </dd>
                </div>
              ) : null}
            </dl>

            {link || githubLink ? (
              <div className="space-y-3 pt-2">
                {link ? (
                  <Button href={link} target="_blank" rel="noreferrer" className="w-full" iconRight="open_in_new">
                    Live Demo
                  </Button>
                ) : null}
                {githubLink ? (
                  <Button href={githubLink} target="_blank" rel="noreferrer" variant="outline" className="w-full" icon="code">
                    View GitHub Repo
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      {prev || next ? (
        <nav aria-label="More projects" className="pt-8 border-t border-brand-border grid grid-cols-1 md:grid-cols-2 gap-4">
          {prev ? <NeighborLink project={prev} direction="prev" /> : <span className="hidden md:block"></span>}
          {next ? <NeighborLink project={next} direction="next" /> : null}
        </nav>
      ) : null}
    </div>
  );
}
