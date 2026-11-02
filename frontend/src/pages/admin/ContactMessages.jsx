import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { adminContactApi, getErrorMessage } from "../../services/api";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import Pagination from "../../components/ui/Pagination";
import Icon from "../../components/ui/Icon";
import { Alert } from "../../components/ui/States";
import { searchInput } from "../../components/ui/fieldStyles";
import { formatDateTr, formatDateTimeTr, initials } from "../../utils/format";

const FILTERS = [
  { key: "all", label: "Tümü" },
  { key: "unread", label: "Okunmamış" },
  { key: "read", label: "Okunmuş" },
];

const ContactMessages = () => {
  const { unreadCount, refreshUnread } = useOutletContext() ?? {};
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        // adminContactApi, isRead tanımlıysa ?is_read= olarak gönderir; 'all'da parametre yok.
        const isRead = filter === "all" ? undefined : filter === "read";
        const data = await adminContactApi.getAll({ page, size: 20, isRead });
        if (cancelled) return;
        setItems(data?.items ?? []);
        setPages(data?.pages ?? 1);
        setTotal(data?.total ?? 0);
      } catch (err) {
        if (cancelled) return;
        setError(getErrorMessage(err, "Mesajlar yüklenemedi."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [page, filter, reloadKey]);

  const toggleRead = async (row) => {
    try {
      await adminContactApi.markRead(row.id, !row.isRead); // PATCH { isRead }
      setSelected((s) => (s && s.id === row.id ? { ...s, isRead: !row.isRead } : s));
      setReloadKey((k) => k + 1);
      refreshUnread?.();
    } catch (err) {
      setError(getErrorMessage(err, "Güncellenemedi."));
    }
  };

  // window.confirm yerine ConfirmDialog: önce onay, sonra silme
  const handleDelete = async () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setDeleting(true);
    try {
      await adminContactApi.remove(id);
      setSelected((s) => (s && s.id === id ? null : s));
      setPendingDelete(null);
      setReloadKey((k) => k + 1);
      refreshUnread?.();
    } catch (err) {
      setPendingDelete(null);
      setError(getErrorMessage(err, "Silinemedi."));
    } finally {
      setDeleting(false);
    }
  };

  // Arama mevcut sayfadaki mesajlar üzerinde çalışır
  const q = search.trim().toLowerCase();
  const visible = items.filter(
    (m) =>
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q)
  );

  const listPanel = (
    <section
      aria-label="Mesaj listesi"
      className={`lg:col-span-5 xl:col-span-4 border border-outline-variant bg-brand-surface flex flex-col lg:max-h-[calc(100vh-10rem)] lg:sticky lg:top-24 ${
        selected ? "hidden lg:flex" : "flex"
      }`}
    >
      <div className="p-4 border-b border-outline-variant bg-brand-surface-alt flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-mono text-label-mono-xs text-outline tracking-wider">// FİLTRELER</h2>
          {typeof unreadCount === "number" ? (
            <span className="font-mono text-label-mono-xs text-brand-accent font-semibold">[ {unreadCount} OKUNMAMIŞ ]</span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Duruma göre filtrele">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(f.key);
                  setPage(1);
                  setSelected(null);
                }}
                className={`px-2.5 py-1 min-h-11 sm:min-h-9 font-mono text-label-mono border flex items-center gap-1.5 transition-colors ${
                  active
                    ? "bg-surface-container text-brand-accent border-brand-accent cyber-glow"
                    : "text-outline border-outline-variant hover:border-brand-accent hover:text-brand-accent"
                }`}
              >
                {active ? <span aria-hidden="true" className="w-1.5 h-1.5 bg-brand-accent"></span> : null}
                {f.label}
                {active ? ` (${total})` : ""}
              </button>
            );
          })}
        </div>
        <div className="relative">
          <label htmlFor="message-search" className="sr-only">
            Mesajlarda ara
          </label>
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]" />
          <input
            id="message-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Gönderen, e-posta veya konu ara..."
            className={searchInput}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-brand-border-subtle min-h-40">
        {loading ? (
          <div className="p-4 space-y-4" aria-hidden="true">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="space-y-2 animate-pulse">
                <div className="h-3.5 bg-surface-container w-3/4"></div>
                <div className="h-2.5 bg-surface-container-high w-1/2"></div>
                <div className="h-3 bg-surface-container w-full"></div>
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <p className="p-6 text-center font-mono text-label-mono text-outline">// Mesaj yok.</p>
        ) : (
          <ul>
            {visible.map((m) => {
              const active = selected?.id === m.id;
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(m)}
                    aria-current={active ? "true" : undefined}
                    className={`w-full text-left p-4 border-l-4 transition-colors ${
                      active
                        ? "bg-brand-surface-alt border-brand-accent"
                        : `border-transparent hover:bg-brand-surface-alt hover:border-outline ${m.isRead ? "opacity-75 hover:opacity-100" : ""}`
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`w-2 h-2 shrink-0 rounded-full ${m.isRead ? "border border-outline" : "bg-brand-accent shadow-[0_0_6px_#00f0ff]"}`}
                        ></span>
                        <span className="font-display text-sm text-on-surface font-semibold truncate">{m.name}</span>
                        <span className="sr-only">{m.isRead ? "(okundu)" : "(okunmadı)"}</span>
                      </span>
                      <span className={`font-mono text-label-mono-xs shrink-0 ${active ? "text-brand-accent" : "text-outline"}`}>
                        {formatDateTr(m.createdAt)}
                      </span>
                    </div>
                    <div className="font-mono text-label-mono-xs text-outline mb-1.5 truncate">{m.email}</div>
                    <div
                      className={`font-mono text-label-mono font-semibold truncate mb-1 ${
                        active ? "text-brand-accent" : m.isRead ? "text-on-surface-variant" : "text-on-surface"
                      }`}
                    >
                      {m.subject}
                    </div>
                    <p className="text-body-sm text-outline line-clamp-2">{m.message}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="p-3 border-t border-outline-variant bg-brand-black flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-between gap-3">
        <span className="font-mono text-label-mono-xs text-outline">
          TOPLAM: {total} // SAYFA {page}/{Math.max(pages, 1)}
        </span>
        <Pagination
          page={page}
          pages={pages}
          onChange={(p) => {
            setPage(p);
            setSelected(null);
          }}
          prevLabel="Önceki sayfa"
          nextLabel="Sonraki sayfa"
          navLabel="Sayfalama"
        />
      </div>
    </section>
  );

  const detailPanel = selected ? (
    <section aria-label="Mesaj detayı" className="lg:col-span-7 xl:col-span-8 border border-outline-variant bg-brand-black flex flex-col">
      <div className="p-4 md:p-6 border-b border-outline-variant bg-brand-surface">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="lg:hidden mb-4 min-h-11 inline-flex items-center gap-1 font-mono text-label-mono text-on-surface-variant hover:text-brand-accent"
        >
          <Icon name="arrow_back" className="text-[16px]" /> Listeye dön
        </button>
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 shrink-0 border border-brand-accent bg-surface-container flex items-center justify-center text-brand-accent font-display text-headline-md relative">
              {initials(selected.name) || "?"}
              {!selected.isRead ? <span aria-hidden="true" className="absolute -bottom-1 -right-1 w-3 h-3 bg-brand-accent"></span> : null}
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-headline-md text-on-surface truncate">{selected.name}</h2>
                <span
                  className={`px-2 py-0.5 border font-mono text-label-mono-xs ${
                    selected.isRead ? "border-outline-variant text-outline" : "border-brand-accent text-brand-accent bg-brand-accent/10"
                  }`}
                >
                  {selected.isRead ? "OKUNDU" : "OKUNMADI"}
                </span>
              </div>
              <span className="font-mono text-label-mono text-on-surface-variant select-all break-all">{selected.email}</span>
              <span className="font-mono text-label-mono-xs text-outline mt-1">TARİH: {formatDateTimeTr(selected.createdAt)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleRead(selected)}
              className="px-3 py-2 min-h-11 border border-outline-variant bg-brand-surface-alt text-on-surface font-mono text-label-mono hover:border-brand-accent hover:text-brand-accent flex items-center gap-1.5 transition-colors"
            >
              <Icon name={selected.isRead ? "mark_email_unread" : "check"} className="text-[16px] text-brand-accent" />
              <span>{selected.isRead ? "Okunmadı yap" : "Okundu yap"}</span>
            </button>
            <a
              href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
              className="px-3 py-2 min-h-11 bg-brand-accent text-brand-black font-mono text-label-mono font-bold hover:brightness-110 flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(0,240,255,0.3)]"
            >
              <Icon name="reply" className="text-[16px]" />
              <span>Yanıtla</span>
            </a>
            <button
              type="button"
              onClick={() => setPendingDelete({ id: selected.id, subject: selected.subject })}
              className="px-3 py-2 min-h-11 border border-error text-error bg-error-container/15 font-mono text-label-mono hover:bg-error hover:text-on-error flex items-center gap-1.5 transition-colors"
            >
              <Icon name="delete" className="text-[16px]" />
              <span>Sil</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-4 md:mx-6 mt-6 p-4 border border-outline-variant bg-brand-surface-alt relative">
        <span className="absolute -top-2.5 left-4 px-2 bg-brand-surface-alt border border-outline-variant font-mono text-label-mono-xs text-brand-accent">
          KONU
        </span>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="text-brand-accent font-mono text-title-tech">&gt;&gt;</span>
          <span className="font-display text-headline-sm text-on-surface break-words">{selected.subject}</span>
        </div>
      </div>

      <div className="p-4 md:p-6">
        <div className="p-5 md:p-8 border border-outline-variant bg-brand-surface relative">
          <span className="absolute top-0 right-0 border-l border-b border-brand-accent px-3 py-1 font-mono text-label-mono-xs text-brand-accent bg-brand-black">
            HAM METİN
          </span>
          <p className="text-body-lg text-on-surface leading-relaxed whitespace-pre-line break-words pt-4">{selected.message}</p>
        </div>
      </div>
    </section>
  ) : (
    <section
      aria-label="Mesaj detayı"
      className="hidden lg:flex lg:col-span-7 xl:col-span-8 border border-dashed border-outline-variant bg-brand-black/60 items-center justify-center min-h-80"
    >
      <div className="text-center space-y-3 p-6">
        <Icon name="mark_email_read" className="text-[40px] text-outline" />
        <p className="font-mono text-label-mono text-outline">// Görüntülemek için soldan bir mesaj seçin.</p>
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        {listPanel}
        {detailPanel}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Mesajı silmek istediğinize emin misiniz?"
        confirmLabel="Evet, Mesajı Sil"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      >
        <p>
          <span className="text-brand-accent font-mono font-semibold">&apos;{pendingDelete?.subject}&apos;</span> konulu mesaj kalıcı
          olarak silinecek. Bu işlem geri alınamaz.
        </p>
      </ConfirmDialog>
    </div>
  );
};

export default ContactMessages;
