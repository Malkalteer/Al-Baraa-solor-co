import React from 'react';

const SectionHeader: React.FC<{ kicker: string; title: string; subtitle?: string; center?: boolean }> = ({ kicker, title, subtitle, center = true }) => (
  <div className={center ? 'text-center mb-14' : 'mb-10'}>
    <span className="section-kicker">{kicker}</span>
    <h2 className="section-title">{title}</h2>
    {subtitle && <p className={`text-gray-600 dark:text-gray-400 ${center ? 'max-w-2xl mx-auto' : ''}`}>{subtitle}</p>}
  </div>
);

export default SectionHeader;
