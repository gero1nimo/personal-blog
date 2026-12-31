import { createContext, useContext } from 'react';

export const ProfileContext = createContext(null);

// Public sayfalarda profil bilgisi. ProfileProvider içinde her zaman doludur.
export const useProfile = () => useContext(ProfileContext);
