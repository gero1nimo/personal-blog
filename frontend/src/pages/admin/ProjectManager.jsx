import { useEffect, useState } from "react";
import { adminProjectsApi, getErrorMessage } from "../../services/api";
import DataTable from "../../components/admin/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import { AdminPanel, TagInput, Toggle } from "../../components/admin/FormControls";
import ArticleContent from "../../components/ArticleContent";
import Icon from "../../components/ui/Icon";
import { StatusChip, TagChip } from "../../components/ui/Chips";
import { Alert } from "../../components/ui/States";
import { boxedInput, searchInput } from "../../components/ui/fieldStyles";
import { PROJECT_STATUS_TONE } from "../../components/ui/status";
import { formatDateTr, slugify } from "../../utils/format";

const STATUS_OPTIONS = [
  { value: "planned", label: "Planlanıyor" },
  { value: "in-progress", label: "Devam Ediyor" },
  { value: "completed", label: "Tamamlandı" },
  { value: "archived", label: "Arşivlendi" },
];
const statusLabel = (s) => STATUS_OPTIONS.find((o) => o.value === s)?.label ?? s;

const emptyForm = {
  name: "",
  description: "",
  status: "planned",
  tags: "",
  techStack: "",
  link: "",
  githubLink: "",
  featured: false,
};

const toTagsArray = (str) =>
  str
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

const iconBtn =
  "w-9 h-9 border border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-brand-accent hover:text-brand-accent flex items-center justify-center transition-colors";

// Etiketli, sol cyan raylı URL girdisi
const LinkField = ({ id, label, icon, value, onChange, placeholder }) => (
  <div className="space-y-1.5">
    <div className="font-mono text-label-mono text-outline flex items-center justify-between gap-2">
      <label htmlFor={id}>{label}</label>
      {value ? (
        <a href={value} target="_blank" rel="noopener noreferrer" className="text-brand-accent hover:underline flex items-center gap-1 min-h-8">
          Aç <Icon name="open_in_new" className="text-[14px]" />
        </a>
      ) : null}
    </div>
    <div className="flex items-stretch border border-brand-border bg-brand-black focus-within:border-brand-accent focus-within:shadow-[0_0_12px_rgba(0,240,255,0.25)] transition-colors">
      <span aria-hidden="true" className="w-1 bg-brand-accent shrink-0"></span>
      <span aria-hidden="true" className="flex items-center px-2.5 text-outline">
        <Icon name={icon} className="text-[18px]" />
      </span>
      <input
        id={id}
        type="url"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full min-w-0 bg-transparent px-2 py-2.5 min-h-11 font-mono text-code-md text-on-surface focus:outline-none placeholder:text-brand-faint"
      />
    </div>
  </div>
);

const ProjectManager = () => {
  const [view, setView] = useState("list");
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null); // { id, name }
  const [deleting, setDeleting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [original, setOriginal] = useState(null);
  const [meta, setMeta] = useState(null); // salt-okunur: slug, createdAt
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await adminProjectsApi.getAll({ page, size: 20 });
        if (cancelled) return;
        setItems(data?.items ?? []);
        setPages(data?.pages ?? 1);
        setTotal(data?.total ?? 0);
      } catch (err) {
        if (cancelled) return;
        setError(getErrorMessage(err, "Projeler yüklenemedi."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setOriginal(null);
    setMeta(null);
    setFormError("");
    setShowPreview(false);
    setView("form");
  };

  const openEdit = async (id) => {
    setFormError("");
    try {
      const data = await adminProjectsApi.getById(id);
      const loaded = {
        name: data.name ?? "",
        description: data.description ?? "",
        status: data.status ?? "planned",
        tags: (data.tags ?? []).join(", "),
        techStack: (data.techStack ?? []).join(", "),
        link: data.link ?? "",
        githubLink: data.githubLink ?? "",
        featured: !!data.featured,
      };
      setEditingId(id);
      setForm(loaded);
      setOriginal(loaded);
      setMeta({ slug: data.slug, createdAt: data.createdAt });
      setShowPreview(false);
      setView("form");
    } catch (err) {
      setError(getErrorMessage(err, "Proje yüklenemedi."));
    }
  };

  const buildCreatePayload = () => {
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.status,
      tags: toTagsArray(form.tags),
      techStack: toTagsArray(form.techStack),
      featured: form.featured,
    };
    // Boş URL alanlarını göndermiyoruz (URL doğrulamasına takılmasın).
    if (form.link.trim()) payload.link = form.link.trim();
    if (form.githubLink.trim()) payload.githubLink = form.githubLink.trim();
    return payload;
  };

  const buildPatchPayload = () => {
    const patch = {};
    if (form.name.trim() !== original.name) patch.name = form.name.trim();
    if (form.description.trim() !== original.description) patch.description = form.description.trim();
    if (form.status !== original.status) patch.status = form.status;
    const newTags = toTagsArray(form.tags);
    if (JSON.stringify(newTags) !== JSON.stringify(toTagsArray(original.tags))) {
      patch.tags = newTags;
    }
    const newTech = toTagsArray(form.techStack);
    if (JSON.stringify(newTech) !== JSON.stringify(toTagsArray(original.techStack))) {
      patch.techStack = newTech;
    }
    if (form.link.trim() !== original.link) patch.link = form.link.trim();
    if (form.githubLink.trim() !== original.githubLink) patch.githubLink = form.githubLink.trim();
    if (form.featured !== original.featured) patch.featured = form.featured;
    return patch;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingId == null) {
        await adminProjectsApi.create(buildCreatePayload());
      } else {
        const patch = buildPatchPayload();
        if (Object.keys(patch).length > 0) {
          await adminProjectsApi.update(editingId, patch); // PATCH: yalnızca değişen alanlar
        }
      }
      setView("list");
      setForm(emptyForm);
      setEditingId(null);
      setOriginal(null);
      setPage(1);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setFormError(getErrorMessage(err, "Kaydedilemedi."));
    } finally {
      setSaving(false);
    }
  };

  // window.confirm yerine ConfirmDialog: önce onay, sonra silme
  const handleDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await adminProjectsApi.remove(pendingDelete.id);
      setPendingDelete(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setPendingDelete(null);
      setError(getErrorMessage(err, "Silinemedi."));
    } finally {
      setDeleting(false);
    }
  };

  // Arama ve durum filtresi mevcut sayfadaki kayıtlar üzerinde çalışır
  const q = search.trim().toLowerCase();
  const visibleItems = items.filter((r) => {
    const matchesSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      (r.slug ?? "").toLowerCase().includes(q) ||
      [...(r.tags ?? []), ...(r.techStack ?? [])].some((t) => t.toLowerCase().includes(q));
    return matchesSearch && (statusFilter === "all" || r.status === statusFilter);
  });
  const knownTags = [...new Set(items.flatMap((r) => r.tags ?? []))];
  const knownTech = [...new Set(items.flatMap((r) => r.techStack ?? []))];

  const columns = [
    {
      key: "name",
      label: "Ad & Yol (Slug)",
      render: (r) => (
        <div className="min-w-[200px]">
          <div className="font-display text-headline-sm text-on-surface group-hover:text-brand-accent transition-colors">{r.name}</div>
          {r.slug ? (
            <div className="font-mono text-label-mono-xs text-outline mt-0.5 flex items-center gap-1.5">
              <span className="text-brand-accent">&gt;</span>
              <span className="truncate">/projects/{r.slug}</span>
            </div>
          ) : null}
        </div>
      ),
    },
    {
      key: "status",
      label: "Durum",
      className: "w-44",
      render: (r) => (
        <div className="flex flex-wrap gap-2">
          <StatusChip tone={PROJECT_STATUS_TONE[r.status]}>{statusLabel(r.status)}</StatusChip>
          {r.featured ? <StatusChip tone="progress">Öne çıkan</StatusChip> : null}
        </div>
      ),
    },
    {
      key: "techStack",
      label: "Teknolojiler",
      hideOnMobile: true,
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          {(r.techStack ?? []).slice(0, 3).map((t) => (
            <TagChip key={t} variant="default" size="xs" bracket className="text-on-surface-variant">
              {t}
            </TagChip>
          ))}
        </div>
      ),
    },
    {
      key: "createdAt",
      label: "Tarih",
      hideOnMobile: true,
      className: "w-36",
      render: (r) => <span className="font-mono text-label-mono text-outline whitespace-nowrap">{formatDateTr(r.createdAt)}</span>,
    },
  ];

  const renderActions = (row) => (
    <div className="flex justify-end gap-1">
      <button type="button" onClick={() => openEdit(row.id)} className={iconBtn} title="Düzenle" aria-label={`${row.name} — düzenle`}>
        <Icon name="edit" className="text-[18px]" />
      </button>
      {row.slug ? (
        <a
          href={`/projects/${row.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={iconBtn}
          title="Sitede görüntüle"
          aria-label={`${row.name} — sitede görüntüle`}
        >
          <Icon name="visibility" className="text-[18px]" />
        </a>
      ) : null}
      <button
        type="button"
        onClick={() => setPendingDelete({ id: row.id, name: row.name })}
        className="w-9 h-9 border border-error-container bg-error-container/20 text-error hover:bg-error-container hover:text-on-error-container flex items-center justify-center transition-colors"
        title="Sil"
        aria-label={`${row.name} — sil`}
      >
        <Icon name="delete" className="text-[18px]" />
      </button>
    </div>
  );

  if (view === "form") {
    const slugPreview = meta?.slug || slugify(form.name);

    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Konum" className="flex items-center gap-2 font-mono text-label-mono text-outline">
            <button type="button" onClick={() => setView("list")} className="hover:text-brand-accent transition-colors min-h-11">
              PROJE YÖNETİMİ
            </button>
            <span aria-hidden="true" className="text-outline-variant">/</span>
            <span className="text-brand-accent font-bold">{editingId == null ? "YENİ PROJE" : "PROJEYİ DÜZENLE"}</span>
          </nav>
          <button
            type="button"
            onClick={() => setView("list")}
            className="min-h-11 inline-flex items-center gap-1 font-mono text-label-mono text-on-surface-variant hover:text-brand-accent"
          >
            <Icon name="arrow_back" className="text-[16px]" /> Listeye dön
          </button>
        </div>

        <h2 className="sr-only">{editingId == null ? "Yeni Proje" : "Projeyi Düzenle"}</h2>

        {formError && <Alert tone="error">{formError}</Alert>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <AdminPanel icon="badge" title="Proje Adı" meta="ZORUNLU">
              <span aria-hidden="true" className="absolute top-0 left-0 w-2 h-2 bg-brand-accent"></span>
              <label htmlFor="project-name" className="sr-only">
                Ad
              </label>
              <div className="flex items-stretch bg-surface-container-lowest border border-outline-variant focus-within:border-brand-accent focus-within:shadow-[0_0_12px_rgba(0,240,255,0.25)] transition-colors">
                <span aria-hidden="true" className="w-1 bg-brand-accent shrink-0"></span>
                <input
                  id="project-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  placeholder="Projenin adını giriniz..."
                  className="w-full bg-transparent px-4 py-3.5 font-display text-headline-sm text-primary focus:outline-none placeholder:text-outline-variant"
                  required
                />
              </div>
              <p className="mt-2 font-mono text-label-mono-xs text-outline flex items-center gap-1.5">
                <Icon name="lock" className="text-[14px]" />
                /projects/<span className="text-brand-accent">{slugPreview || "…"}</span>
                {meta?.slug ? "" : " (otomatik üretilir)"}
              </p>
            </AdminPanel>

            <section className="bg-surface-container-low border border-outline-variant">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant px-4 py-2 bg-surface-container">
                <label htmlFor="project-description" className="font-mono text-label-mono font-bold text-on-surface uppercase tracking-wider flex items-center gap-2">
                  <Icon name="description" className="text-[18px] text-brand-accent" />
                  Açıklama
                </label>
                <button
                  type="button"
                  aria-pressed={showPreview}
                  onClick={() => setShowPreview((s) => !s)}
                  className="min-h-9 px-2 font-mono text-label-mono-xs uppercase text-outline hover:text-brand-accent flex items-center gap-1"
                >
                  <Icon name="preview" className="text-[16px]" /> {showPreview ? "Önizlemeyi Gizle" : "Önizleme"}
                </button>
              </div>
              <div className={showPreview ? "grid grid-cols-1 md:grid-cols-2" : ""}>
                <textarea
                  id="project-description"
                  rows={10}
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  placeholder="## Proje özeti&#10;&#10;Projenin amacı ve öne çıkan özellikleri..."
                  className="w-full bg-surface-container-lowest p-4 font-mono text-code-md text-on-surface leading-relaxed focus:outline-none focus:shadow-[inset_0_0_0_1px_var(--color-brand-accent)] placeholder:text-outline-variant resize-y"
                />
                {showPreview ? (
                  <div className="p-4 border-t md:border-t-0 md:border-l border-outline-variant bg-brand-black">
                    <ArticleContent
                      text={form.description}
                      copyLabel="KOPYALA"
                      copiedLabel="KOPYALANDI"
                      fallback={<p className="font-mono text-label-mono text-outline">// Önizlenecek içerik yok.</p>}
                    />
                  </div>
                ) : null}
              </div>
              <div className="border-t border-outline-variant px-4 py-2 bg-surface-container flex justify-between font-mono text-label-mono-xs text-outline">
                <span>KARAKTER: {form.description.length}</span>
                <span># başlık · ``` kod · - liste</span>
              </div>
            </section>

            <AdminPanel icon="link" title="Bağlantılar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <LinkField
                  id="project-github"
                  label="GITHUB BAĞLANTISI"
                  icon="code"
                  value={form.githubLink}
                  onChange={(e) => setField("githubLink", e.target.value)}
                  placeholder="https://github.com/..."
                />
                <LinkField
                  id="project-link"
                  label="CANLI BAĞLANTI (DEMO)"
                  icon="language"
                  value={form.link}
                  onChange={(e) => setField("link", e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </AdminPanel>

            <AdminPanel icon="memory" title="Teknolojiler" meta={`${toTagsArray(form.techStack).length} ÖĞE`}>
              <label htmlFor="project-tech" className="sr-only">
                Teknoloji ekle
              </label>
              <TagInput
                id="project-tech"
                value={toTagsArray(form.techStack)}
                onChange={(arr) => setField("techStack", arr.join(", "))}
                placeholder="Teknoloji ekle ve Enter'a bas..."
                suggestions={knownTech}
              />
            </AdminPanel>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <AdminPanel icon="tune" title="Durum & Yayın">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="project-status" className="font-mono text-label-mono text-outline uppercase tracking-wider block">
                    Proje Durumu
                  </label>
                  <div className="relative">
                    <select
                      id="project-status"
                      value={form.status}
                      onChange={(e) => setField("status", e.target.value)}
                      className={`${boxedInput()} appearance-none pr-10 font-mono text-label-mono cursor-pointer min-h-11`}
                    >
                      {STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <Icon name="expand_more" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-outline text-[20px]" />
                  </div>
                  <div className="pt-1">
                    <StatusChip tone={PROJECT_STATUS_TONE[form.status]}>{statusLabel(form.status)}</StatusChip>
                  </div>
                </div>
                <Toggle
                  id="project-featured"
                  checked={form.featured}
                  onChange={(v) => setField("featured", v)}
                  label="Öne çıkan proje"
                  description={form.featured ? "Ana sayfada öne alınır" : "Normal listeleme"}
                />
                {meta?.createdAt ? (
                  <div className="p-2.5 bg-surface-container border border-outline-variant font-mono text-label-mono-xs flex justify-between">
                    <span className="text-outline">OLUŞTURULMA</span>
                    <span className="text-on-surface">{formatDateTr(meta.createdAt)}</span>
                  </div>
                ) : null}
              </div>
            </AdminPanel>

            <AdminPanel icon="label" title="Etiketler" meta={`${toTagsArray(form.tags).length} ETİKET`}>
              <label htmlFor="project-tags" className="sr-only">
                Etiket ekle
              </label>
              <TagInput
                id="project-tags"
                value={toTagsArray(form.tags)}
                onChange={(arr) => setField("tags", arr.join(", "))}
                suggestions={knownTags}
              />
            </AdminPanel>
          </div>
        </div>

        <div className="sticky bottom-4 z-20 bg-surface-container-low border border-outline-variant shadow-2xl p-3 md:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 font-mono text-label-mono text-on-surface">
            <span aria-hidden="true" className={`w-2.5 h-2.5 bg-brand-accent ${saving ? "animate-ping" : ""}`}></span>
            <span>
              <span className="text-outline">DURUM:</span> {statusLabel(form.status)}
            </span>
          </div>
          <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setView("list")}
              className="flex-1 sm:flex-none min-h-11 px-4 font-mono text-label-mono text-outline hover:text-on-surface border border-transparent hover:border-outline-variant transition-colors"
            >
              [ İPTAL ]
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 sm:flex-none min-h-11 px-6 rounded-full font-mono text-label-mono font-bold bg-brand-accent text-surface-container-lowest hover:brightness-110 shadow-[0_0_16px_rgba(0,240,255,0.35)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Icon name="save" className="text-[18px]" />
              <span>{saving ? "Kaydediliyor..." : "Kaydet"}</span>
            </button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-surface-container border border-outline-variant p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="font-mono text-title-tech text-brand-accent px-2.5 py-1 bg-surface-container-lowest border border-outline-variant">
              &gt;&gt; PROJELER // LİSTE
            </h2>
            <span className="font-mono text-label-mono text-outline">(Toplam {total} proje)</span>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 bg-brand-accent text-surface-container-lowest font-display text-headline-sm font-bold px-5 py-2.5 min-h-11 hover:brightness-110 cyber-glow transition-all"
          >
            <Icon name="add" className="text-[20px]" />
            <span>Yeni Proje</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-outline-variant/60">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="project-admin-search" className="sr-only">
              Projelerde ara
            </label>
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]" />
            <input
              id="project-admin-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ad, slug, etiket veya teknoloji ile filtrele..."
              className={searchInput}
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto" role="group" aria-label="Duruma göre filtrele">
            {[{ value: "all", label: "Tümü" }, ...STATUS_OPTIONS].map((f) => {
              const active = statusFilter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(f.value)}
                  className={`shrink-0 min-h-11 sm:min-h-9 font-mono text-label-mono px-3 py-1.5 border transition-colors ${
                    active
                      ? "bg-brand-accent/10 border-brand-accent text-brand-accent"
                      : "bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:border-outline hover:text-on-surface"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {error && <Alert tone="error">{error}</Alert>}

      <DataTable
        title="// VERİ TABLOSU: PROJELER"
        toolbar={q || statusFilter !== "all" ? <span>FİLTRE: bu sayfada {visibleItems.length} kayıt</span> : null}
        columns={columns}
        rows={visibleItems}
        loading={loading}
        emptyText={q || statusFilter !== "all" ? "Filtreyle eşleşen proje yok." : "Henüz proje yok."}
        page={page}
        pages={pages}
        total={total}
        onPageChange={setPage}
        renderActions={renderActions}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Projeyi silmek istediğinize emin misiniz?"
        confirmLabel="Evet, Projeyi Sil"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      >
        <p>
          <span className="text-brand-accent font-mono font-semibold">&apos;{pendingDelete?.name}&apos;</span> adlı proje kalıcı
          olarak silinecek. Bu işlem geri alınamaz.
        </p>
      </ConfirmDialog>
    </div>
  );
};

export default ProjectManager;
