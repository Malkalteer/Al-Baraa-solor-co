import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const ProjectsMarquee: React.FC = () => {
  const projects = (useSite().data?.projects || []).filter((p) => p.featured !== false);
  if (!projects.length) return null;
  const items = [...projects, ...projects, ...projects];
  return (
    <section id="projects" className="py-20 bg-gray-50 dark:bg-[#162032] overflow-hidden">
      <div className="container-x mb-10 flex justify-between items-end">
        <div>
          <span className="section-kicker">معرض الأعمال</span>
          <h2 className="section-title mb-0">مشاريعنا المميزة</h2>
        </div>
        <Link to="/projects" className="flex items-center gap-1 text-primary-600 dark:text-primary-400 font-bold hover:gap-2 transition-all">
          جميع المشاريع <ArrowLeft size={20} />
        </Link>
      </div>
      <div className="relative w-full" dir="ltr">
        <div className="absolute left-0 top-0 bottom-0 w-16 md:w-40 z-10 bg-gradient-to-r from-gray-50 dark:from-[#162032] to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-16 md:w-40 z-10 bg-gradient-to-l from-gray-50 dark:from-[#162032] to-transparent pointer-events-none" />
        <div className="flex overflow-hidden">
          <div className="flex animate-marquee gap-6 py-4 hover:[animation-play-state:paused]">
            {items.map((p, i) => (
              <Link to="/projects" key={`${p._id}-${i}`} dir="rtl" className="relative w-[280px] md:w-[380px] h-[300px] md:h-[340px] flex-shrink-0 rounded-3xl overflow-hidden shadow-lg group">
                <img src={p.imageUrl} alt={`مشروع طاقة شمسية: ${p.title} في ${p.location}`} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-6 text-right">
                  <h3 className="text-white text-xl font-bold mb-1">{p.title}</h3>
                  <div className="text-gray-300 text-sm flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-primary-500" />{p.location}</div>
                  {p.capacity && <div className="text-primary-300 text-xs mt-2 font-bold">⚡ {p.capacity}</div>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectsMarquee;
