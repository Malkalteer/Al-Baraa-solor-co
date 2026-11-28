import React from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SiteContext';
import { waLink } from '../lib/whatsapp';
import WhatsAppIcon from './WhatsAppIcon';

const WhatsAppFab: React.FC = () => {
  const s = useSettings();
  const { pathname } = useLocation();
  if (!s?.contact?.whatsapp || pathname === '/order') return null;
  return (
    <a
      href={waLink(s.contact.whatsapp, s.contact.whatsappGreeting)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 left-5 z-40 group flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white rounded-full shadow-2xl shadow-green-600/30 p-4 transition-all"
      aria-label="تواصل معنا عبر واتساب"
    >
      <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20" />
      <WhatsAppIcon size={28} className="relative" />
      <span className="relative hidden md:group-hover:inline font-bold pl-1">تواصل معنا</span>
    </a>
  );
};

export default WhatsAppFab;
