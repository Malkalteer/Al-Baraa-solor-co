import React, { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ClipboardList, Users, ShieldCheck, Settings, Layers, FolderKanban, Package, Boxes,
  HelpCircle, MessageSquareQuote, UserCog, LogOut, Menu, X, Sun, Moon, ExternalLink, KeyRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ROLE_LABELS } from '../lib/constants';
import { cx } from '../lib/format';
import type { Role } from '../types';
import { Spinner } from './components/ui';

const NAV: { to: string; label: string; icon: React.ElementType; roles: Role[]; group?: string }[] = [
  { to: '/admin', label: 'لوحة المعلومات', icon: LayoutDashboard, roles: ['admin', 'sales', 'technician'] },
  { to: '/admin/orders', label: 'الطلبات', icon: ClipboardList, roles: ['admin', 'sales', 'technician'] },
  { to: '/admin/customers', label: 'الزبائن', icon: Users, roles: ['admin', 'sales'] },
  { to: '/admin/warranties', label: 'الكفالات', icon: ShieldCheck, roles: ['admin', 'sales'] },
  { to: '/admin/content/services', label: 'الخدمات', icon: Layers, roles: ['admin'], group: 'محتوى الموقع' },
  { to: '/admin/content/packages', label: 'الباقات', icon: Package, roles: ['admin'], group: 'محتوى الموقع' },
  { to: '/admin/content/products', label: 'المنتجات', icon: Boxes, roles: ['admin'], group: 'محتوى الموقع' },
  { to: '/admin/content/projects', label: 'المشاريع', icon: FolderKanban, roles: ['admin'], group: 'محتوى الموقع' },
  { to: '/admin/content/testimonials', label: 'آراء الزبائن', icon: MessageSquareQuote, roles: ['admin'], group: 'محتوى الموقع' },
  { to: '/admin/content/faqs', label: 'الأسئلة الشائعة', icon: HelpCircle, roles: ['admin'], group: 'محتوى الموقع' },
  { to: '/admin/settings', label: 'إعدادات الموقع', icon: Settings, roles: ['admin'], group: 'الإدارة' },
  { to: '/admin/users', label: 'المستخدمون', icon: UserCog, roles: ['admin'], group: 'الإدارة' },
];

const AdminLayout: React.FC = () => {
  const { user, loading, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  if (loading) return <Spinner className="min-h-screen items-center" />;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  const items = NAV.filter((n) => n.roles.includes(user.role));
  let lastGroup: string | undefined;

  const sidebar = (
    <nav className="flex flex-col h-full">
      <div className="p-5 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800">
        <div className="w-9 h-9 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center"><Sun className="text-white" size={20} /></div>
        <div>
          <div className="font-extrabold text-gray-900 dark:text-white leading-none">لوحة التحكم</div>
          <div className="text-xs text-gray-500">البراء للطاقة</div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {items.map((n) => {
          const header = n.group && n.group !== lastGroup ? n.group : null;
          lastGroup = n.group;
          return (
            <React.Fragment key={n.to}>
              {header && <div className="text-[11px] font-bold text-gray-400 px-3 pt-4 pb-1">{header}</div>}
              <NavLink
                to={n.to}
                end={n.to === '/admin'}
                onClick={() => setOpen(false)}
                className={({ isActive }) => cx('flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition', isActive ? 'bg-primary-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800')}
              >
                <n.icon size={19} />
                {n.label}
              </NavLink>
            </React.Fragment>
          );
        })}
      </div>
      <div className="p-3 border-t border-gray-100 dark:border-gray-800 space-y-1">
        <div className="px-3 py-2">
          <div className="font-bold text-sm text-gray-900 dark:text-white truncate">{user.name}</div>
          <div className="text-xs text-gray-500">{ROLE_LABELS[user.role]}</div>
        </div>
        <Link to="/admin/profile" onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"><KeyRound size={18} /> تغيير كلمة المرور</Link>
        <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"><LogOut size={18} /> تسجيل الخروج</button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex">
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-dark-card border-l border-gray-100 dark:border-gray-800 h-screen sticky top-0">{sidebar}</aside>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/40" onClick={() => setOpen(false)}>
          <aside className="w-72 max-w-[85%] h-full bg-white dark:bg-dark-card" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
        </div>
      )}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white/80 dark:bg-dark-card/80 backdrop-blur border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-40">
          <button className="lg:hidden p-2 -mr-2" onClick={() => setOpen(true)} aria-label="القائمة">{open ? <X /> : <Menu />}</button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener" className="btn-outline btn-sm"><ExternalLink size={16} /> عرض الموقع</a>
            <button onClick={toggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="الوضع الليلي">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          </div>
        </header>
        <main className="p-4 lg:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export const RequireRole: React.FC<{ roles: Role[]; children: React.ReactNode }> = ({ roles, children }) => {
  const { can } = useAuth();
  return can(...roles) ? <>{children}</> : <div className="card p-10 text-center text-gray-500">ليست لديك صلاحية للوصول إلى هذه الصفحة.</div>;
};

export default AdminLayout;
