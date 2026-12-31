import { useState } from "react";
import { getErrorMessage } from "../../services/api";
import { AdminPanel } from "./FormControls";
import ConfirmDialog from "./ConfirmDialog";
import Button from "../ui/Button";
import FormField from "../ui/FormField";
import { Alert } from "../ui/States";
import { boxedInput } from "../ui/fieldStyles";
import { formatPeriod } from "../../utils/format";
import { ongoingFirst } from "../../utils/profile";

// Deneyim ve eğitim aynı ekranı kullanır; yalnızca iki metin alanının adı ve etiketi değişir.
// fields: [{ name, label }, { name, label }]
// suggestions: sitede sabit duran ve henüz veritabanına eklenmemiş kayıtlar
const TimelineManager = ({ icon, title, addLabel, fields, items, suggestions, api, onChanged }) => {
  const [form, setForm] = useState(null); // null: düzenleyici kapalı
  const [editingId, setEditingId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [org, position] = fields;
  const idPrefix = `timeline-${org.name}`;
  // Ekran okuyucu, satırdaki düğmelerin hangi kayda ait olduğunu bu adla duyar
  const itemName = (item) => `${item[org.name]}, ${item[position.name]}`;
  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const open = (item = {}) => {
    setError("");
    setEditingId(item.id ?? null);
    setForm(
      Object.fromEntries([org.name, position.name, "startDate", "endDate", "description"].map((f) => [f, item[f] ?? ""]))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.endDate && form.endDate < form.startDate) {
      setError("Bitiş tarihi başlangıçtan önce olamaz.");
      return;
    }
    setBusy(true);
    setError("");
    const payload = { ...form, endDate: form.endDate || null }; // boş bitiş: devam ediyor
    try {
      await (editingId == null ? api.create(payload) : api.update(editingId, payload));
      setForm(null);
      onChanged();
    } catch (err) {
      setError(getErrorMessage(err, "Kaydedilemedi."));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    setError("");
    try {
      await api.remove(pendingDelete.id);
      onChanged();
    } catch (err) {
      setError(getErrorMessage(err, "Silinemedi."));
    } finally {
      setPendingDelete(null);
      setBusy(false);
    }
  };

  return (
    <AdminPanel icon={icon} title={title} meta={`${items.length} KAYIT`}>
      {error ? <Alert tone="error" className="mb-4">{error}</Alert> : null}

      {form ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(({ name, label }) => (
              <FormField key={name} id={`${idPrefix}-${name}`} label={label} required>
                <input
                  id={`${idPrefix}-${name}`}
                  value={form[name]}
                  onChange={(e) => setField(name, e.target.value)}
                  required
                  className={boxedInput()}
                />
              </FormField>
            ))}
            <FormField id={`${idPrefix}-start`} label="Başlangıç" required hint="Sitede yalnızca ay ve yıl görünür.">
              <input
                id={`${idPrefix}-start`}
                type="date"
                value={form.startDate}
                onChange={(e) => setField("startDate", e.target.value)}
                required
                className={`${boxedInput()} scheme-dark`}
              />
            </FormField>
            <FormField id={`${idPrefix}-end`} label="Bitiş" hint="Devam ediyorsa boş bırak.">
              <input
                id={`${idPrefix}-end`}
                type="date"
                value={form.endDate}
                onChange={(e) => setField("endDate", e.target.value)}
                className={`${boxedInput()} scheme-dark`}
              />
            </FormField>
          </div>
          <FormField id={`${idPrefix}-description`} label="Açıklama" required>
            <textarea
              id={`${idPrefix}-description`}
              rows={5}
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              required
              className={`${boxedInput()} resize-y`}
            />
          </FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => { setForm(null); setError(""); }}>
              İptal
            </Button>
            <Button type="submit" icon="save" disabled={busy}>
              {busy ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {items.length > 0 ? (
            <ul className="divide-y divide-outline-variant/60 border border-outline-variant">
              {ongoingFirst(items).map((item) => (
                <li key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-headline-sm text-on-surface">{item[position.name]}</p>
                    <p className="font-mono text-label-mono text-outline">
                      {item[org.name]} · <span className="text-brand-accent">{formatPeriod(item)}</span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" icon="edit" aria-label={`Düzenle: ${itemName(item)}`} onClick={() => open(item)}>
                      Düzenle
                    </Button>
                    <Button variant="danger" size="sm" icon="delete" aria-label={`Sil: ${itemName(item)}`} onClick={() => setPendingDelete(item)}>
                      Sil
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-mono text-label-mono text-outline">Henüz kayıt yok; bu bölüm sitede görünmez.</p>
          )}

          <Button variant="outline" size="sm" icon="add" onClick={() => open()}>
            {addLabel}
          </Button>

          {suggestions.length > 0 ? (
            <div className="pt-4 border-t border-outline-variant/60 space-y-2">
              <p className="font-mono text-label-mono-xs text-outline">
                CV&apos;nden hazır kayıtlar. Tıklayınca form dolu açılır, kontrol edip kaydedersin:
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <Button key={s[org.name]} variant="outline" size="sm" icon="playlist_add" onClick={() => open(s)}>
                    {s[org.name]}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Kaydı silmek istediğine emin misin?"
        busy={busy}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      >
        <p>
          <span className="text-brand-accent font-mono font-semibold">{pendingDelete?.[org.name]}</span> kaydı kalıcı olarak
          silinecek.
        </p>
      </ConfirmDialog>
    </AdminPanel>
  );
};

export default TimelineManager;
