import { useEffect } from 'react';

// Varsayılanlar index.html'den bir kez okunur (modül, ilk render'dan önce yüklenir); metin burada tekrarlanmaz.
const descriptionTag = document.querySelector('meta[name="description"]');
const DEFAULT_TITLE = document.title;
const DEFAULT_DESCRIPTION = descriptionTag?.content ?? '';
const SITE_NAME = DEFAULT_TITLE.split(' | ')[0];

const MAX_DESCRIPTION = 160; // arama sonuçlarında yaklaşık bu kadarı görünür

const shorten = (text) => {
  if (text.length <= MAX_DESCRIPTION) return text;
  return `${text.slice(0, MAX_DESCRIPTION - 1).replace(/\s+\S*$/, '')}…`;
};

// Sekme başlığını ve meta açıklamasını sayfaya göre ayarlar, sayfadan çıkınca varsayılana döndürür.
// title boşsa (ör. yazı yüklenirken) varsayılan başlık kalır. noIndex: arama motorları sayfayı listelemesin.
const usePageMeta = ({ title, description, noIndex = false }) => {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;
    descriptionTag?.setAttribute('content', description ? shorten(description) : DEFAULT_DESCRIPTION);

    return () => {
      document.title = DEFAULT_TITLE;
      descriptionTag?.setAttribute('content', DEFAULT_DESCRIPTION);
    };
  }, [title, description]);

  useEffect(() => {
    if (!noIndex) return undefined;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.append(robots);
    return () => robots.remove();
  }, [noIndex]);
};

export default usePageMeta;
