import React from 'react';

const PageHeader: React.FC<{ title: string; subtitle?: string; kicker?: string }> = ({ title, subtitle, kicker }) => (
  <div className="pt-32 pb-12 bg-gradient-to-b from-primary-50 to-gray-50 dark:from-[#102a23] dark:to-dark-bg">
    <div className="container-x text-center">
      {kicker && <span className="section-kicker">{kicker}</span>}
      <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white mt-2 mb-4">{title}</h1>
      {subtitle && <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg">{subtitle}</p>}
    </div>
  </div>
);

export default PageHeader;
