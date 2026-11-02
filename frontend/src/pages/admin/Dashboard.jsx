import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  adminBlogApi,
  adminProjectsApi,
  adminContactApi,
  getErrorMessage,
} from "../../services/api";
import Icon from "../../components/ui/Icon";
import { StatusChip } from "../../components/ui/Chips";
import { Alert } from "../../components/ui/States";
import { PROJECT_STATUS_LABEL_TR, PROJECT_STATUS_TONE } from "../../components/ui/status";
import { formatDateTr, formatDateTimeTr } from "../../utils/format";

const StatCard = ({ label, tag, icon, value, to, accent = false, footer }) => (
  <Link
    to={to}
    className="block border border-outline-variant bg-surface-container-low p-5 relative hover:border-brand-accent transition-colors duration-200"
  >
    <span aria-hidden="true" className={`absolute top-0 right-0 w-2 h-2 ${accent ? "bg-brand-accent" : "bg-outline"}`}></span>
    <div className="flex justify-between items-start mb-4">
      <span className="font-mono text-label-mono text-outline uppercase tracking-wider">// [{tag}]</span>
      <span className="p-2 bg-surface-container-lowest border border-outline-variant text-brand-accent flex">
        <Icon name={icon} className="text-[20px]" />
      </span>
    </div>
    <p className="font-mono text-label-mono text-on-surface-variant">{label}</p>
    <p className={`font-display text-display-lg leading-none mt-1 ${accent ? "text-brand-accent" : "text-on-surface"}`}>{value}</p>
    {footer ? (
      <div className="mt-4 pt-3 border-t border-surface-container flex items-center gap-2 font-mono text-label-mono-xs text-on-surface-variant">
        <span aria-hidden="true" className="w-1.5 h-1.5 bg-brand-accent"></span>
        <span>{footer}</span>
      </div>
    ) : null}
  </Link>
);

const FILTERS = [
  { key: "all", label: "TÜMÜ" },
  { key: "blog", label: "YAZILAR" },
  { key: "project", label: "PROJELER" },
];

const Dashboard = () => {
  const { user } = useOutletContext() ?? {};
  const [stats, setStats] = useState({ posts: 0, projects: 0, unread: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedAt, setLoadedAt] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const [blogs, projects, unread] = await Promise.all([
          adminBlogApi.getAll({ size: 5 }),
          adminProjectsApi.getAll({ size: 5 }),
          adminContactApi.getAll({ size: 1, isRead: false }),
        ]);
        if (cancelled) return;
        setStats({
          posts: blogs?.total ?? 0,
          projects: projects?.total ?? 0,
          unread: unread?.total ?? 0,
        });
        // Backend liste sıralaması sözleşmede yok; "son eklenenler" için createdAt'e göre istemcide sıralıyoruz.
        const merged = [
          ...(blogs?.items ?? []).map((b) => ({
            id: `blog-${b.id}`,
            kind: "blog",
            type: "Yazı",
            title: b.title,
            path: b.slug ? `/blog/${b.slug}` : null,
            published: !!b.isPublished,
            createdAt: b.createdAt,
          })),
          ...(projects?.items ?? []).map((p) => ({
            id: `project-${p.id}`,
            kind: "project",
            type: "Proje",
            title: p.name,
            path: p.slug ? `/projects/${p.slug}` : null,
            status: p.status,
            createdAt: p.createdAt,
          })),
        ]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 6);
        setRecent(merged);
        setLoadedAt(new Date().toISOString());
      } catch (err) {
        if (cancelled) return;
        setError(getErrorMessage(err, "Veriler yüklenemedi."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const rows = filter === "all" ? recent : recent.filter((r) => r.kind === filter);
  const firstName = (user?.name ?? "").split(" ")[0];

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      {/* Karşılama bandı */}
      <div className="border border-outline-variant bg-surface-container p-5 md:p-6 relative overflow-hidden">
        <span aria-hidden="true" className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-brand-accent"></span>
        <span aria-hidden="true" className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-outline"></span>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-label-mono-xs text-brand-accent tracking-widest font-bold">&gt;&gt; OTURUM BAŞLATILDI</span>
              {loadedAt ? (
                <>
                  <span aria-hidden="true" className="text-outline text-xs">|</span>
                  <span className="font-mono text-label-mono text-outline">{formatDateTimeTr(loadedAt)}</span>
                </>
              ) : null}
            </div>
            <h2 className="font-display text-headline-md text-on-surface">Hoş Geldiniz{firstName ? `, ${firstName}` : ""}</h2>
            <p className="text-body-sm text-on-surface-variant max-w-xl">
              İçerik yayın durumlarını, projeleri ve gelen mesajları buradan takip edebilirsiniz.
            </p>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-brand-accent text-surface-container-lowest font-display text-[13px] font-bold px-4 py-2.5 min-h-11 flex items-center gap-2 hover:brightness-110 hover:shadow-[0_0_16px_rgba(0,240,255,0.4)] transition-all"
          >
            <span>Siteyi Görüntüle</span>
            <Icon name="open_in_new" className="text-[16px]" />
          </a>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <section aria-label="Özet" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <StatCard label="Toplam Yazı" tag="YAZI_METRİK" icon="article" value={loading ? "…" : stats.posts} to="/admin/blog" accent />
        <StatCard label="Toplam Proje" tag="PROJE_METRİK" icon="terminal" value={loading ? "…" : stats.projects} to="/admin/projects" />
        <StatCard
          label="Okunmamış Mesaj"
          tag="GELEN_MESAJ"
          icon="mail"
          value={loading ? "…" : stats.unread}
          to="/admin/contact"
          accent={stats.unread > 0}
          footer={!loading && stats.unread > 0 ? "Yanıt bekleyen mesajlar var" : null}
        />
      </section>

      <section aria-labelledby="recent-title" className="border border-outline-variant bg-surface-container-low flex flex-col">
        <div className="border-b border-outline-variant p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface-container">
          <div className="flex items-center gap-3">
            <h3 id="recent-title" className="font-mono text-label-mono text-brand-accent font-bold tracking-wider">
              &gt;&gt; SON EKLENENLER // AKIŞ
            </h3>
            <span className="border border-outline-variant bg-surface-container-lowest px-2 py-0.5 font-mono text-label-mono-xs text-outline">
              {rows.length} KAYIT
            </span>
          </div>
          <div className="flex items-center gap-2" role="group" aria-label="Türe göre filtrele">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`px-2.5 py-1 min-h-9 font-mono text-label-mono-xs ${
                  filter === f.key
                    ? "text-surface-container-lowest bg-brand-accent font-bold"
                    : "text-on-surface-variant hover:text-on-surface bg-surface-container-lowest border border-outline-variant"
                }`}
              >
                {f.label}
              </button>
            ))}
            <span aria-hidden="true" className="text-outline-variant">|</span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              title="Listeyi Yenile"
              aria-label="Listeyi yenile"
              className="w-9 h-9 flex items-center justify-center border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-brand-accent"
            >
              <Icon name="sync" className={`text-[16px] ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-lowest/60 text-outline font-mono text-label-mono">
                <th scope="col" className="py-3 px-4 w-28">TÜR</th>
                <th scope="col" className="py-3 px-4">BAŞLIK</th>
                <th scope="col" className="py-3 px-4 w-40 hidden md:table-cell">DURUM</th>
                <th scope="col" className="py-3 px-4 w-32">TARİH</th>
                <th scope="col" className="py-3 px-4 w-24 text-right">İŞLEM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-body-sm text-on-surface">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center font-mono text-label-mono text-outline">
                    Yükleniyor...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center font-mono text-label-mono text-outline">
                    // Henüz kayıt yok.
                  </td>
                </tr>
              ) : (
                rows.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container/70 transition-colors group">
                    <td className="py-3 px-4">
                      <span
                        className={`border border-outline-variant bg-surface-container-lowest px-2 py-0.5 font-mono text-label-mono-xs ${
                          item.kind === "blog" ? "text-secondary-fixed" : "text-tertiary-container"
                        }`}
                      >
                        {item.type}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-display text-[14px] text-on-surface group-hover:text-brand-accent transition-colors">{item.title}</span>
                      {item.path ? <span className="block font-mono text-label-mono-xs text-outline truncate">{item.path}</span> : null}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      {item.kind === "blog" ? (
                        <StatusChip tone={item.published ? "accent" : "muted"}>{item.published ? "Yayında" : "Taslak"}</StatusChip>
                      ) : (
                        <StatusChip tone={PROJECT_STATUS_TONE[item.status]}>{PROJECT_STATUS_LABEL_TR[item.status] ?? item.status}</StatusChip>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-label-mono text-on-surface-variant whitespace-nowrap">{formatDateTr(item.createdAt)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={item.kind === "blog" ? "/admin/blog" : "/admin/projects"}
                          title="Yönetim sayfasına git"
                          aria-label={`${item.title} — yönetim sayfasına git`}
                          className="w-9 h-9 flex items-center justify-center border border-outline-variant text-on-surface-variant hover:text-brand-accent hover:border-brand-accent transition-colors"
                        >
                          <Icon name="edit" className="text-[16px]" />
                        </Link>
                        {item.path && (item.kind === "project" || item.published) ? (
                          <a
                            href={item.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Sitede görüntüle"
                            aria-label={`${item.title} — sitede görüntüle`}
                            className="w-9 h-9 flex items-center justify-center border border-outline-variant text-on-surface-variant hover:text-brand-accent hover:border-brand-accent transition-colors"
                          >
                            <Icon name="visibility" className="text-[16px]" />
                          </a>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
