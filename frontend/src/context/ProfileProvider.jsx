import { useEffect, useState } from 'react';
import { ProfileContext } from './profile';
import { profileApi } from '../services/api';
import { FALLBACK_PROFILE } from '../data/profile';
import { LoadingState } from '../components/ui/States';

// Profili bir kez çeker ve bütün public sayfalara dağıtır. Profil girilmemişse ya da istek başarısızsa
// yedek profile düşer. Cevap gelene kadar sayfa çizilmez ki önce eski, sonra yeni bilgi görünmesin.
const ProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      let data = null;
      try {
        data = await profileApi.get();
      } catch (error) {
        console.error('Failed to fetch profile:', error);
      }
      if (!cancelled) setProfile(data ?? FALLBACK_PROFILE);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!profile) {
    return (
      <div className="min-h-screen bg-brand-black grid-bg flex items-center justify-center">
        <LoadingState />
      </div>
    );
  }

  return <ProfileContext.Provider value={profile}>{children}</ProfileContext.Provider>;
};

export default ProfileProvider;
