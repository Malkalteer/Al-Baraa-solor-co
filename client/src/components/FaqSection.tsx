import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { cx } from '../lib/format';
import SectionHeader from './SectionHeader';

const FaqSection: React.FC = () => {
  const { data } = useSite();
  const [open, setOpen] = useState<string | null>(null);
  const faqs = data?.faqs || [];
  if (!faqs.length || data?.settings.sections?.showFaq === false) return null;
  return (
    <section id="faq" className="py-20 bg-gray-50 dark:bg-[#162032]">
      <div className="max-w-3xl mx-auto px-4">
        <SectionHeader kicker="الأسئلة الشائعة" title="عندك سؤال؟" />
        <div className="space-y-3">
          {faqs.map((f) => {
            const isOpen = open === f._id;
            return (
              <div key={f._id} className="card overflow-hidden">
                <button onClick={() => setOpen(isOpen ? null : f._id)} className="w-full flex items-center justify-between gap-4 p-5 text-right font-bold text-gray-900 dark:text-white" aria-expanded={isOpen}>
                  {f.question}
                  <ChevronDown className={cx('shrink-0 transition-transform text-primary-600', isOpen && 'rotate-180')} />
                </button>
                {isOpen && <div className="px-5 pb-5 text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">{f.answer}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
