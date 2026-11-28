import React from 'react';
import { Star, Quote } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SectionHeader from './SectionHeader';

const Testimonials: React.FC = () => {
  const { data } = useSite();
  const list = data?.testimonials || [];
  if (!list.length || data?.settings.sections?.showTestimonials === false) return null;
  return (
    <section className="py-20 bg-white dark:bg-dark-bg">
      <div className="container-x">
        <SectionHeader kicker="آراء زبائننا" title="ثقة نعتز بها" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((t) => (
            <figure key={t._id} className="card p-7 relative">
              <Quote className="absolute top-5 left-5 text-primary-100 dark:text-primary-900" size={48} />
              <div className="flex gap-0.5 mb-4" aria-label={`تقييم ${t.rating} من 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={18} className={i < t.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'} fill="currentColor" />
                ))}
              </div>
              <blockquote className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6 relative">"{t.text}"</blockquote>
              <figcaption className="flex items-center gap-3">
                {t.imageUrl ? (
                  <img src={t.imageUrl} alt={t.name} className="w-11 h-11 rounded-full object-cover" />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 flex items-center justify-center font-bold">{t.name.charAt(0)}</div>
                )}
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">{t.name}</div>
                  <div className="text-xs text-gray-500">{t.location}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
