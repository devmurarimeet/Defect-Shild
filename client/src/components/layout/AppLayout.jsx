import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Shield,
  LayoutDashboard,
  FolderGit2,
  Bug,
  Sparkles,
  Wrench,
  FileSearch,
  FlaskConical,
  Image as ImageIcon,
  MessageSquareCode,
  History,
  BarChart3,
  Settings,
  Bell,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';

const navGroups = [
  {
    label: 'Workspace',
    items: [
      { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/app/projects', label: 'Projects', icon: FolderGit2 },
      { to: '/app/bugs', label: 'Bugs', icon: Bug },
    ],
  },
  {
    label: 'AI Debugging Suite',
    items: [
      { to: '/app/analyzer', label: 'AI Bug Analyzer', icon: Sparkles },
      { to: '/app/fixer', label: 'AI Code Fixer', icon: Wrench },
      { to: '/app/reviewer', label: 'AI Code Reviewer', icon: FileSearch },
      { to: '/app/tests', label: 'Test Studio', icon: FlaskConical },
      { to: '/app/screenshot', label: 'Screenshot OCR', icon: ImageIcon },
      { to: '/app/assistant', label: 'Dev Assistant', icon: MessageSquareCode },
    ],
  },
  {
    label: 'Insights & Account',
    items: [
      { to: '/app/history', label: 'Error History', icon: History },
      { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/app/settings', label: 'Settings & Profile', icon: Settings },
    ],
  },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications')).data.data,
    refetchInterval: 30000,
  });

  const markAllRead = useMutation({
    mutationFn: () => api.patch('/notifications/read-all'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const unreadCount = notifData?.unreadCount || 0;
  const notifications = notifData?.notifications || [];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#171A3B] text-white w-64 border-r border-white/10">
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
        <NavLink to="/app/dashboard" className="flex items-center gap-2.5 text-white font-extrabold">
          <div className="w-8 h-8 rounded-lg bg-[#7138E8] flex items-center justify-center shadow-sm shadow-[#7138E8]/40">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-display text-base tracking-tight">Defect Shield</span>
        </NavLink>
        <button
          type="button"
          className="lg:hidden text-slate-300 hover:text-white"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Main navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-[#7138E8] text-white shadow-sm shadow-[#7138E8]/40'
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 flex items-center justify-between gap-2 bg-[#111330]">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
          <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
          className="p-2 rounded-lg text-slate-300 hover:text-[#FF851B] hover:bg-white/10 cursor-pointer transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-secondary)]/45 text-[var(--text-primary)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block shrink-0">{SidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#171A3B]/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full">{SidebarContent}</div>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#7138E8] bg-[#F3F0FF] px-3 py-1 rounded-full">
              Aurora Workspace
            </span>
            {user?.isDemo && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FF851B]/12 text-[#D96B08] border border-[#FF851B]/30">
                Demo Data
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[#7138E8] hover:bg-[var(--bg-secondary)] cursor-pointer transition-colors"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative p-2 rounded-lg text-[var(--text-secondary)] hover:text-[#7138E8] hover:bg-[var(--bg-secondary)] cursor-pointer transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF851B]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-xl z-40 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
                  <span className="text-xs font-bold">Notifications ({unreadCount} unread)</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllRead.mutate()}
                      className="text-xs font-semibold text-[#7138E8] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-[var(--text-secondary)] text-center">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n._id} className={`p-3.5 text-xs ${n.isRead ? 'opacity-65' : 'bg-[#F3F0FF]/50'}`}>
                        <p className="font-bold text-[var(--text-primary)]">{n.title}</p>
                        <p className="text-[var(--text-secondary)] mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
