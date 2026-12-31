import { useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Icon from "../ui/Icon";
import { clearToken } from "../../services/api";
import { clearDrafts } from "../../hooks/useFormDraft";

const links = [
  { to: "/admin/dashboard", label: "Kontrol Paneli", icon: "dashboard" },
  { to: "/admin/blog", label: "Blog Yönetimi", icon: "edit_document" },
  { to: "/admin/projects", label: "Proje Yönetimi", icon: "folder_special" },
  { to: "/admin/profile", label: "Profil & CV", icon: "badge" },
  { to: "/admin/contact", label: "İletişim Mesajları", icon: "mail", badge: true },
];

const AdminSidebar = ({ open, onClose, unreadCount }) => {
  const navigate = useNavigate();

  // Mobil çekmece açıkken Escape ile kapanır
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleLogout = () => {
    clearToken();
    clearDrafts(); // bilerek çıkış: kaydedilmemiş taslaklar kalmasın
    navigate("/admin/login", { replace: true });
  };

  return (
    <>
      {/* Mobil arka plan örtüsü */}
      {open && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="lg:hidden fixed inset-0 z-40 bg-brand-black/70 backdrop-blur-xs"
        ></div>
      )}

      <aside
        id="admin-sidebar"
        aria-label="Yönetim menüsü"
        className={`fixed top-0 left-0 z-50 h-screen w-72 lg:w-64 border-r border-outline-variant bg-surface-container-low flex flex-col justify-between py-4 transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-6">
          <div className="px-6 flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-brand-accent inline-block cyan-bloom"></span>
                <span className="font-mono text-title-tech text-brand-accent">YÖNETİM</span>
              </div>
              <span className="font-mono text-label-mono-xs text-outline">YÖNETİCİ PANELİ</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Menüyü kapat"
              className="lg:hidden w-11 h-11 -mr-3 -mt-2 flex items-center justify-center text-on-surface-variant hover:text-brand-accent"
            >
              <Icon name="close" className="text-[22px]" />
            </button>
          </div>

          <nav className="flex flex-col w-full">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `border-l-2 font-mono text-label-mono px-4 py-3 min-h-12 flex items-center justify-between gap-3 select-none transition-colors duration-150 ${
                    isActive
                      ? "border-brand-accent text-brand-accent bg-surface-container"
                      : "border-transparent text-on-surface-variant hover:bg-surface-container-high hover:text-primary"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon name={link.icon} className="text-[20px]" />
                      <span>{link.label}</span>
                    </span>
                    {link.badge && unreadCount > 0 ? (
                      <span
                        aria-label={`${unreadCount} okunmamış mesaj`}
                        className="bg-brand-accent text-brand-black font-mono text-label-mono-xs font-bold px-1.5 py-0.5 leading-none"
                      >
                        {unreadCount}
                      </span>
                    ) : isActive ? (
                      <span aria-hidden="true" className="text-brand-accent text-[10px]">
                        ▶
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="px-4 flex flex-col gap-2 border-t border-outline-variant pt-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center gap-3 px-3 py-2 min-h-11 text-on-surface-variant hover:text-brand-accent hover:bg-surface-container font-mono text-label-mono transition-colors"
          >
            <Icon name="open_in_new" className="text-[20px]" />
            <span>Siteyi Görüntüle</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 min-h-11 text-on-surface-variant hover:text-error hover:bg-surface-container font-mono text-label-mono transition-colors"
          >
            <Icon name="logout" className="text-[20px]" />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
