import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube, Send, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { fmtPhone } from '../lib/format';
import { waLink } from '../lib/whatsapp';
import WhatsAppIcon from './WhatsAppIcon';
import Logo from './Logo';

const Footer: React.FC = () => {
  const { data } = useSite();
  const s = data?.settings;
  const social = [
    { href: s?.social?.facebook, icon: <Facebook size={20} />, label: 'فيسبوك' },
    { href: s?.social?.instagram, icon: <Instagram size={20} />, label: 'إنستغرام' },
    { href: s?.social?.telegram, icon: <Send size={20} />, label: 'تلغرام' },
    { href: s?.social?.youtube, icon: <Youtube size={20} />, label: 'يوتيوب' },
  ].filter((x) => x.href);

  return (
    <footer id="contact" className="bg-[#0f172a] text-white pt-16 pb-8">
      <div className="container-x">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 border-b border-gray-800 pb-12">
          <div className="space-y-5">
            <Logo light />
            <p className="text-gray-400 text-sm leading-relaxed">{s?.company?.about}</p>
            <div className="flex gap-3">
              {s?.contact?.whatsapp && (
                <a href={waLink(s.contact.whatsapp, s.contact.whatsappGreeting)} target="_blank" rel="noopener noreferrer" aria-label="واتساب" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-[#25D366] transition-colors">
                  <WhatsAppIcon size={20} />
                </a>
              )}
              {social.map((x) => (
                <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer" aria-label={x.label} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-600 transition-colors">
                  {x.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-5">روابط سريعة</h3>
            <ul className="space-y-3 text-gray-400">
              <li><Link to="/order" className="hover:text-primary-400">اطلب منظومة</Link></li>
              <li><Link to="/#calculator" className="hover:text-primary-400">حاسبة المنظومة</Link></li>
              <li><Link to="/projects" className="hover:text-primary-400">معرض الأعمال</Link></li>
              <li><Link to="/products" className="hover:text-primary-400">المنتجات والأسعار</Link></li>
              <li><Link to="/track" className="hover:text-primary-400">تتبع طلبك</Link></li>
              <li><Link to="/maintenance" className="hover:text-primary-400">طلب صيانة والاستعلام عن الكفالة</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-5">خدماتنا</h3>
            <ul className="space-y-3 text-gray-400">
              {data?.services.slice(0, 6).map((x) => <li key={x._id}>{x.title}</li>)}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-5">تواصل معنا</h3>
            <ul className="space-y-4 text-gray-400">
              {(s?.contact?.address || s?.contact?.city) && (
                <li className="flex items-start gap-3">
                  <MapPin className="text-primary-500 shrink-0" size={20} />
                  <span>{s?.contact?.city}<br />{s?.contact?.address}</span>
                </li>
              )}
              {s?.contact?.phone && (
                <li className="flex items-center gap-3">
                  <Phone className="text-primary-500 shrink-0" size={20} />
                  <a href={`tel:${s.contact.phone.replace(/\s/g, '')}`} dir="ltr" className="hover:text-white">{s.contact.phone}</a>
                </li>
              )}
              {s?.contact?.whatsapp && (
                <li className="flex items-center gap-3">
                  <WhatsAppIcon size={20} className="text-primary-500 shrink-0" />
                  <a href={waLink(s.contact.whatsapp)} target="_blank" rel="noopener noreferrer" dir="ltr" className="hover:text-white">{fmtPhone(s.contact.whatsapp)}</a>
                </li>
              )}
              {s?.contact?.email && (
                <li className="flex items-center gap-3">
                  <Mail className="text-primary-500 shrink-0" size={20} />
                  <a href={`mailto:${s.contact.email}`} className="hover:text-white">{s.contact.email}</a>
                </li>
              )}
              {s?.contact?.workingHours && (
                <li className="flex items-center gap-3">
                  <Clock className="text-primary-500 shrink-0" size={20} />
                  <span>{s.contact.workingHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
        {s?.contact?.mapEmbedUrl && (
          <div className="mt-10 rounded-2xl overflow-hidden h-64 border border-gray-800">
            <iframe title="موقعنا على الخريطة" src={s.contact.mapEmbedUrl} className="w-full h-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        )}
        <div className="pt-8 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} {s?.company?.name || 'البراء للطاقة الشمسية'} - سوريا. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
