import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// React Router hash'e kaydırmaz: "/#contact" gibi bağlantılarda hedef bölüme kaydırıyoruz.
// Bölümler veri yüklendikçe yerleştiği için hedef birkaç kare boyunca aranır.
const useScrollToHash = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    let tries = 0;
    let timer;
    const tryScroll = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (tries++ < 20) {
        timer = setTimeout(tryScroll, 100);
      }
    };
    tryScroll();
    return () => clearTimeout(timer);
  }, [pathname, hash]);
};

const PublicLayout = () => {
  useScrollToHash();

  return (
    <div className="flex flex-col min-h-screen bg-brand-black text-slate-100 grid-bg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-brand-accent focus:text-black font-mono text-label-mono"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;
