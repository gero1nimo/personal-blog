import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Hedef bölümün konumu en fazla bu süre boyunca düzeltilir
const SETTLE_MS = 10000;
// Kullanıcının sayfayı kendisi yönetmeye başladığını gösteren olaylar
const USER_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"];

// React Router hash'e kaydırmaz: "/#contact" gibi bağlantılarda hedef bölüme biz kaydırıyoruz.
// Üstteki bölümlerin verisi sonradan gelip hedefi aşağı itebilir. Bu yüzden sayfanın boyu her
// değiştiğinde (ResizeObserver) hedefe yeniden hizalanır; kullanıcı araya girerse hemen bırakılır.
const useScrollToHash = () => {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(null);

  useEffect(() => {
    const prev = previous.current;
    previous.current = { pathname, hash, key };
    const samePage = prev?.pathname === pathname;
    // key her tıklamada değişir: adres zaten /#contact iken yeniden basınca da kaydırabilmek için.
    const sameAddress = samePage && prev.hash === hash && prev.key !== key;

    // Aynı adreste yalnızca hash bağlantısına yeniden basmak kaydırır. Arama parametresi değişimi
    // ve geri/ileri tuşu (POP) kullanıcının bulunduğu yeri bozmaz.
    if (sameAddress && (!hash || navigationType === "POP")) return undefined;

    // "auto" index.css'teki scroll-behavior'a uyar (yumuşak; hareket azaltmada anında).
    // Sayfa değiştiyse animasyon anlamsız: doğrudan yerine gidilir.
    const behavior = samePage ? "auto" : "instant";

    if (!hash) {
      window.scrollTo({ top: 0, behavior });
      return undefined;
    }

    const id = decodeURIComponent(hash.slice(1));
    const align = () => document.getElementById(id)?.scrollIntoView({ behavior, block: "start" });

    if (!samePage && !document.getElementById(id)) window.scrollTo({ top: 0, behavior });
    align();

    const observer = new ResizeObserver(align);
    observer.observe(document.body);

    const stop = () => {
      observer.disconnect();
      clearTimeout(timer);
      USER_EVENTS.forEach((type) => window.removeEventListener(type, stop));
    };
    const timer = setTimeout(stop, SETTLE_MS);
    USER_EVENTS.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    return stop;
  }, [pathname, hash, key, navigationType]);
};

const PublicLayout = () => {
  useScrollToHash();

  const { key, pathname, hash } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Her gezinmede mobil menüyü kapat (key sayesinde bulunulan adrese yeniden basınca da)
  const place = `${pathname}${hash}|${key}`;
  const [lastPlace, setLastPlace] = useState(place);
  if (lastPlace !== place) {
    setLastPlace(place);
    setIsMenuOpen(false);
  }

  // inert: menü açıkken arkadaki sayfa odaklanamaz, tıklanamaz ve ekran okuyucuya görünmez
  return (
    <div className="flex flex-col min-h-screen bg-brand-black text-slate-100 grid-bg">
      <a
        href="#main"
        inert={isMenuOpen}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-brand-accent focus:text-black font-mono text-label-mono"
      >
        Skip to content
      </a>
      <Navbar isMenuOpen={isMenuOpen} onMenuChange={setIsMenuOpen} />
      <main id="main" inert={isMenuOpen} className="grow">
        <Outlet />
      </main>
      <div inert={isMenuOpen}>
        <Footer />
      </div>
    </div>
  );
};

export default PublicLayout;
