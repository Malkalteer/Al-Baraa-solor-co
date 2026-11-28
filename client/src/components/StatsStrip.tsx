import React from 'react';
import { useSettings } from '../context/SiteContext';
import { fmtNumber } from '../lib/format';

const StatsStrip: React.FC = () => {
  const st = useSettings()?.stats;
  if (!st) return null;
  const items = [
    { v: st.projects, label: 'مشروع منفذ', plus: true },
    { v: st.customers, label: 'زبون سعيد', plus: true },
    { v: st.years, label: 'سنوات خبرة', plus: true },
    { v: st.warrantyYears, label: 'سنة كفالة على الألواح', plus: false },
  ].filter((x) => x.v);
  return (
    <section className="relative z-10 -mt-12">
      <div className="container-x">
        <div className="card grid grid-cols-2 md:grid-cols-4 divide-x divide-x-reverse divide-gray-100 dark:divide-gray-800 shadow-xl">
          {items.map((x) => (
            <div key={x.label} className="p-5 md:p-7 text-center">
              <div className="text-3xl md:text-4xl font-extrabold text-primary-600 dark:text-primary-400">
                {x.plus && '+'}{fmtNumber(x.v)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1 font-semibold">{x.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsStrip;
