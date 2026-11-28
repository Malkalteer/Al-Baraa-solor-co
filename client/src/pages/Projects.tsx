import React, { useMemo, useState } from 'react';
import { MapPin, Zap, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import PageHeader from '../components/PageHeader';
import CtaBanner from '../components/CtaBanner';
import { PROJECT_CATEGORIES } from '../lib/constants';
import { useSeo } from '../lib/useSeo';
import { cx } from '../lib/format';
import type { Project } from '../types';

const Projects: React.FC = () => {
  useSeo('معرض الأعمال', 'مشاريع الطاقة الشمسية التي نفذتها البراء في مختلف المحافظات السورية.');
  const projects = useSite().data?.projects || [];
  const [cat, setCat] = useState('all');
  const [gov, setGov] = useState('all');
  const [open, setOpen] = useState<Project | null>(null);
  const governorates = useMemo(() => [...new Set(projects.map((p) => p.governorate).filter(Boolean))], [projects]);
  const list = projects.filter((p) => (cat === 'all' || p.category === cat) && (gov === 'all' || p.governorate === gov));

  return (
    <>
      <PageHeader kicker="معرض الأعمال" title="مشاريع نفخر بها" subtitle="نماذج من منظومات الطاقة الشمسية التي صممناها وركبناها في مختلف المحافظات السورية." />
      <div className="container-x py-12">
        <div className="flex flex-wrap gap-2 justify-center mb-4">
          {[{ value: 'all', label: 'الكل' }, ...PROJECT_CATEGORIES].map((c) => (
            <button key={c.value} onClick={() => setCat(c.value)} className={cx('px-5 py-2 rounded-full font-bold text-sm transition', cat === c.value ? 'bg-primary-600 text-white' : 'bg-white dark:bg-dark-card text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700')}>{c.label}</button>
          ))}
        </div>
        {governorates.length > 1 && (
          <div className="flex justify-center mb-10">
            <select className="input w-auto py-2" value={gov} onChange={(e) => setGov(e.target.value)} aria-label="المحافظة">
              <option value="all">كل المحافظات</option>
              {governorates.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
        )}
        {list.length === 0 ? (
          <p className="text-center text-gray-500 py-16">لا توجد مشاريع ضمن هذا التصنيف حالياً.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((p) => (
              <button key={p._id} onClick={() => setOpen(p)} className="text-right card overflow-hidden group hover:shadow-xl transition-all">
                <div className="h-60 overflow-hidden relative">
                  <img src={p.imageUrl} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  {p.capacity && <div className="absolute top-4 right-4 bg-white/90 dark:bg-black/70 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-primary-700 dark:text-primary-300 flex items-center gap-1"><Zap size={14} />{p.capacity}</div>}
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{p.title}</h3>
                  <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-sm"><MapPin size={16} className="text-primary-500" />{p.location}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4" onClick={() => setOpen(null)} role="dialog" aria-modal="true">
          <div className="bg-white dark:bg-dark-card rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="relative">
              <img src={open.imageUrl} alt={open.title} className="w-full max-h-[50vh] object-cover rounded-t-3xl" />
              <button onClick={() => setOpen(null)} className="absolute top-4 left-4 bg-black/60 text-white rounded-full p-2" aria-label="إغلاق"><X size={20} /></button>
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2">{open.title}</h3>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                <span className="flex items-center gap-1"><MapPin size={16} />{open.location}</span>
                {open.capacity && <span className="flex items-center gap-1"><Zap size={16} />{open.capacity}</span>}
              </div>
              {open.description && <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line mb-4">{open.description}</p>}
              {!!open.gallery?.length && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {open.gallery.map((g) => <img key={g} src={g} alt="" loading="lazy" className="rounded-xl h-32 w-full object-cover" />)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <CtaBanner />
    </>
  );
};

export default Projects;
