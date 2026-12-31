import { useState } from "react";
import { adminProfileApi, getErrorMessage, mediaApi } from "../../services/api";
import { AdminPanel, TagInput, Toggle } from "./FormControls";
import Button from "../ui/Button";
import FormField from "../ui/FormField";
import { Alert } from "../ui/States";
import { boxedInput } from "../ui/fieldStyles";
import { slugify } from "../../utils/format";

const TEXT_FIELDS = ["name", "role", "tagline", "bio", "email", "location", "availability"]; // zorunlu
const OPTIONAL_FIELDS = ["githubUrl", "linkedinUrl", "profileImage", "resumeUrl"]; // boşsa null gider
const EMPTY_GROUP = { key: "", title: "", description: "", skills: [] };
const EMPTY_CERTIFICATE = { name: "", issuer: "", date: "", url: "" };

const toForm = (profile) => ({
  ...Object.fromEntries([...TEXT_FIELDS, ...OPTIONAL_FIELDS].map((f) => [f, profile[f] ?? ""])),
  availableForHire: profile.availableForHire,
  skillGroups: profile.skillGroups,
  certificates: profile.certificates.map((c) => ({ ...c, url: c.url ?? "" })),
});

// PUT bütün profili değiştirir ve backend tanımadığı alanı reddeder: yalnızca şemadaki alanlar gönderilir.
const toPayload = (form) => ({
  ...Object.fromEntries(TEXT_FIELDS.map((f) => [f, form[f].trim()])),
  ...Object.fromEntries(OPTIONAL_FIELDS.map((f) => [f, form[f].trim() || null])),
  availableForHire: form.availableForHire,
  skillGroups: form.skillGroups.map((g) => ({ ...g, key: g.key || slugify(g.title) })),
  certificates: form.certificates.map((c) => ({ ...c, url: c.url.trim() || null })),
});

const ProfileForm = ({ initial, isNew, onSaved }) => {
  const [form, setForm] = useState(() => toForm(initial));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const setField = (name, value) => {
    setSaved(false);
    setForm((f) => ({ ...f, [name]: value }));
  };
  const setItem = (list, index, patch) =>
    setField(list, form[list].map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const removeItem = (list, index) => setField(list, form[list].filter((_, i) => i !== index));

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // aynı dosya yeniden seçilebilsin
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      setField("profileImage", (await mediaApi.upload(file)).url);
    } catch (err) {
      setError(getErrorMessage(err, "Fotoğraf yüklenemedi."));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await adminProfileApi.save(toPayload(form));
      setSaved(true);
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err, "Profil kaydedilemedi."));
    } finally {
      setSaving(false);
    }
  };

  // Tek satırlık metin alanı
  const text = (name, label, props = {}) => (
    <FormField id={`profile-${name}`} label={label} required={TEXT_FIELDS.includes(name)}>
      <input
        id={`profile-${name}`}
        type="text"
        value={form[name]}
        onChange={(e) => setField(name, e.target.value)}
        required={TEXT_FIELDS.includes(name)}
        className={boxedInput()}
        {...props}
      />
    </FormField>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {isNew ? (
        <Alert tone="info">
          Veritabanında henüz profil yok. Form, sitede şu an görünen bilgilerle dolduruldu; kontrol edip kaydet.
        </Alert>
      ) : null}

      <AdminPanel icon="badge" title="Kimlik">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {text("name", "Ad Soyad")}
          {text("role", "Unvan")}
          <div className="md:col-span-2">{text("tagline", "Slogan (adın altındaki satır)")}</div>
          <FormField id="profile-bio" label="Hakkımda" required className="md:col-span-2" hint={`${form.bio.length} / 4096`}>
            <textarea
              id="profile-bio"
              rows={6}
              maxLength={4096}
              value={form.bio}
              onChange={(e) => setField("bio", e.target.value)}
              required
              className={`${boxedInput()} resize-y`}
            />
          </FormField>
        </div>
      </AdminPanel>

      <AdminPanel icon="contact_mail" title="İletişim & Durum">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {text("email", "E-posta", { type: "email", maxLength: 100 })}
          {text("location", "Konum")}
          {text("githubUrl", "GitHub", { type: "url", placeholder: "https://github.com/..." })}
          {text("linkedinUrl", "LinkedIn", { type: "url", placeholder: "https://www.linkedin.com/in/..." })}
          {text("availability", "Müsaitlik yazısı")}
          <Toggle
            id="profile-available"
            checked={form.availableForHire}
            onChange={(v) => setField("availableForHire", v)}
            label="İş tekliflerine açık"
            description={form.availableForHire ? "Müsaitlik yazısı görünür" : '"Currently unavailable" görünür'}
          />
        </div>
      </AdminPanel>

      <AdminPanel icon="image" title="Fotoğraf & CV">
        <div className="flex flex-col sm:flex-row gap-4">
          {form.profileImage ? (
            <img
              src={form.profileImage}
              alt="Profil fotoğrafı önizlemesi"
              className="w-32 h-32 object-cover border border-outline-variant shrink-0"
            />
          ) : null}
          <div className="flex-1 min-w-0 space-y-4">
            {text("profileImage", "Fotoğraf adresi", { placeholder: "https://... ya da /profile.webp" })}
            <label className="inline-flex items-center min-h-11 px-4 border border-outline-variant font-mono text-label-mono text-on-surface-variant cursor-pointer hover:border-brand-accent hover:text-brand-accent focus-within:border-brand-accent">
              {uploading ? "Yükleniyor..." : "Yeni fotoğraf yükle"}
              <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="sr-only" />
            </label>
            {text("resumeUrl", "CV (PDF) adresi", { type: "url", placeholder: "Boşsa sitede indirme butonu görünmez" })}
          </div>
        </div>
      </AdminPanel>

      <AdminPanel icon="code" title="Beceri Grupları" meta={`${form.skillGroups.length} GRUP`}>
        <div className="space-y-4">
          {form.skillGroups.map((group, i) => (
            <fieldset key={i} className="border border-outline-variant p-4 space-y-4">
              <legend className="px-2 font-mono text-label-mono-xs text-outline">GRUP {i + 1}</legend>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField id={`group-${i}-title`} label="Başlık" required>
                  <input
                    id={`group-${i}-title`}
                    value={group.title}
                    onChange={(e) => setItem("skillGroups", i, { title: e.target.value })}
                    required
                    className={boxedInput()}
                  />
                </FormField>
                <FormField id={`group-${i}-description`} label="Açıklama">
                  <input
                    id={`group-${i}-description`}
                    value={group.description}
                    onChange={(e) => setItem("skillGroups", i, { description: e.target.value })}
                    className={boxedInput()}
                  />
                </FormField>
              </div>
              <label htmlFor={`group-${i}-skills`} className="sr-only">
                Beceri ekle
              </label>
              <TagInput
                id={`group-${i}-skills`}
                value={group.skills}
                onChange={(skills) => setItem("skillGroups", i, { skills })}
                placeholder="Beceri ekle ve Enter'a bas..."
              />
              <Button variant="danger" size="sm" icon="delete" onClick={() => removeItem("skillGroups", i)}>
                Grubu kaldır
              </Button>
            </fieldset>
          ))}
          <Button variant="outline" size="sm" icon="add" onClick={() => setField("skillGroups", [...form.skillGroups, EMPTY_GROUP])}>
            Grup ekle
          </Button>
        </div>
      </AdminPanel>

      <AdminPanel icon="workspace_premium" title="Sertifikalar" meta={`${form.certificates.length} KAYIT`}>
        <div className="space-y-4">
          {form.certificates.map((cert, i) => (
            <fieldset key={i} className="border border-outline-variant p-4 space-y-4">
              <legend className="px-2 font-mono text-label-mono-xs text-outline">SERTİFİKA {i + 1}</legend>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: "name", label: "Ad", required: true },
                  { name: "issuer", label: "Veren kurum", required: true },
                  { name: "date", label: "Tarih", required: true, placeholder: "Nov 2024" },
                  { name: "url", label: "Doğrulama bağlantısı", type: "url", placeholder: "https://..." },
                ].map(({ name, label, required = false, type = "text", placeholder }) => (
                  <FormField key={name} id={`cert-${i}-${name}`} label={label} required={required}>
                    <input
                      id={`cert-${i}-${name}`}
                      type={type}
                      value={cert[name]}
                      onChange={(e) => setItem("certificates", i, { [name]: e.target.value })}
                      required={required}
                      placeholder={placeholder}
                      className={boxedInput()}
                    />
                  </FormField>
                ))}
              </div>
              <Button variant="danger" size="sm" icon="delete" onClick={() => removeItem("certificates", i)}>
                Sertifikayı kaldır
              </Button>
            </fieldset>
          ))}
          <Button
            variant="outline"
            size="sm"
            icon="add"
            onClick={() => setField("certificates", [...form.certificates, EMPTY_CERTIFICATE])}
          >
            Sertifika ekle
          </Button>
        </div>
      </AdminPanel>

      <div className="sticky bottom-4 z-20 bg-surface-container-low border border-outline-variant shadow-2xl p-3 md:p-4 flex flex-wrap items-center justify-end gap-3">
        {error ? <Alert tone="error" className="flex-1 min-w-60">{error}</Alert> : null}
        {saved ? <Alert tone="success" className="flex-1 min-w-60">Profil kaydedildi.</Alert> : null}
        <Button type="submit" icon="save" disabled={saving || uploading}>
          {saving ? "Kaydediliyor..." : "Profili kaydet"}
        </Button>
      </div>
    </form>
  );
};

export default ProfileForm;
