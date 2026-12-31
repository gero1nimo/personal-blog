import { useEffect, useState } from "react";
import { adminEducationsApi, adminExperiencesApi, getErrorMessage, profileApi } from "../../services/api";
import ProfileForm from "../../components/admin/ProfileForm";
import TimelineManager from "../../components/admin/TimelineManager";
import { Alert, LoadingState } from "../../components/ui/States";
import { FALLBACK_PROFILE } from "../../data/profile";

const EXPERIENCE_FIELDS = [
  { name: "company", label: "Şirket" },
  { name: "role", label: "Pozisyon" },
];
const EDUCATION_FIELDS = [
  { name: "school", label: "Okul" },
  { name: "degree", label: "Bölüm / Derece" },
];

// CV'deki hazır kayıtlardan, aynı kurum ya da aynı unvanla eklenmiş olanları eler
const notYetAdded = (defaults, items, fields) =>
  defaults.filter((d) => !items.some((item) => fields.some(({ name }) => item[name] === d[name])));

const ProfileManager = () => {
  const [profile, setProfile] = useState(null); // null: veritabanında profil yok
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await profileApi.get();
        if (cancelled) return;
        setProfile(data);
        setError("");
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, "Profil yüklenemedi."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  if (loading) return <LoadingState label="YÜKLENİYOR" />;
  // Profil okunamadıysa formu hiç açma: yedek bilgilerle kaydedip gerçek profilin üstüne yazılmasın
  if (error && !profile) return <Alert tone="error">{error}</Alert>;

  return (
    <div className="space-y-6">
      {error ? <Alert tone="error">{error}</Alert> : null}

      <ProfileForm initial={profile ?? FALLBACK_PROFILE} isNew={!profile} onReload={reload} />

      {/* Deneyim ve eğitim listeleri profil cevabıyla geldiği için önce profil kaydedilmeli */}
      {profile ? (
        <>
          <TimelineManager
            icon="work"
            title="Deneyimler"
            addLabel="Deneyim ekle"
            fields={EXPERIENCE_FIELDS}
            items={profile.experiences}
            suggestions={notYetAdded(FALLBACK_PROFILE.experiences, profile.experiences, EXPERIENCE_FIELDS)}
            api={adminExperiencesApi}
            onChanged={reload}
          />
          <TimelineManager
            icon="school"
            title="Eğitim"
            addLabel="Eğitim ekle"
            fields={EDUCATION_FIELDS}
            items={profile.educations}
            suggestions={notYetAdded(FALLBACK_PROFILE.educations, profile.educations, EDUCATION_FIELDS)}
            api={adminEducationsApi}
            onChanged={reload}
          />
        </>
      ) : (
        <Alert tone="info">Deneyim ve eğitim bölümleri, yukarıdaki profili ilk kez kaydettikten sonra burada açılır.</Alert>
      )}
    </div>
  );
};

export default ProfileManager;
