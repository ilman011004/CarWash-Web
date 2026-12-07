import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Droplets,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from 'lucide-react';

/**
 * Dedicated App Shell for operational dashboards (/admin, /owner, /employee).
 * Keeps public marketing navbar, footer, and customer AI chatbot out of workspaces.
 */
export default function WorkspaceLayout({
  portalLabel = 'Workspace',
  title = '',
  subtitle = '',
  navGroups = [],
  activeTab,
  onSelectTab,
  sidebarHeader = null,
  topBarActions = null,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    navigate('/login');
  };

  const handlePickTab = (key) => {
    onSelectTab?.(key);
    setDrawerOpen(false);
  };

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full bg-[#111315] text-[#f6f5f1]">
      {/* Brand header */}
      <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[#0e6b77] text-white flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-base font-bold tracking-tight text-white leading-none truncate">
              CarWash<span className="text-[#5fc3ce]">Hub</span>
            </p>
            <p className="text-[11px] text-[#9ea6ae] font-medium mt-1 truncate">
              {portalLabel}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Tutup menu sidebar"
          className="lg:hidden w-10 h-10 rounded-lg text-[#c9c6be] hover:bg-white/10 flex items-center justify-center"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable sidebar content */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
        {sidebarHeader && <div>{sidebarHeader}</div>}

        <nav aria-label={`Navigasi ${portalLabel}`} className="space-y-5">
          {navGroups.map((group, idx) => (
            <div key={group.title || idx}>
              {group.title && (
                <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-[#7f8892]">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handlePickTab(item.key)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center gap-2.5 px-3 min-h-[44px] rounded-xl text-sm font-medium transition ${
                        active
                          ? 'bg-[#0e6b77] text-white font-semibold'
                          : 'text-[#c9c6be] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      <span className="flex-1 text-left truncate">{item.label}</span>
                      {item.badge > 0 ? (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            active
                              ? 'bg-white text-[#08434b]'
                              : 'bg-[#d97706] text-white'
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : item.count != null ? (
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-white/10 text-[#9ea6ae]'
                          }`}
                        >
                          {item.count}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom account & links */}
      <div className="p-3.5 border-t border-white/10 space-y-2 shrink-0">
        <Link
          to="/"
          className="w-full flex items-center gap-2.5 px-3 min-h-[40px] rounded-xl text-xs font-medium text-[#b5bcc4] hover:bg-white/10 hover:text-white transition"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Lihat Situs Publik</span>
        </Link>

        {user && (
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10">
            <span className="w-8 h-8 rounded-full bg-[#0e6b77] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {(user.name || '?').charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[11px] text-[#9ea6ae] truncate">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar dari akun"
              title="Keluar"
              className="w-9 h-9 rounded-lg text-[#c9c6be] hover:bg-red-500/20 hover:text-red-300 flex items-center justify-center shrink-0 transition"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f5f1] text-[#111315] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="fixed inset-y-0 left-0 w-64 z-30 border-r border-[#23272b]">
          {renderSidebarBody()}
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
            {renderSidebarBody()}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Workspace Top Bar */}
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-[#e3dfd6] sticky top-0 z-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-11 h-11 -ml-2 rounded-xl text-[#111315] hover:bg-[#eceae3] flex items-center justify-center shrink-0 transition"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading text-base sm:text-lg font-bold text-[#111315] truncate leading-tight">
                {title || portalLabel}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#5c656e] truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {topBarActions}
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl border border-[#e3dfd6] bg-[#f6f5f1] hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-xs font-semibold text-[#3f464d] transition"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="max-w-6xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
