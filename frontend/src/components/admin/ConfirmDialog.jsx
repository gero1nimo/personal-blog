import { useEffect, useRef } from "react";
import Icon from "../ui/Icon";

// Silme onayı modalı (window.confirm yerine). open=false iken hiçbir şey çizmez.
const ConfirmDialog = ({
  open,
  title,
  children,
  confirmLabel = "Evet, Sil",
  cancelLabel = "İptal Et",
  busy = false,
  onConfirm,
  onCancel,
}) => {
  const cancelRef = useRef(null);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  });

  // Açılınca odak "İptal" butonuna gelir; Escape ile kapanır
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    cancelRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onCancelRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div aria-hidden="true" onClick={onCancel} className="absolute inset-0 bg-brand-black/80 backdrop-blur-xs"></div>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-body"
        className="relative w-full max-w-xl bg-surface-container border-2 border-error/80 shadow-2xl"
      >
        <div className="bg-error-container/30 border-b border-error/40 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-error font-mono text-label-mono-xs">
            <Icon name="warning" className="text-[16px]" />
            <span>KRİTİK İŞLEM</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Kapat"
            className="w-9 h-9 flex items-center justify-center text-outline hover:text-on-surface"
          >
            <Icon name="close" className="text-[18px]" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <h2 id="confirm-title" className="font-display text-headline-sm text-on-surface uppercase">
              {title}
            </h2>
            <div className="w-12 h-0.5 bg-error mt-2"></div>
          </div>
          <div
            id="confirm-body"
            className="bg-surface-container-lowest border border-outline-variant p-3.5 text-body-md text-on-surface-variant"
          >
            {children}
          </div>
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-3 border-t border-outline-variant">
            <button
              ref={cancelRef}
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 min-h-11 border border-outline-variant bg-surface-container-low text-on-surface font-mono text-label-mono hover:border-outline hover:text-brand-accent transition-colors"
            >
              [ {cancelLabel} ]
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className="px-6 py-2.5 min-h-11 bg-error-container border border-error text-error hover:bg-error hover:text-on-error font-mono text-label-mono font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Icon name="delete_forever" className="text-[18px]" />
              <span>{busy ? "Siliniyor..." : confirmLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
