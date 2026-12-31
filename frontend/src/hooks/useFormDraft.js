import { useEffect, useState } from "react";
import { isSessionRedirecting } from "../services/api";

// Kaydedilmemiş form değişikliklerini korur:
//  - değişiklikleri sessionStorage'a taslak olarak yazar, forma dönünce geri yükler
//  - kaydedilmemiş değişiklik varken sekme kapatma/yenilemede tarayıcı uyarısı çıkarır
//  - kullanıcı yazarken sunucudaki kayıt başka yerden değiştiyse bunu bildirir (hasConflict)

const PREFIX = "admin-draft:";
const VERSION = 1; // taslak biçimi değişirse artır: eski taslaklar yok sayılır

// sessionStorage kapalı ya da dolu olabilir; taslak yazılamasa da form çalışmaya devam eder
const readDraft = (key, isValid) => {
  try {
    const draft = JSON.parse(sessionStorage.getItem(PREFIX + key));
    return draft?.version === VERSION && isValid(draft.value) ? draft : null;
  } catch {
    return null;
  }
};

const writeDraft = (key, value, base) => {
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify({ version: VERSION, value, base }));
  } catch {
    // yazılamadı: beforeunload uyarısı yine de korur
  }
};

const removeDraft = (key) => {
  try {
    sessionStorage.removeItem(PREFIX + key);
  } catch {
    // depolama kapalıysa silinecek taslak da yoktur
  }
};

// Kullanıcı bilerek çıkış yaptığında bütün formların taslaklarını siler
export const clearDrafts = () => {
  try {
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // depolama kapalıysa silinecek taslak da yoktur
  }
};

// Form verisi için derin karşılaştırma. JSON.stringify'dan farkı: alan sırası sonucu etkilemez.
export const isSameData = (a, b) => {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && isSameData(a[k], b[k]));
};

// draftKey: taslağın adı. Form başka bir kayda geçecekse bileşene React `key` verip yeniden kur.
// source:   sunucudan gelen kayıt; yeniden yüklenince yeni nesne olarak verilir.
// toForm:   kaydı form değerine çevirir.
// isValid:  depodan okunan taslak bu formda kullanılabilir mi?
const useFormDraft = ({ draftKey, source, toForm, isValid }) => {
  // value:  ekrandaki form
  // server: sunucunun bilinen son hali
  // base:   kullanıcının üzerinde yazmaya başladığı hal; server'dan farklıysa çakışma vardır
  const [state, setState] = useState(() => {
    const server = toForm(source);
    const draft = readDraft(draftKey, isValid);
    return draft && !isSameData(draft.value, server)
      ? { source, server, value: draft.value, base: draft.base, restored: true }
      : { source, server, value: server, base: server, restored: false };
  });

  // Kayıt yeniden yüklendi: form temizse yeni hali al, kaydedilmemiş yazı varsa ona dokunma
  if (source !== state.source) {
    const server = toForm(source);
    setState((s) =>
      isSameData(s.value, s.server)
        ? { source, server, value: server, base: server, restored: false }
        : { ...s, source, server }
    );
  }

  const { value, server, base, restored } = state;
  const isDirty = !isSameData(value, server);
  const hasConflict = isDirty && !isSameData(base, server);

  useEffect(() => {
    if (isDirty) writeDraft(draftKey, value, base);
    else removeDraft(draftKey);
  }, [draftKey, isDirty, value, base]);

  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (e) => {
      if (isSessionRedirecting()) return; // oturum doldu: taslak saklandı, yönlendirmeyi engelleme
      e.preventDefault();
      e.returnValue = true; // eski tarayıcılar için
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  // Temiz formda yazmaya başlanıyorsa temel, sunucunun o anki halidir
  const setValue = (update) =>
    setState((s) => ({
      ...s,
      value: update(s.value),
      ...(isSameData(s.value, s.server) ? { base: s.server, restored: false } : {}),
    }));

  // Kaydedilmemiş her şeyi bırakıp sunucudaki hale döner
  const discard = () => setState((s) => ({ ...s, value: s.server, base: s.server, restored: false }));

  // Çakışmayı kabul eder: kullanıcı kendi yazdıklarıyla devam etmeyi seçti
  const keepMine = () => setState((s) => ({ ...s, base: s.server }));

  // submitted: gönderilen form, saved: sunucunun kaydettiği hal. İstek sürerken yazılanlar korunur.
  const markSaved = (submitted, saved) => {
    removeDraft(draftKey); // kayıt sürerken sayfadan çıkıldıysa aşağıdaki effect çalışmaz; geride taslak kalmasın
    setState((s) => ({
      ...s,
      server: saved,
      base: saved,
      value: isSameData(s.value, submitted) ? saved : s.value,
      restored: false,
    }));
  };

  return { value, setValue, base, isDirty, hasConflict, restored: restored && isDirty, discard, keepMine, markSaved };
};

export default useFormDraft;
