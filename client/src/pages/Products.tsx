import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Check, PackageX } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import PageHeader from '../components/PageHeader';
import { PRODUCT_CATEGORIES } from '../lib/constants';
import { fmtNumber, cx } from '../lib/format';
import { waLink } from '../lib/whatsapp';
import { useSeo } from '../lib/useSeo';
import WhatsAppIcon from '../components/WhatsAppIcon';
import Icon from '../components/Icon';
import type { Product } from '../types';

const catIcon: Record<string, string> = { panel: 'Sun', inverter: 'Zap', battery: 'BatteryCharging', pump: 'Droplets', accessory: 'PlugZap' };

const Products: React.FC = () => {
  useSeo('المنتجات والأسعار', 'ألواح طاقة شمسية، إنفرترات، بطاريات ليثيوم وغطاسات بأفضل الأسعار في سوريا.');
  const { data } = useSite();
  const navigate = useNavigate();
  const [cat, setCat] = useState('all');
  const products = data?.products || [];
  const wa = data?.settings.contact.whatsapp;
  const list = products.filter((p) => cat === 'all' || p.category === cat);
  const cats = PRODUCT_CATEGORIES.filter((c) => products.some((p) => p.category === c.value));

  const order = (p: Product) =>
    navigate('/order', { state: { source: 'product', serviceType: p.category === 'pump' ? 'agricultural' : 'home', message: `أرغب بشراء: ${p.name}`, details: { productId: p._id, productName: p.name } } });

  return (
    <>
      <PageHeader kicker="المنتجات" title="منتجات أصلية بكفالة حقيقية" subtitle="نوفر ألواحاً وإنفرترات وبطاريات من أفضل الماركات العالمية. الأسعار تقريبية وتتغير حسب السوق." />
      <div className="container-x py-12">
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          {[{ value: 'all', label: 'الكل' }, ...cats].map((c) => (
            <button key={c.value} onClick={() => setCat(c.value)} className={cx('px-5 py-2 rounded-full font-bold text-sm transition', cat === c.value ? 'bg-primary-600 text-white' : 'bg-white dark:bg-dark-card text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700')}>{c.label}</button>
          ))}
        </div>
        {list.length === 0 && <p className="text-center text-gray-500 py-16">لا توجد منتجات حالياً.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {list.map((p) => (
            <div key={p._id} className="card overflow-hidden flex flex-col">
              <div className="h-48 bg-gray-100 dark:bg-gray-800 flex items-center justify-center relative">
                {p.imageUrl ? <img src={p.imageUrl} alt={p.name} loading="lazy" className="w-full h-full object-cover" /> : <Icon name={catIcon[p.category]} size={64} className="text-primary-300" />}
                {p.brand && <span className="absolute top-3 right-3 bg-white/90 dark:bg-black/70 text-xs font-bold px-2.5 py-1 rounded-full">{p.brand}</span>}
                {!p.inStock && <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1"><PackageX size={12} /> غير متوفر</span>}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{p.name}</h3>
                {p.description && <p className="text-sm text-gray-500 mb-3">{p.description}</p>}
                <ul className="space-y-1 mb-4 flex-1">
                  {p.specs.map((s) => <li key={s} className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1.5"><Check size={14} className="text-primary-500" />{s}</li>)}
                </ul>
                {p.warrantyYears > 0 && <div className="text-xs text-primary-700 dark:text-primary-300 font-bold flex items-center gap-1 mb-3"><ShieldCheck size={14} /> كفالة {p.warrantyYears} سنوات</div>}
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xl font-extrabold text-gray-900 dark:text-white">{p.showPrice && p.priceUsd ? `${fmtNumber(p.priceUsd)}$` : <span className="text-sm text-gray-500">السعر عند الطلب</span>}</div>
                  <div className="flex gap-1.5">
                    {wa && <a href={waLink(wa, `مرحباً، أستفسر عن: ${p.name}`)} target="_blank" rel="noopener noreferrer" className="btn btn-sm bg-[#25D366] text-white" aria-label="استفسار واتساب"><WhatsAppIcon size={16} /></a>}
                    <button onClick={() => order(p)} className="btn btn-sm bg-primary-600 text-white hover:bg-primary-700">اطلب</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default Products;
