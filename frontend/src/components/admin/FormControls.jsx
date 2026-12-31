import { useState } from "react";
import Icon from "../ui/Icon";

// Kare cyan anahtar (switch). Gerçek bir checkbox üzerine kurulu: klavye ve ekran okuyucu uyumlu.
export const Toggle = ({ id, checked, onChange, label, description }) => (
  <label htmlFor={id} className="p-3 bg-surface-container border border-outline-variant flex items-center justify-between gap-4 cursor-pointer min-h-14">
    <span>
      <span className="block font-mono text-label-mono font-bold text-on-surface">{label}</span>
      {description ? (
        <span className={`block font-mono text-label-mono-xs ${checked ? "text-brand-accent" : "text-outline"}`}>
          {description}
        </span>
      ) : null}
    </span>
    <span className="relative shrink-0">
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="w-12 h-6 p-0.5 flex items-center border border-outline-variant bg-surface-container-lowest transition-all peer-checked:border-brand-accent peer-checked:justify-end peer-checked:shadow-[0_0_8px_rgba(0,240,255,0.4)] peer-focus-visible:outline-2 peer-focus-visible:outline-brand-accent peer-focus-visible:outline-offset-2"
      >
        <span className={`w-5 h-5 inline-block ${checked ? "bg-brand-accent" : "bg-outline-variant"}`}></span>
      </span>
    </span>
  </label>
);

// Çip tabanlı etiket girdisi. value: string[], onChange(string[])
export const TagInput = ({ id, value, onChange, placeholder = "Etiket ekle ve Enter'a bas...", suggestions = [] }) => {
  const [draft, setDraft] = useState("");

  const add = (raw) => {
    const tag = raw.replace(/,/g, " ").trim();
    if (!tag) return;
    if (!value.some((t) => t.toLowerCase() === tag.toLowerCase())) onChange([...value, tag]);
    setDraft("");
  };

  const remove = (tag) => onChange(value.filter((t) => t !== tag));

  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(draft);
    } else if (e.key === "Backspace" && !draft && value.length > 0) {
      remove(value[value.length - 1]);
    }
  };

  const freeSuggestions = suggestions.filter((s) => !value.some((t) => t.toLowerCase() === s.toLowerCase())).slice(0, 8);

  return (
    <div className="space-y-3">
      <div className="flex items-center border border-brand-border bg-brand-black focus-within:border-brand-accent focus-within:shadow-[0_0_12px_rgba(0,240,255,0.25)] transition-colors">
        <span aria-hidden="true" className="font-mono text-outline px-2.5">
          #
        </span>
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="flex-1 min-w-0 bg-transparent text-brand-ink font-mono text-label-mono py-2.5 px-1 focus:outline-none placeholder:text-brand-text-muted"
        />
        <button
          type="button"
          onClick={() => add(draft)}
          className="px-3 min-h-11 text-brand-accent border-l border-brand-border hover:bg-surface-container font-mono text-label-mono-xs font-bold"
        >
          + EKLE
        </button>
      </div>

      {value.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Seçili etiketler">
          {value.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1.5 pl-2.5 bg-surface-container border border-brand-accent/40 text-brand-accent font-mono text-label-mono"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => remove(tag)}
                aria-label={`${tag} etiketini kaldır`}
                className="w-8 h-8 flex items-center justify-center hover:text-error transition-colors"
              >
                <Icon name="close" className="text-[14px]" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {freeSuggestions.length > 0 ? (
        <div className="pt-3 border-t border-outline-variant/50">
          <span className="font-mono text-label-mono-xs text-outline block mb-2">KULLANILAN ETİKETLER:</span>
          <div className="flex flex-wrap gap-1.5">
            {freeSuggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => add(s)}
                className="px-2 py-1 min-h-8 bg-surface-container-lowest border border-outline-variant text-outline hover:text-brand-accent hover:border-brand-accent font-mono text-label-mono-xs transition-colors"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

// Admin formlarındaki başlık şeritli panel
export const AdminPanel = ({ icon, title, meta, children, className = "" }) => (
  <section className={`bg-surface-container-low border border-outline-variant p-4 md:p-5 relative ${className}`}>
    <div className="flex items-center justify-between gap-3 border-b border-outline-variant/60 pb-3 mb-4">
      <div className="flex items-center gap-2 min-w-0">
        {icon ? <Icon name={icon} className="text-[18px] text-brand-accent" /> : null}
        <h2 className="font-mono text-label-mono font-bold text-on-surface uppercase tracking-wider truncate">{title}</h2>
      </div>
      {meta ? <span className="font-mono text-label-mono-xs text-outline shrink-0">{meta}</span> : null}
    </div>
    {children}
  </section>
);
