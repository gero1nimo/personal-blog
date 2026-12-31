import { useNavigate, useLocation } from "react-router-dom";
import Icon from "../ui/Icon";
import { clearToken } from "../../services/api";
import { clearDrafts } from "../../hooks/useFormDraft";
import { initials } from "../../utils/format";

// Rota -> başlık ve iz (breadcrumb) metni
const SECTIONS = {
  "/admin/dashboard": { crumb: "GENEL BAKIŞ", title: "Kontrol Paneli" },
  "/admin/blog": { crumb: "İÇERİK YÖNETİMİ", title: "Blog Yönetimi" },
  "/admin/projects": { crumb: "İÇERİK YÖNETİMİ", title: "Proje Yönetimi" },
  "/admin/profile": { crumb: "İÇERİK YÖNETİMİ", title: "Profil & CV" },
  "/admin/contact": { crumb: "GELEN KUTUSU", title: "İletişim Mesajları" },
};

const AdminTopbar = ({ user, onMenuClick, menuOpen }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    clearToken();
    clearDrafts(); // bilerek çıkış: kaydedilmemiş taslaklar kalmasın
    navigate("/admin/login", { replace: true });
  };

  const displayName = user?.name ?? user?.email ?? "Yönetici";
  const section = SECTIONS[pathname] ?? { crumb: "SİSTEM", title: "Yönetim Paneli" };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-outline-variant bg-surface-container-low flex justify-between items-center gap-3 px-4 md:px-6 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Menüyü aç"
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          className="lg:hidden w-11 h-11 shrink-0 border border-outline-variant bg-surface-container text-on-surface-variant hover:text-brand-accent hover:border-brand-accent flex items-center justify-center transition-colors"
        >
          <Icon name="menu" className="text-[22px]" />
        </button>
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-2 text-outline font-mono text-label-mono-xs">
            <span>SİSTEM</span>
            <span aria-hidden="true">/</span>
            <span className="text-brand-accent truncate">{section.crumb}</span>
          </div>
          <h1 className="font-display text-headline-sm text-on-surface uppercase truncate">{section.title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-5 shrink-0">
        <div className="hidden sm:flex items-center gap-2 border border-outline-variant bg-surface-container-lowest px-2.5 py-1">
          <span className="w-2 h-2 rounded-full bg-brand-accent cyan-bloom animate-pulse"></span>
          <span className="font-mono text-label-mono text-brand-accent">OTURUM AÇIK</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 border border-brand-accent bg-surface-container flex items-center justify-center font-mono text-label-mono text-brand-accent font-bold">
            {initials(user?.name ?? "") || <Icon name="person" className="text-[18px]" />}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="font-display text-[13px] leading-tight text-on-surface">Hoş geldin, {displayName}</span>
            <span className="font-mono text-label-mono-xs text-outline">Yönetici</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Çıkış Yap"
          className="w-11 h-11 md:w-auto md:px-3 border border-outline-variant bg-surface-container text-on-surface-variant hover:text-error hover:border-error flex items-center justify-center gap-2 font-mono text-label-mono transition-colors"
        >
          <Icon name="logout" className="text-[18px]" />
          <span className="hidden md:inline">Çıkış Yap</span>
        </button>
      </div>
    </header>
  );
};

export default AdminTopbar;
