import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import Icon from './Icon';
import SectionHeader from './SectionHeader';

const Services: React.FC = () => {
  const services = useSite().data?.services || [];
  if (!services.length) return null;
  return (
    <section id="services" className="py-20 bg-white dark:bg-dark-bg">
      <div className="container-x">
        <SectionHeader kicker="خدماتنا" title="حلول الطاقة البديلة في سوريا" subtitle="حزمة خدمات متكاملة لتأمين الكهرباء المستدامة لمنزلك أو مشروعك، من الكشف والتصميم حتى التركيب والصيانة." />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((s) => (
            <div key={s._id} className="bg-gray-50 dark:bg-dark-card p-7 rounded-2xl hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 group border border-gray-100 dark:border-gray-800 flex flex-col">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                <Icon name={s.icon} size={36} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{s.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm flex-1">{s.description}</p>
              <Link to="/order" className="mt-5 inline-flex items-center gap-1 text-primary-600 dark:text-primary-400 font-bold text-sm hover:gap-2 transition-all">
                اطلب الخدمة <ArrowLeft size={16} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
