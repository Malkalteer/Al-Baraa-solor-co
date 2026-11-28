import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppFab from './WhatsAppFab';
import { useSite } from '../context/SiteContext';
import { Loader2 } from 'lucide-react';

const PublicLayout: React.FC = () => {
  const { loading, error, data, reload } = useSite();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary-500" size={40} /></div>;
  }
  if (error && !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-bold text-gray-700 dark:text-gray-200">تعذر تحميل الموقع: {error}</p>
        <button onClick={reload} className="btn-primary">إعادة المحاولة</button>
      </div>
    );
  }
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
};

export default PublicLayout;
