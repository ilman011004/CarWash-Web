import React from 'react';
import { Navigate, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f5f1] flex items-center justify-center text-[#5c656e] text-sm">
        <span className="inline-flex items-center gap-2.5 bg-white border border-[#e3dfd6] px-5 py-3 rounded-xl">
          <span className="w-4 h-4 rounded-full border-2 border-[#0e6b77] border-t-transparent animate-spin" />
          Memeriksa hak akses...
        </span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallbackPath =
      user.role === 'admin'
        ? '/admin'
        : user.role === 'owner'
        ? '/owner'
        : user.role === 'employee'
        ? '/employee'
        : '/';

    return (
      <div className="min-h-screen bg-[#f6f5f1] flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full p-8 bg-white rounded-2xl border border-[#e3dfd6] text-center">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-xl font-bold text-[#111315] mb-2">
            Akses Ditolak
          </h2>
          <p className="text-sm text-[#5c656e] mb-6 leading-relaxed">
            Akun Anda (<strong className="text-[#111315]">{user.role}</strong>) tidak memiliki izin untuk membuka halaman ini.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link
              to={fallbackPath}
              className="btn-press inline-flex items-center gap-2 px-5 min-h-[44px] bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl text-sm font-semibold transition"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Kembali ke Halaman Anda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
