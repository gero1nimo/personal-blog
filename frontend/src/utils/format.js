// Tarih ve metin yardımcıları: sayfalarda tekrar eden küçük fonksiyonlar tek yerde.

// ISO tarih -> "Dec 15, 2024" (public) / "15 Ara 2024" (admin)
export const formatDate = (iso, locale = 'en-US') => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
};

export const formatDateTr = (iso) => formatDate(iso, 'tr-TR');

// Admin detayları için tarih + saat
export const formatDateTimeTr = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
};

// "2026-10-01" -> "Oct 2026". Saat dilimi gün kaydırmasın diye UTC'de biçimlenir.
const formatMonth = (isoDate) =>
  new Date(isoDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' });

// Deneyim/eğitim dönemi: "Oct 2026 - Dec 2026"; bitiş boşsa "Oct 2026 - Present"
export const formatPeriod = ({ startDate, endDate }) => {
  const start = formatMonth(startDate);
  const end = endDate ? formatMonth(endDate) : 'Present';
  return start === end ? start : `${start} - ${end}`;
};

// "FastAPI" -> "FA", "Kubernetes" -> "KUB": beceri kartlarındaki kısa rozet metni
export const abbreviate = (text = '') => {
  const words = text.replace(/[^\p{L}\p{N}+#\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
};

// Ad soyaddan baş harfler: "Mehmet Akif" -> "MA"
export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

// Slug önizlemesi (yalnızca gösterim için; gerçek slug'ı backend üretir).
const TR_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
export const slugify = (text = '') =>
  text
    .toLowerCase()
    .replace(/[çğıöşü]/g, (ch) => TR_MAP[ch])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Sıra numarasını "0x01" biçiminde gösterir (kart başlık şeridi için)
export const hexIndex = (n) => `0x${n.toString(16).toUpperCase().padStart(2, '0')}`;
