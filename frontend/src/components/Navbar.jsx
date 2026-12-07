import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { openAIChatbot } from './AIChatbot';
import {
  Droplets,
  LogOut,
  Shield,
  Store,
  Briefcase,
  ChevronDown,
  MapPin,
  Menu,
  X,
  Bot,
  ClipboardList,
} from 'lucide-react';

const ROLE_LABEL = {
  customer: 'Pelanggan',
  owner: 'Pemilik Toko',
  employee: 'Pegawai',
  admin: 'Admin',
};

const NAV_LINKS = [
  { to: '/', label: 'Cari Toko', match: (p) => p === '/' || p.startsWith('/stores') },
  { to: '/layanan', label: 'Layanan', match: (p) => p.startsWith('/layanan') },
  { to: '/blog', label: 'Blog', match: (p) => p.startsWith('/blog') },
  { to: '/mitra', label: 'Jadi Mitra', match: (p) => p.startsWith('/mitra') },
  { to: '/tentang', label: 'Tentang', match: (p) => p.startsWith('/tentang') },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileIncomplete, setProfileIncomplete] = useState(false);
  const menuRef = useRef(null);

  const handleLogout = () => {
    setOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/login');
  };

  useEffect(() => {
    setOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'customer') {
      setProfileIncomplete(false);
      return;
    }
    let cancelled = false;
    Promise.all([api.get('/customer/vehicles'), api.get('/customer/addresses')])
      .then(([v, a]) => {
        if (cancelled) return;
        const noVehicle = (v.data.vehicles || []).length === 0;
        const noAddress = (a.data.addresses || []).length === 0;
        setProfileIncomplete(noVehicle || noAddress);
      })
      .catch(() => {
        if (!cancelled) setProfileIncomplete(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, location.pathname]);

  return (
    <header className="bg-[#f6f5f1]/95 backdrop-blur-md border-b border-[#e3dfd6] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <span className="w-9 h-9 rounded-xl bg-[#0e6b77] text-white flex items-center justify-center transition group-hover:bg-[#0a545e]">
            <Droplets className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-heading text-lg font-bold tracking-tight text-[#111315]">
            CarWash<span className="text-[#0e6b77]">Hub</span>
          </span>
        </Link>

        {/* Menu Utama (Desktop) */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1 text-sm">
          {NAV_LINKS.map((item) => {
            const active = item.match(location.pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3.5 py-2 rounded-lg transition ${
                  active
                    ? 'text-[#08434b] bg-[#e6f3f4] font-semibold'
                    : 'text-[#3f464d] hover:text-[#111315] hover:bg-[#eceae3] font-medium'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Aksi Kanan */}
        <div className="flex items-center gap-2 text-sm">
          {/* Tombol cepat Asisten AI */}
          <button
            type="button"
            onClick={() => openAIChatbot()}
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#08434b] bg-[#e6f3f4] hover:bg-[#d5eaec] transition"
          >
            <Bot className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tanya AI</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'owner' && (
                <Link
                  to="/owner"
                  className="hidden sm:inline-flex items-center gap-1.5 text-[#08434b] bg-[#e6f3f4] px-3 py-2 rounded-lg border border-[#b9dcdf] hover:bg-[#d5eaec] transition text-xs font-semibold"
                >
                  <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dashboard Toko</span>
                </Link>
              )}

              {user.role === 'employee' && (
                <Link
                  to="/employee"
                  className="hidden sm:inline-flex items-center gap-1.5 text-emerald-800 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200 hover:bg-emerald-100 transition text-xs font-semibold"
                >
                  <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tugas Pegawai</span>
                </Link>
              )}

              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 text-white bg-[#111315] px-3 py-2 rounded-lg hover:bg-[#0e6b77] transition text-xs font-semibold"
                >
                  <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Panel Admin</span>
                </Link>
              )}

              {/* Dropdown Profil */}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setOpen((o) => !o)}
                  aria-haspopup="menu"
                  aria-expanded={open}
                  aria-label="Menu akun pengguna"
                  className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-[#eceae3] transition min-h-[44px]"
                >
                  <span className="relative">
                    <span className="w-8 h-8 rounded-full bg-[#111315] text-white font-semibold text-xs flex items-center justify-center">
                      {(user.name || '?').charAt(0).toUpperCase()}
                    </span>
                    {profileIncomplete && (
                      <span
                        className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#b45309] border-2 border-[#f6f5f1]"
                        title="Lengkapi kendaraan dan alamat"
                      />
                    )}
                  </span>
                  <span className="hidden md:block text-left">
                    <span className="text-xs font-semibold text-[#111315] block leading-tight max-w-[105px] truncate">
                      {user.name}
                    </span>
                    <span className="text-[11px] text-[#5c656e]">
                      {ROLE_LABEL[user.role] || user.role}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#5c656e] transition-transform ${open ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {open && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#e3dfd6] shadow-xl py-1.5 z-50"
                  >
                    <div className="px-4 py-2 border-b border-[#e3dfd6] md:hidden">
                      <p className="text-sm font-bold text-[#111315] truncate">{user.name}</p>
                      <p className="text-xs text-[#5c656e]">
                        {ROLE_LABEL[user.role] || user.role}
                      </p>
                    </div>

                    {user.role === 'customer' && (
                      <>
                        <Link
                          to="/orders"
                          role="menuitem"
                          onClick={() => setOpen(false)}
                          className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition ${
                            location.pathname.startsWith('/orders')
                              ? 'bg-[#e6f3f4] text-[#08434b] font-semibold'
                              : 'text-[#111315] hover:bg-[#f6f5f1]'
                          }`}
                        >
                          <ClipboardList className="w-4 h-4 text-[#0e6b77]" aria-hidden="true" />
                          <span>Pesanan Saya</span>
                        </Link>
                        <Link
                          to="/profile"
                          role="menuitem"
                          onClick={() => setOpen(false)}
                          className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition ${
                            location.pathname.startsWith('/profile')
                              ? 'bg-[#e6f3f4] text-[#08434b] font-semibold'
                              : 'text-[#111315] hover:bg-[#f6f5f1]'
                          }`}
                        >
                          <MapPin className="w-4 h-4 text-[#0e6b77]" aria-hidden="true" />
                          <span className="flex-1">Kendaraan &amp; Alamat</span>
                          {profileIncomplete && (
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                              Lengkapi
                            </span>
                          )}
                        </Link>
                      </>
                    )}

                    {user.role === 'owner' && (
                      <Link
                        to="/owner"
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className="sm:hidden flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#08434b] hover:bg-[#e6f3f4]"
                      >
                        <Store className="w-4 h-4" aria-hidden="true" /> Dashboard Toko
                      </Link>
                    )}

                    {user.role === 'employee' && (
                      <Link
                        to="/employee"
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className="sm:hidden flex items-center gap-2.5 px-4 py-2.5 text-sm text-emerald-800 hover:bg-emerald-50"
                      >
                        <Briefcase className="w-4 h-4" aria-hidden="true" /> Tugas Pegawai
                      </Link>
                    )}

                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className="sm:hidden flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#111315] hover:bg-[#f6f5f1]"
                      >
                        <Shield className="w-4 h-4" aria-hidden="true" /> Panel Admin
                      </Link>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="btn-press px-4 py-2 rounded-lg text-[#111315] hover:bg-[#eceae3] font-medium transition"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="btn-press px-4 py-2 rounded-lg bg-[#0e6b77] hover:bg-[#0a545e] text-white font-medium transition"
              >
                Daftar
              </Link>
            </div>
          )}

          {/* Tombol Hamburger Mobile */}
          <button
            type="button"
            onClick={() => setMobileOpen((m) => !m)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-11 h-11 rounded-xl text-[#111315] hover:bg-[#eceae3] flex items-center justify-center transition"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#f6f5f1] border-t border-[#e3dfd6] px-5 py-4 space-y-1.5 shadow-lg">
          {NAV_LINKS.map((item) => {
            const active = item.match(location.pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center min-h-[44px] px-3.5 rounded-xl text-sm font-medium transition ${
                  active ? 'bg-[#e6f3f4] text-[#08434b] font-semibold' : 'text-[#111315] hover:bg-[#eceae3]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openAIChatbot();
            }}
            className="w-full flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl text-sm font-semibold text-[#08434b] bg-[#e6f3f4]"
          >
            <Bot className="w-4 h-4" aria-hidden="true" />
            <span>Tanya Asisten AI</span>
          </button>

          {!user && (
            <div className="pt-3 mt-2 border-t border-[#e3dfd6] grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                className="min-h-[44px] flex items-center justify-center rounded-xl border border-[#cfc9bc] bg-white text-[#111315] text-sm font-semibold"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="min-h-[44px] flex items-center justify-center rounded-xl bg-[#0e6b77] text-white text-sm font-semibold"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
