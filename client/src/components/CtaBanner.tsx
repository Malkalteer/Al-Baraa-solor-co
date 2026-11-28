import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SiteContext';
import { waLink } from '../lib/whatsapp';
import WhatsAppIcon from './WhatsAppIcon';

const CtaBanner: React.FC = () => {
  const s = useSettings();
  return (
    <section className="py-16 bg-white dark:bg-dark-bg">
      <div className="container-x">
        <div className="rounded-3xl bg-gradient-to-l from-yellow-400 via-orange-400 to-orange-500 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 text-black">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold mb-2">جاهز تودّع التقنين؟</h2>
            <p className="font-semibold text-black/70">اطلب كشفاً مجانياً الآن، وسيتواصل معك مستشارنا خلال ساعات.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/order" className="btn bg-black text-white hover:bg-gray-800 px-7 py-3.5">سجّل طلبك</Link>
            {s?.contact?.whatsapp && (
              <a href={waLink(s.contact.whatsapp, s.contact.whatsappGreeting)} target="_blank" rel="noopener noreferrer" className="btn-wa px-7 py-3.5">
                <WhatsAppIcon size={20} /> راسلنا واتساب
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaBanner;
