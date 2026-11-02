import { useEffect, useRef, useState } from "react";
import { adminBlogApi, mediaApi, getErrorMessage } from "../../services/api";
import DataTable from "../../components/admin/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import { AdminPanel, TagInput, Toggle } from "../../components/admin/FormControls";
import ArticleContent from "../../components/ArticleContent";
import Icon from "../../components/ui/Icon";
import { StatusChip, TagChip } from "../../components/ui/Chips";
import { Alert } from "../../components/ui/States";
import { boxedInput, searchInput } from "../../components/ui/fieldStyles";
import { formatDateTr, slugify } from "../../utils/format";

const emptyForm = {
  title: "",
  summary: "",
  content: "",
  tags: "",
  coverImgUrl: "",
  isPublished: false,
  featured: false,
};

const toTagsArray = (str) =>
  str
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

const STATUS_FILTERS = [
  { key: "all", label: "Tümü" },
  { key: "published", label: "Yayında" },
  { key: "draft", label: "Taslaklar" },
];

// İçerik düzenleyici araç çubuğu: ArticleContent'in desteklediği biçimler
const FORMATS = [
  { key: "h2", label: "H2", title: "Başlık 2", before: "## " },
  { key: "h3", label: "H3", title: "Başlık 3", before: "### " },
  { key: "code", icon: "code", title: "Kod Bloğu", before: "```\n", after: "\n```" },
  { key: "quote", icon: "format_quote", title: "Alıntı", before: "> " },
  { key: "list", icon: "format_list_bulleted", title: "Sırasız Liste", before: "- " },
];

const iconBtn =
  "w-9 h-9 border border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-brand-accent hover:text-brand-accent flex items-center justify-center transition-colors";

const BlogManager = () => {
  const [view, setView] = useState("list"); // list | form
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null); // { id, title }
  const [deleting, setDeleting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [original, setOriginal] = useState(null); // PATCH diff'i için
  const [meta, setMeta] = useState(null); // düzenlenen kaydın salt-okunur alanları (slug, readingTime, createdAt)
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");
  const [editorTab, setEditorTab] = useState("write"); // write | preview
  const [dragOver, setDragOver] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await adminBlogApi.getAll({ page, size: 20 });
        if (cancelled) return;
        setItems(data?.items ?? []);
        setPages(data?.pages ?? 1);
        setTotal(data?.total ?? 0);
      } catch (err) {
        if (cancelled) return;
        setError(getErrorMessage(err, "Yazılar yüklenemedi."));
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
    setEditorTab("write");
    setView("form");
  };

  const openEdit = async (id) => {
    setFormError("");
    try {
      // Liste (BlogListItem) content içermez; düzenleme için tam kaydı çekiyoruz.
      const data = await adminBlogApi.getById(id);
      const loaded = {
        title: data.title ?? "",
        summary: data.summary ?? "",
        content: data.content ?? "",
        tags: (data.tags ?? []).join(", "),
        coverImgUrl: data.coverImgUrl ?? "",
        isPublished: !!data.isPublished,
        featured: !!data.featured,
      };
      setEditingId(id);
      setForm(loaded);
      setOriginal(loaded);
      setMeta({ slug: data.slug, readingTime: data.readingTime, createdAt: data.createdAt });
      setEditorTab("write");
      setView("form");
    } catch (err) {
      setError(getErrorMessage(err, "Yazı yüklenemedi."));
    }
  };

  const uploadFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setFormError("");
    try {
      const res = await mediaApi.upload(file); // ImageKit'e doğrudan yükler; { url, fileId, ... }
      setField("coverImgUrl", res.url);
    } catch (err) {
      setFormError(getErrorMessage(err, "Görsel yüklenemedi."));
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = (e) => {
    uploadFile(e.target.files?.[0]);
    e.target.value = ""; // aynı dosya yeniden seçilebilsin
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) uploadFile(file);
  };

  // Seçili metnin başına/sonuna biçim işareti ekler
  const applyFormat = ({ before, after = "" }) => {
    const el = contentRef.current;
    const value = form.content;
    const start = el ? el.selectionStart : value.length;
    const end = el ? el.selectionEnd : value.length;
    const lineStart = after ? start : value.lastIndexOf("\n", start - 1) + 1;
    const next = value.slice(0, lineStart) + before + value.slice(lineStart, end) + after + value.slice(end);
    setField("content", next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const caret = end + before.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const buildCreatePayload = () => {
    const payload = {
      title: form.title.trim(),
      summary: form.summary.trim(),
      content: form.content,
      tags: toTagsArray(form.tags),
      isPublished: form.isPublished,
      featured: form.featured,
    };
    // Boş coverImgUrl göndermiyoruz (URL doğrulamasına takılmasın); slug/readingTime backend üretir.
    if (form.coverImgUrl) payload.coverImgUrl = form.coverImgUrl;
    return payload;
  };

  const buildPatchPayload = () => {
    const patch = {};
    if (form.title.trim() !== original.title) patch.title = form.title.trim();
    if (form.summary.trim() !== original.summary) patch.summary = form.summary.trim();
    if (form.content !== original.content) patch.content = form.content;
    const newTags = toTagsArray(form.tags);
    if (JSON.stringify(newTags) !== JSON.stringify(toTagsArray(original.tags))) {
      patch.tags = newTags;
    }
    if (form.coverImgUrl !== original.coverImgUrl) patch.coverImgUrl = form.coverImgUrl;
    if (form.isPublished !== original.isPublished) patch.isPublished = form.isPublished;
    if (form.featured !== original.featured) patch.featured = form.featured;
    return patch;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingId == null) {
        await adminBlogApi.create(buildCreatePayload());
      } else {
        const patch = buildPatchPayload();
        if (Object.keys(patch).length > 0) {
          await adminBlogApi.update(editingId, patch); // PATCH: yalnızca değişen alanlar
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
      await adminBlogApi.remove(pendingDelete.id);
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
      r.title.toLowerCase().includes(q) ||
      (r.slug ?? "").toLowerCase().includes(q) ||
      (r.tags ?? []).some((t) => t.toLowerCase().includes(q));
    const matchesStatus =
      statusFilter === "all" || (statusFilter === "published" ? r.isPublished : !r.isPublished);
    return matchesSearch && matchesStatus;
  });
  const knownTags = [...new Set(items.flatMap((r) => r.tags ?? []))];

  const columns = [
    {
      key: "title",
      label: "Başlık & Yol (Slug)",
      render: (r) => (
        <div className="min-w-[200px]">
          <div className="font-display text-headline-sm text-on-surface group-hover:text-brand-accent transition-colors">{r.title}</div>
          {r.slug ? (
            <div className="font-mono text-label-mono-xs text-outline mt-0.5 flex items-center gap-1.5">
              <span className="text-brand-accent">&gt;</span>
              <span className="truncate">/blog/{r.slug}</span>
            </div>
          ) : null}
        </div>
      ),
    },
    {
      key: "isPublished",
      label: "Durum",
      className: "w-40",
      render: (r) => (
        <div className="flex flex-wrap gap-2">
          <StatusChip tone={r.isPublished ? "accent" : "faint"}>{r.isPublished ? "Yayında" : "Taslak"}</StatusChip>
          {r.featured ? <StatusChip tone="progress">Öne çıkan</StatusChip> : null}
        </div>
      ),
    },
    {
      key: "tags",
      label: "Etiketler",
      hideOnMobile: true,
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          {(r.tags ?? []).slice(0, 3).map((t) => (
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
      <button type="button" onClick={() => openEdit(row.id)} className={iconBtn} title="Düzenle" aria-label={`${row.title} — düzenle`}>
        <Icon name="edit" className="text-[18px]" />
      </button>
      {row.isPublished && row.slug ? (
        <a
          href={`/blog/${row.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={iconBtn}
          title="Sitede görüntüle"
          aria-label={`${row.title} — sitede görüntüle`}
        >
          <Icon name="visibility" className="text-[18px]" />
        </a>
      ) : null}
      <button
        type="button"
        onClick={() => setPendingDelete({ id: row.id, title: row.title })}
        className="w-9 h-9 border border-error-container bg-error-container/20 text-error hover:bg-error-container hover:text-on-error-container flex items-center justify-center transition-colors"
        title="Sil"
        aria-label={`${row.title} — sil`}
      >
        <Icon name="delete" className="text-[18px]" />
      </button>
    </div>
  );

  if (view === "form") {
    const slugPreview = meta?.slug || slugify(form.title);
    const lines = form.content ? form.content.split("\n").length : 0;
    const words = form.content.trim() ? form.content.trim().split(/\s+/).length : 0;

    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Konum" className="flex items-center gap-2 font-mono text-label-mono text-outline">
            <button type="button" onClick={() => setView("list")} className="hover:text-brand-accent transition-colors min-h-11">
              BLOG YÖNETİMİ
            </button>
            <span aria-hidden="true" className="text-outline-variant">/</span>
            <span className="text-brand-accent font-bold">{editingId == null ? "YENİ YAZI" : "YAZIYI DÜZENLE"}</span>
          </nav>
          <button
            type="button"
            onClick={() => setView("list")}
            className="min-h-11 inline-flex items-center gap-1 font-mono text-label-mono text-on-surface-variant hover:text-brand-accent"
          >
            <Icon name="arrow_back" className="text-[16px]" /> Listeye dön
          </button>
        </div>

        <h2 className="sr-only">{editingId == null ? "Yeni Yazı" : "Yazıyı Düzenle"}</h2>

        {formError && <Alert tone="error">{formError}</Alert>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sol: başlık, özet, içerik */}
          <div className="lg:col-span-8 space-y-6">
            <AdminPanel icon="title" title="Yazı Başlığı & Kalıcı Bağlantı" meta="ZORUNLU">
              <span aria-hidden="true" className="absolute top-0 left-0 w-2 h-2 bg-brand-accent"></span>
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="post-title" className="block font-mono text-label-mono-xs text-outline">
                    BAŞLIK <span className="text-brand-accent">*</span>
                  </label>
                  <input
                    id="post-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setField("title", e.target.value)}
                    placeholder="Yazının başlığını giriniz..."
                    className="w-full bg-surface-container-lowest border-0 border-b-2 border-outline-variant text-on-surface font-display text-headline-md px-3 py-2.5 focus:outline-none focus:border-brand-accent focus:shadow-[0_2px_12px_rgba(0,240,255,0.3)] placeholder:text-outline-variant transition-colors"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="post-slug" className="block font-mono text-label-mono-xs text-outline">
                    URL UZANTISI (SLUG) {meta?.slug ? "" : "[OTOMATİK ÜRETİLİR]"}
                  </label>
                  <div className="flex items-stretch border border-outline-variant bg-surface-container-lowest overflow-hidden">
                    <span className="hidden sm:flex items-center font-mono text-label-mono text-outline px-3 bg-surface-container border-r border-outline-variant select-none">
                      /blog/
                    </span>
                    <input
                      id="post-slug"
                      type="text"
                      value={slugPreview}
                      readOnly
                      aria-describedby="post-slug-hint"
                      className="flex-1 min-w-0 bg-transparent text-brand-accent font-mono text-label-mono px-3 py-2.5 focus:outline-none"
                    />
                    <span className="px-3 flex items-center text-outline border-l border-outline-variant" title="Slug backend tarafından üretilir">
                      <Icon name="lock" className="text-[16px]" />
                    </span>
                  </div>
                  <p id="post-slug-hint" className="font-mono text-label-mono-xs text-outline/80">
                    // Slug, kayıt sırasında başlıktan backend tarafından üretilir.
                  </p>
                </div>
              </div>
            </AdminPanel>

            <AdminPanel icon="short_text" title="Özet" meta={`${form.summary.length} KARAKTER`}>
              <label htmlFor="post-summary" className="sr-only">
                Özet
              </label>
              <textarea
                id="post-summary"
                rows={3}
                value={form.summary}
                onChange={(e) => setField("summary", e.target.value)}
                placeholder="Liste ve kartlarda görünen kısa açıklama..."
                className={`${boxedInput()} resize-y`}
              />
            </AdminPanel>

            <section className="bg-surface-container-low border border-outline-variant flex flex-col">
              <div className="bg-surface-container border-b border-outline-variant px-3 md:px-4 py-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1" role="tablist" aria-label="Düzenleyici modu">
                  {[
                    { key: "write", icon: "edit_note", label: "Yaz" },
                    { key: "preview", icon: "preview", label: "Önizleme" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={editorTab === tab.key}
                      onClick={() => setEditorTab(tab.key)}
                      className={`font-mono text-label-mono px-3 min-h-11 border-b-2 flex items-center gap-2 transition-colors ${
                        editorTab === tab.key
                          ? "border-brand-accent text-brand-accent bg-surface-container-high/60"
                          : "border-transparent text-on-surface-variant hover:text-brand-accent"
                      }`}
                    >
                      <Icon name={tab.icon} className="text-[16px]" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-4 font-mono text-label-mono-xs text-outline">
                  <span>
                    SATIR: <strong className="text-on-surface">{lines}</strong>
                  </span>
                  <span>
                    KELİME: <strong className="text-on-surface">{words}</strong>
                  </span>
                  <span className="hidden sm:inline">
                    KARAKTER: <strong className="text-on-surface">{form.content.length}</strong>
                  </span>
                </div>
              </div>

              {editorTab === "write" ? (
                <>
                  <div className="bg-surface-container-lowest/80 border-b border-outline-variant px-2 py-1.5 flex flex-wrap items-center gap-1">
                    {FORMATS.map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        title={f.title}
                        aria-label={f.title}
                        onClick={() => applyFormat(f)}
                        className="min-w-9 h-9 px-2 flex items-center justify-center text-on-surface-variant hover:text-brand-accent hover:bg-surface-container border border-transparent hover:border-outline-variant font-mono text-xs font-bold transition-colors"
                      >
                        {f.icon ? <Icon name={f.icon} className="text-[18px]" /> : f.label}
                      </button>
                    ))}
                    <span className="ml-auto hidden sm:inline font-mono text-label-mono-xs text-outline px-2 py-0.5 border border-outline-variant bg-surface-container">
                      # başlık · ``` kod · &gt; alıntı · - liste
                    </span>
                  </div>
                  <label htmlFor="post-content" className="sr-only">
                    İçerik
                  </label>
                  <textarea
                    id="post-content"
                    ref={contentRef}
                    rows={18}
                    value={form.content}
                    onChange={(e) => setField("content", e.target.value)}
                    placeholder="## Bölüm başlığı&#10;&#10;Yazı içeriği..."
                    className="w-full bg-surface-container-lowest p-4 font-mono text-code-md text-on-surface leading-relaxed focus:outline-none focus:shadow-[inset_0_0_0_1px_var(--color-brand-accent)] placeholder:text-outline-variant resize-y min-h-[360px]"
                    required
                  />
                </>
              ) : (
                <div className="bg-surface-container-lowest p-4 md:p-6 min-h-[360px]" role="tabpanel">
                  <ArticleContent
                    text={form.content}
                    lead
                    copyLabel="KOPYALA"
                    copiedLabel="KOPYALANDI"
                    fallback={<p className="font-mono text-label-mono text-outline">// Önizlenecek içerik yok.</p>}
                  />
                </div>
              )}

              <div className="bg-surface-container border-t border-outline-variant px-4 py-2 flex items-center justify-between font-mono text-label-mono-xs text-outline">
                <span className="text-brand-accent font-bold">UTF-8</span>
                <span className="flex items-center gap-2 text-on-surface">
                  <span aria-hidden="true" className="w-2 h-2 bg-brand-accent"></span>
                  {editorTab === "write" ? "DÜZENLEME MODU" : "ÖNİZLEME MODU"}
                </span>
              </div>
            </section>
          </div>

          {/* Sağ: yayın ayarları, etiketler, kapak */}
          <div className="lg:col-span-4 space-y-6">
            <AdminPanel icon="tune" title="Yayın Ayarları">
              <div className="space-y-3">
                <Toggle
                  id="post-published"
                  checked={form.isPublished}
                  onChange={(v) => setField("isPublished", v)}
                  label="Yayında"
                  description={form.isPublished ? "Sitede görünür" : "Taslak — sitede görünmez"}
                />
                <Toggle
                  id="post-featured"
                  checked={form.featured}
                  onChange={(v) => setField("featured", v)}
                  label="Öne çıkan"
                  description={form.featured ? "Blog sayfasında öne çıkarılır" : "Normal listeleme"}
                />
                {meta ? (
                  <dl className="grid grid-cols-2 gap-2 pt-1 font-mono text-label-mono-xs">
                    <div className="p-2.5 bg-surface-container border border-outline-variant">
                      <dt className="text-outline">OKUMA SÜRESİ</dt>
                      <dd className="text-brand-accent font-bold mt-0.5">{meta.readingTime ? `${meta.readingTime} dk` : "—"}</dd>
                    </div>
                    <div className="p-2.5 bg-surface-container border border-outline-variant">
                      <dt className="text-outline">OLUŞTURULMA</dt>
                      <dd className="text-on-surface mt-0.5">{formatDateTr(meta.createdAt) || "—"}</dd>
                    </div>
                  </dl>
                ) : null}
              </div>
            </AdminPanel>

            <AdminPanel icon="label" title="Etiketler" meta={`${toTagsArray(form.tags).length} ETİKET`}>
              <label htmlFor="post-tags" className="sr-only">
                Etiket ekle
              </label>
              <TagInput
                id="post-tags"
                value={toTagsArray(form.tags)}
                onChange={(arr) => setField("tags", arr.join(", "))}
                suggestions={knownTags}
              />
            </AdminPanel>

            <AdminPanel icon="image" title="Kapak Görseli">
              <div className="space-y-3">
                {form.coverImgUrl ? (
                  <div className="relative border border-brand-accent/40 bg-surface-container-lowest overflow-hidden">
                    <img src={form.coverImgUrl} alt="Kapak önizleme" className="w-full h-40 object-cover" />
                    <div className="flex border-t border-outline-variant">
                      <label
                        htmlFor="post-cover"
                        className="flex-1 min-h-11 flex items-center justify-center gap-1 font-mono text-label-mono text-brand-accent hover:bg-surface-container cursor-pointer"
                      >
                        <Icon name="sync" className="text-[16px]" /> Değiştir
                      </label>
                      <button
                        type="button"
                        onClick={() => setField("coverImgUrl", "")}
                        className="flex-1 min-h-11 flex items-center justify-center gap-1 font-mono text-label-mono text-error border-l border-outline-variant hover:bg-error-container/20"
                      >
                        <Icon name="delete" className="text-[16px]" /> Kaldır
                      </button>
                    </div>
                  </div>
                ) : null}

                <label
                  htmlFor="post-cover"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`block border-2 border-dashed p-4 text-center cursor-pointer transition-colors focus-within:border-brand-accent ${
                    dragOver ? "border-brand-accent bg-brand-accent/5" : "border-outline-variant hover:border-brand-accent/60 bg-surface-container-lowest/50"
                  }`}
                >
                  <span className="flex flex-col items-center gap-1">
                    <Icon name={uploading ? "progress_activity" : "cloud_upload"} className={`text-[24px] text-outline ${uploading ? "animate-spin" : ""}`} />
                    <span className="font-mono text-label-mono text-on-surface font-semibold">
                      {uploading ? "Yükleniyor..." : (
                        <>
                          Görsel sürükleyin veya <span className="text-brand-accent underline">gözatın</span>
                        </>
                      )}
                    </span>
                    <span className="font-mono text-label-mono-xs text-outline">PNG, JPG veya WEBP</span>
                  </span>
                  <input id="post-cover" type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
                </label>
              </div>
            </AdminPanel>
          </div>
        </div>

        {/* Alt sabit işlem çubuğu */}
        <div className="sticky bottom-4 z-20 bg-surface-container-low border border-outline-variant shadow-2xl p-3 md:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 font-mono text-label-mono text-on-surface">
            <span aria-hidden="true" className={`w-2.5 h-2.5 ${saving || uploading ? "bg-brand-accent animate-ping" : "bg-brand-accent"}`}></span>
            <span>
              <span className="text-outline">DURUM:</span> {form.isPublished ? "Yayında olarak kaydedilecek" : "Taslak olarak kaydedilecek"}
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
              disabled={saving || uploading}
              className="flex-1 sm:flex-none min-h-11 px-6 rounded-full font-mono text-label-mono font-bold bg-brand-accent text-surface-container-lowest hover:brightness-110 shadow-[0_0_16px_rgba(0,240,255,0.35)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Icon name={form.isPublished ? "rocket_launch" : "bookmark"} filled className="text-[18px]" />
              <span>{saving ? "Kaydediliyor..." : form.isPublished ? "Kaydet ve Yayına Al" : "Taslak Olarak Kaydet"}</span>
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
              &gt;&gt; BLOG YAZILARI // LİSTE
            </h2>
            <span className="font-mono text-label-mono text-outline">(Toplam {total} yazı)</span>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 bg-brand-accent text-surface-container-lowest font-display text-headline-sm font-bold px-5 py-2.5 min-h-11 hover:brightness-110 cyber-glow transition-all"
          >
            <Icon name="add" className="text-[20px]" />
            <span>Yeni Yazı</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-outline-variant/60">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="blog-admin-search" className="sr-only">
              Yazılarda ara
            </label>
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]" />
            <input
              id="blog-admin-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Başlık, slug veya etiket ile filtrele..."
              className={searchInput}
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto" role="group" aria-label="Duruma göre filtrele">
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(f.key)}
                  className={`shrink-0 min-h-11 sm:min-h-9 font-mono text-label-mono px-3 py-1.5 border flex items-center gap-1.5 transition-colors ${
                    active
                      ? "bg-brand-accent/10 border-brand-accent text-brand-accent"
                      : "bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:border-outline hover:text-on-surface"
                  }`}
                >
                  {f.key === "published" ? <span aria-hidden="true" className="w-1.5 h-1.5 bg-brand-accent"></span> : null}
                  {f.key === "draft" ? <span aria-hidden="true" className="w-1.5 h-1.5 bg-secondary-container"></span> : null}
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {error && <Alert tone="error">{error}</Alert>}

      <DataTable
        title="// VERİ TABLOSU: BLOG YAZILARI"
        toolbar={
          q || statusFilter !== "all" ? <span>FİLTRE: bu sayfada {visibleItems.length} kayıt</span> : null
        }
        columns={columns}
        rows={visibleItems}
        loading={loading}
        emptyText={q || statusFilter !== "all" ? "Filtreyle eşleşen yazı yok." : "Henüz yazı yok."}
        page={page}
        pages={pages}
        total={total}
        onPageChange={setPage}
        renderActions={renderActions}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Yazıyı silmek istediğinize emin misiniz?"
        confirmLabel="Evet, Yazıyı Sil"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      >
        <p>
          <span className="text-brand-accent font-mono font-semibold">&apos;{pendingDelete?.title}&apos;</span> başlıklı yazı kalıcı
          olarak silinecek. Bu işlem geri alınamaz.
        </p>
      </ConfirmDialog>
    </div>
  );
};

export default BlogManager;
