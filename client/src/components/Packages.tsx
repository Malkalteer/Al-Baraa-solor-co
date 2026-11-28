import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sun, Battery, Zap, Star } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { fmtNumber, cx } from '../lib/format';
import SectionHeader from './SectionHeader';
import type { Package } from '../types';

const Packages: React.FC = () => {
  const { data } = useSite();
  const navigate = useNavigate();
  const packages = data?.packages || [];
  if (!packages.length || data?.settings.sections?.showPackages === false) return null;

  const order = (p: Package) =>
    navigate('/order', {
      state: {
        source: 'package',
        serviceType: 'home',
        message: `أرغب بطلب ${p.name}`,
        details: { packageId: p._id, packageName: p.name, system: { panels: p.panels, inverterKw: p.inverterKw, batteryKwh: p.batteryKwh, estimatedCostUsd: p.priceUsd } },
      },
    });

  return (
    <section id="packages" className="py-20 bg-gray-50 dark:bg-[#162032]">
      <div className="container-x">
        <SectionHeader kicker="باقات جاهزة" title="اختر الباقة المناسبة لك" subtitle="باقات مصممة مسبقاً تناسب أغلب الاحتياجات، مع إمكانية التعديل حسب طلبك." />
        <div className={cx('grid gap-6 grid-cols-1 md:grid-cols-2', packages.length >= 3 && 'lg:grid-cols-3', packages.length >= 4 && 'xl:grid-cols-4')}>
          {packages.map((p) => (
            <div
              key={p._id}
              className={cx(
                'relative rounded-3xl p-7 flex flex-col transition-all hover:-translate-y-1',
                p.popular
                  ? 'bg-gradient-to-b from-primary-600 to-primary-800 text-white shadow-2xl shadow-primary-600/30 ring-4 ring-primary-300/40'
                  : 'bg-white dark:bg-dark-card border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl'
              )}
            >
              {p.popular && (
                <span className="absolute -top-3 right-6 bg-yellow-400 text-black text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1">
                  <Star size={12} fill="currentColor" /> الأكثر طلباً
                </span>
              )}
              <h3 className={cx('text-xl font-extrabold mb-1', !p.popular && 'text-gray-900 dark:text-white')}>{p.name}</h3>
              <p className={cx('text-sm mb-5 min-h-[2.5rem]', p.popular ? 'text-primary-100' : 'text-gray-500 dark:text-gray-400')}>{p.suitableFor}</p>

              <div className="flex items-end gap-1 mb-5">
                {p.showPrice && p.priceUsd ? (
                  <>
                    <span className="text-4xl font-extrabold">{fmtNumber(p.priceUsd)}</span>
                    <span className={cx('text-lg font-bold mb-1', p.popular ? 'text-primary-100' : 'text-gray-500')}>$</span>
                    <span className={cx('text-xs mb-2 mr-1', p.popular ? 'text-primary-100' : 'text-gray-400')}>تقريباً</span>
                  </>
                ) : (
                  <span className="text-2xl font-extrabold">السعر عند الطلب</span>
                )}
              </div>

              <div className={cx('grid grid-cols-3 gap-2 mb-5 text-center text-xs font-bold', p.popular ? 'text-white' : 'text-gray-700 dark:text-gray-200')}>
                <div className={cx('rounded-xl py-2', p.popular ? 'bg-white/10' : 'bg-gray-50 dark:bg-gray-800')}><Sun size={18} className="mx-auto mb-1 text-yellow-400" />{p.panels} ألواح</div>
                <div className={cx('rounded-xl py-2', p.popular ? 'bg-white/10' : 'bg-gray-50 dark:bg-gray-800')}><Zap size={18} className="mx-auto mb-1 text-orange-400" />{p.inverterKw} كيلو</div>
                <div className={cx('rounded-xl py-2', p.popular ? 'bg-white/10' : 'bg-gray-50 dark:bg-gray-800')}><Battery size={18} className="mx-auto mb-1 text-emerald-400" />{p.batteryKwh} ك.و.س</div>
              </div>

              <ul className="space-y-2.5 mb-7 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check size={18} className={cx('shrink-0', p.popular ? 'text-yellow-300' : 'text-primary-500')} />
                    <span className={p.popular ? 'text-white' : 'text-gray-600 dark:text-gray-300'}>{f}</span>
                  </li>
                ))}
              </ul>
              <button onClick={() => order(p)} className={cx('btn w-full py-3', p.popular ? 'bg-white text-primary-700 hover:bg-gray-100' : 'bg-primary-600 hover:bg-primary-700 text-white')}>
                اطلب هذه الباقة
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Packages;
