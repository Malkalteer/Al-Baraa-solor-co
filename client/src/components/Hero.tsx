import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Calculator } from 'lucide-react';
import { useSettings } from '../context/SiteContext';
import { waLink } from '../lib/whatsapp';
import WhatsAppIcon from './WhatsAppIcon';

const Hero: React.FC = () => {
  const s = useSettings();
  const h = s?.hero;
  return (
    <section id="home" className="relative min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden">
      <div className="absolute inset-0 z-0 bg-gray-900">
        {h?.imageUrl && <img src={h.imageUrl} alt="منظومة ألواح طاقة شمسية" className="w-full h-full object-cover" fetchPriority="high" />}
        <div className="absolute inset-0 bg-gradient-to-l from-black/85 via-black/60 to-black/20 dark:from-black/90 dark:via-black/70 dark:to-black/40" />
      </div>

      <div className="relative z-10 container-x w-full">
        <div className="max-w-2xl text-white">
          {h?.badge && (
            <div className="inline-block bg-yellow-400/95 text-black font-bold px-4 py-1 rounded-full text-sm mb-6 animate-fade-in">{h.badge}</div>
          )}
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            {h?.title} <span className="text-primary-400">{h?.highlight}</span>
            <br />
            {h?.titleEnd}
          </h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed animate-fade-in" style={{ animationDelay: '0.2s' }}>
            {h?.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Link to="/order" className="btn-primary text-lg px-8 py-4">
              اطلب منظومتك الآن
              <ArrowLeft size={20} />
            </Link>
            <Link to="/#calculator" className="btn bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white px-8 py-4 text-lg">
              <Calculator size={20} />
              احسب منظومتك
            </Link>
            {s?.contact?.whatsapp && (
              <a href={waLink(s.contact.whatsapp, s.contact.whatsappGreeting)} target="_blank" rel="noopener noreferrer" className="btn-wa text-lg px-6 py-4">
                <WhatsAppIcon size={20} />
                واتساب
              </a>
            )}
          </div>

          {!!h?.bullets?.length && (
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm sm:text-base text-gray-200 animate-fade-in" style={{ animationDelay: '0.4s' }}>
              {h.bullets.map((b) => (
                <div key={b} className="flex items-center gap-2">
                  <CheckCircle className="text-primary-400" size={18} />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
