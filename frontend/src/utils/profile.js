// Profil gösterimiyle ilgili küçük yardımcılar

// "Mehmet Akif Ayzit" -> { firstName: "Mehmet Akif", lastName: "Ayzit" }
export const splitName = (name) => {
  const words = name.split(/\s+/);
  if (words.length < 2) return { firstName: name, lastName: '' };
  return { firstName: words.slice(0, -1).join(' '), lastName: words.at(-1) };
};

export const availabilityLabel = (profile) =>
  profile.availableForHire ? profile.availability : 'Currently unavailable';

// Backend başlangıç tarihine göre yeniden eskiye sıralar; devam edenleri en üste alır, kalan sırayı korur.
export const ongoingFirst = (items) => [...items].sort((a, b) => Boolean(a.endDate) - Boolean(b.endDate));
