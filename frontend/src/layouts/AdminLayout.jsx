import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminTopbar from "../components/admin/AdminTopbar";
import { adminContactApi, authApi } from "../services/api";

const AdminLayout = () => {
  const [user, setUser] = useState(null);
  const [unreadCount, setUnreadCount] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Rota değişince mobil yan menüyü kapat
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setSidebarOpen(false);
  }

  useEffect(() => {
    let cancelled = false;

    const loadUser = async () => {
      try {
        const data = await authApi.me(); // GET /auth/me
        if (!cancelled) setUser(data);
      } catch {
        // 401 durumunda api.js interceptor'ı zaten login'e yönlendirir; burada sessiz geçiyoruz.
      }
    };

    loadUser();
    return () => {
      cancelled = true;
    };
  }, []);

  // Yan menüdeki okunmamış mesaj rozeti; mesaj sayfası durumu değiştirince yeniden çağırır.
  const refreshUnread = useCallback(async () => {
    try {
      const data = await adminContactApi.getAll({ size: 1, isRead: false });
      setUnreadCount(data?.total ?? 0);
    } catch {
      setUnreadCount(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    adminContactApi
      .getAll({ size: 1, isRead: false })
      .then((data) => {
        if (!cancelled) setUnreadCount(data?.total ?? 0);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    // Yan yana düzen: sidebar solda sabit (lg+), mobilde çekmece; içerik sağda.
    // lang="tr": büyük harf dönüşümü Türkçe kurallarla yapılsın (i -> İ)
    <div lang="tr" className="min-h-screen bg-surface-container-lowest text-on-surface">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} unreadCount={unreadCount} />
      <div className="lg:pl-64 flex flex-col min-h-screen grid-bg">
        <AdminTopbar user={user} onMenuClick={() => setSidebarOpen(true)} menuOpen={sidebarOpen} />
        <main id="admin-main" className="flex-1 w-full max-w-[1440px] mx-auto p-4 md:p-6 lg:p-8">
          <Outlet context={{ user, unreadCount, refreshUnread }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
