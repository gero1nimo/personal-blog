import { Routes, Route, Navigate } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import ProfileProvider from './context/ProfileProvider'
import AdminLayout from './layouts/AdminLayout'

import Home from './pages/Home'
import About from './pages/About'
import Portfolio from './pages/Portfolio'
import Blog from './pages/Blog'
import ProjectDetail from './pages/ProjectDetail'
import BlogDetail from './pages/BlogDetail'
import NotFound from './pages/NotFound'

import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import ProjectManager from './pages/admin/ProjectManager'
import BlogManager from './pages/admin/BlogManager'
import ContactMessages from './pages/admin/ContactMessages'
import ProfileManager from './pages/admin/ProfileManager'
import ProtectedRoute from './components/admin/ProtectedRoute'

function App() {
  return (

      <Routes>
        {/* Public routes */}
        <Route element={<ProfileProvider><PublicLayout /></ProfileProvider>}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogDetail />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin/login" element={<Login />} />

        {/* --- KORUMALI YÖNETİCİ (ADMIN) ROTALARI --- */}
        {/* Önce ProtectedRoute'tan geçiyoruz, geçersek AdminLayout iskeleti giydiriliyor */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/blog" element={<BlogManager />} />
            <Route path="/admin/projects" element={<ProjectManager />} />
            <Route path="/admin/profile" element={<ProfileManager />} />
            <Route path="/admin/contact" element={<ContactMessages />} />
            {/* Bilinmeyen admin adresi: panele dön (giriş yoksa ProtectedRoute login'e gönderir) */}
            <Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>
        </Route>
      </Routes>

  )
}

export default App
