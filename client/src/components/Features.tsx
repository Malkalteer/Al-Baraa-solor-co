import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SiteContext';
import { fmtNumber } from '../lib/format';
import Icon from './Icon';

const colors = ['bg-yellow-400', 'bg-green-400', 'bg-blue-400', 'bg-pink-400', 'bg-orange-400', 'bg-cyan-400'];

const Features: React.FC = () => {
  const s = useSettings();
  const features = s?.features || [];
  if (!features.length) return null;
  return (
    <section className="py-20 bg-primary-600 dark:bg-primary-900 text-white relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
      <div className="container-x relative z-10">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">لماذا تختار {s?.company?.shortName || 'البراء'}؟</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={f.title} className="flex flex-col items-center text-center p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/10">
              <div className={`w-14 h-14 ${colors[i % colors.length]} text-black rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                <Icon name={f.icon || 'ShieldCheck'} size={28} />
              </div>
              <h3 className="text-xl font-bold mb-2">{f.title}</h3>
              <p className="text-gray-100/90 text-sm leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 bg-black/25 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold mb-2">أكثر من {fmtNumber(s?.stats?.projects || 0)} مشروع ناجح</h3>
            <p className="text-gray-200">من دمشق إلى حلب، نفخر بخدمة أهلنا في كل مكان.</p>
          </div>
          <Link to="/projects" className="bg-white text-primary-900 px-6 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors">
            شاهد معرض الأعمال
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Features;
