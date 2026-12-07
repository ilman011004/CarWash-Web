import React from 'react';
import { Routes, Route, Link, Navigate, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import AIChatbot from './components/AIChatbot';
import ProtectedRoute from './components/ProtectedRoute';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Public pages
import ServicesPage from './pages/services/ServicesPage';
import BlogList from './pages/blog/BlogList';
import BlogDetail from './pages/blog/BlogDetail';
import BecomePartner from './pages/partner/BecomePartner';
import AboutPage from './pages/about/AboutPage';

// Customer pages
import Home from './pages/customer/Home';
import StoreDetail from './pages/customer/StoreDetail';
import OrderList from './pages/customer/OrderList';
import OrderTracking from './pages/customer/OrderTracking';
import Profile from './pages/customer/Profile';

// Role dashboards (dedicated App Shell — no marketing Navbar/Footer/Chatbot)
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function PublicLayout() {
  return (
    <div className="min-h-screen bg-[#f6f5f1] text-[#111315] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AIChatbot />
    </div>
  );
}

function NotFound() {
  return (
    <div className="text-center py-24 px-5">
      <p className="font-heading text-5xl font-bold text-[#cfc9bc] mb-2">404</p>
      <p className="font-heading text-[#111315] font-semibold text-lg mb-2">
        Halaman tidak ditemukan.
      </p>
      <p className="text-[#5c656e] text-sm mb-6">
        Halaman yang Anda buka mungkin telah dipindahkan atau alamatnya keliru.
      </p>
      <Link
        to="/"
        className="btn-press inline-block px-5 py-2.5 bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl font-semibold text-sm transition"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* ================= WORKSPACE DASHBOARDS (TANPA NAVBAR PUBLIK) ================= */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['owner', 'admin']} />}>
          <Route path="/owner/*" element={<OwnerDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['employee', 'admin']} />}>
          <Route path="/employee" element={<EmployeeDashboard />} />
        </Route>

        {/* ================= SITUS PUBLIK & AREA PELANGGAN ================= */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/stores/:id" element={<StoreDetail />} />
          <Route path="/layanan" element={<ServicesPage />} />
          <Route path="/blog" element={<BlogList />} />
          <Route path="/blog/:slug" element={<BlogDetail />} />
          <Route path="/mitra" element={<BecomePartner />} />
          <Route path="/tentang" element={<AboutPage />} />
          <Route path="/bantuan" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute allowedRoles={['customer', 'admin']} />}>
            <Route path="/orders" element={<OrderList />} />
            <Route path="/orders/:id" element={<OrderTracking />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
