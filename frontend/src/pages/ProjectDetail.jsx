import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { projectsApi } from "../services/api";
import ArticleContent from "../components/ArticleContent";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import { TagChip, StatusChip } from "../components/ui/Chips";
import { PanelLabel } from "../components/ui/SectionTitle";
import { LoadingState, StateMessage } from "../components/ui/States";
import { PROJECT_STATUS_LABEL_EN, PROJECT_STATUS_TONE } from "../components/ui/status";
import usePageMeta from "../hooks/usePageMeta";
import { plainText } from "../utils/content";
import { formatDate } from "../utils/format";

// Önceki / sonraki proje kartı
const NeighborLink = ({ project, direction }) => {
  const isNext = direction === "next";
  return (
    <Link
      to={`/projects/${project.slug}`}
      className={`border border-brand-border bg-brand-surface p-5 hover:border-brand-accent hover:bg-brand-surface-alt transition-all duration-150 group block ${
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
  const [error, setError] = useState(""); // "" | "not-found" | "failed"
  const [reloadKey, setReloadKey] = useState(0);
  const [allProjects, setAllProjects] = useState([]);

  const notFound = error === "not-found";
  usePageMeta({
    title: notFound ? "Project not found" : project?.name,
    description: plainText(project?.description ?? ""),
    noIndex: notFound,
  });

  useEffect(() => {
    let cancelled = false; // hızlı geçişte eski projenin geç gelen cevabı yenisini ezmesin

    const fetchProject = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await projectsApi.getBySlug(slug); // GET /projects/slug/{slug}
        if (cancelled) return;
        setProject(data);
      } catch (err) {
        if (cancelled) return;
        setProject(null);
        setError(err.response?.status === 404 ? "not-found" : "failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProject();
    return () => {
      cancelled = true;
    };
  }, [slug, reloadKey]);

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
          title={notFound ? "Project not found" : "This project could not be loaded"}
          text={
            notFound
              ? "The project you're looking for doesn't exist or may have been removed."
              : "Something went wrong while loading it. Check your connection and try again."
          }
          action={
            <div className="flex flex-wrap justify-center gap-3">
              {notFound ? null : (
                <Button onClick={() => setReloadKey((k) => k + 1)} icon="refresh">
                  Retry
                </Button>
              )}
              <Button to="/portfolio" variant={notFound ? "primary" : "outline"} icon="arrow_back">
                Back to Portfolio
              </Button>
            </div>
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
      <div className="border-b border-brand-border pb-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-label-mono tracking-wider min-w-0">
          <Link to="/portfolio" className="text-on-surface-variant hover:text-brand-accent transition-colors shrink-0 min-h-11 flex items-center">
            PORTFOLIO
          </Link>
          <Icon name="chevron_right" className="text-brand-accent text-[16px] shrink-0" />
          <span aria-current="page" className="text-brand-accent bg-brand-surface px-2 py-0.5 border border-outline-variant uppercase truncate">
            {displayTitle}
          </span>
        </nav>
      </div>

      {/* Başlık */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          {status ? (
            <StatusChip tone={PROJECT_STATUS_TONE[status]} size="sm">
              {statusLabel}
            </StatusChip>
          ) : null}
          {featured ? (
            <TagChip variant="muted" size="xs">
              Featured project
            </TagChip>
          ) : null}
        </div>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface wrap-break-word">{displayTitle}</h1>

        {displayTech.length > 0 ? (
          <ul aria-label="Technologies" className="flex flex-wrap gap-2">
            {displayTech.map((tech, idx) => (
              <li key={`${tech}-${idx}`}>
                <TagChip variant="accent">{tech}</TagChip>
              </li>
            ))}
          </ul>
        ) : null}

        {link || githubLink ? (
          <div className="flex flex-wrap gap-3 pt-2">
            {link ? (
              <Button href={link} target="_blank" rel="noreferrer" iconRight="open_in_new">
                Live demo
              </Button>
            ) : null}
            {githubLink ? (
              <Button href={githubLink} target="_blank" rel="noreferrer" variant="outline" icon="code">
                GitHub repo
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-8 min-w-0 border border-brand-border bg-brand-surface p-5 md:p-6 space-y-4">
          <PanelLabel>Overview</PanelLabel>
          <ArticleContent
            text={description ?? ""}
            fallback={<p className="text-body-md text-on-surface-variant">No description provided.</p>}
          />
        </section>

        <aside className="lg:col-span-4 lg:sticky lg:top-24 border border-brand-border bg-brand-surface p-5 md:p-6 space-y-4">
          <PanelLabel>Details</PanelLabel>
          <dl className="space-y-4">
            {createdAt ? (
              <div>
                <dt className="font-mono text-label-mono text-on-surface-variant uppercase">Added</dt>
                <dd className="text-body-md text-on-surface">{formatDate(createdAt)}</dd>
              </div>
            ) : null}
            {updatedAt && formatDate(updatedAt) !== formatDate(createdAt) ? (
              <div>
                <dt className="font-mono text-label-mono text-on-surface-variant uppercase">Updated</dt>
                <dd className="text-body-md text-on-surface">{formatDate(updatedAt)}</dd>
              </div>
            ) : null}
            {(tags ?? []).length > 0 ? (
              <div>
                <dt className="font-mono text-label-mono text-on-surface-variant uppercase mb-2">Tags</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <TagChip key={tag} variant="muted" size="xs">
                      {tag}
                    </TagChip>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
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
