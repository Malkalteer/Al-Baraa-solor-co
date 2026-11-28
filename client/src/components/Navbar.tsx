import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Sun, Moon, Menu, X, ClipboardList } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SiteContext';
import { cx } from '../lib/format';
import Logo from './Logo';

const links = [
  { name: 'الرئيسية', to: '/' },
  { name: 'الباقات', to: '/#packages' },
  { name: 'الحاسبة', to: '/#calculator' },
  { name: 'مشاريعنا', to: '/projects' },
  { name: 'المنتجات', to: '/products' },
  { name: 'صيانة وكفالة', to: '/maintenance' },
  { name: 'تتبع طلبك', to: '/track' },
];

const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { dark, toggle } = useTheme();
  const settings = useSettings();
  const { pathname } = useLocation();
  const solid = scrolled || pathname !== '/' || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const announcement = settings?.sections?.announcement;

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      {announcement && (
        <div className="bg-gradient-to-l from-yellow-400 to-orange-500 text-black text-center text-sm font-bold py-1.5 px-4">
          {announcement}
        </div>
      )}
      <nav
        className={cx(
          'transition-all duration-300',
          solid ? 'bg-white/90 dark:bg-dark-card/90 backdrop-blur-md shadow-lg py-2' : 'bg-transparent py-4'
        )}
      >
        <div className="container-x flex justify-between items-center h-14">
          <Link to="/" onClick={() => window.scrollTo({ top: 0 })} aria-label="الرئيسية">
            <Logo light={!solid} />
          </Link>

          <div className="hidden lg:flex items-center gap-6">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end
                className={({ isActive }) =>
                  cx(
                    'font-semibold transition-colors text-[15px]',
                    solid ? 'text-gray-700 dark:text-gray-200' : 'text-white/90',
                    'hover:text-primary-500',
                    isActive && !l.to.includes('#') && 'text-primary-600 dark:text-primary-400'
                  )
                }
              >
                {l.name}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              className={cx('p-2 rounded-full transition-colors', solid ? 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700' : 'text-white hover:bg-white/10')}
              aria-label="تبديل الوضع الليلي"
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Link to="/order" className="hidden sm:inline-flex btn bg-primary-600 hover:bg-primary-700 text-white px-5 py-2 rounded-full">
              <ClipboardList size={18} />
              اطلب الآن
            </Link>
            <button
              onClick={() => setOpen(!open)}
              className={cx('lg:hidden p-2', solid ? 'text-gray-700 dark:text-white' : 'text-white')}
              aria-label="القائمة"
              aria-expanded={open}
            >
              {open ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden bg-white dark:bg-dark-card shadow-xl border-t border-gray-100 dark:border-gray-700 mt-2">
            <div className="px-4 py-3 space-y-1">
              {links.map((l) => (
                <Link key={l.to} to={l.to} className="block px-3 py-3 font-semibold text-gray-700 dark:text-gray-200 hover:bg-primary-50 dark:hover:bg-gray-700 rounded-lg">
                  {l.name}
                </Link>
              ))}
              <Link to="/order" className="btn-primary w-full mt-2">
                <ClipboardList size={18} /> اطلب منظومتك الآن
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
