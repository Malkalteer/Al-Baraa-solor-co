import React from 'react';
import { Sun } from 'lucide-react';
import { useSettings } from '../context/SiteContext';
import { cx } from '../lib/format';

const Logo: React.FC<{ light?: boolean; compact?: boolean }> = ({ light, compact }) => {
  const s = useSettings();
  const name = s?.company?.shortName || 'البراء';
  const tagline = s?.company?.tagline || 'للطاقة الشمسية';
  return (
    <div className="flex items-center gap-2">
      {s?.company?.logoUrl ? (
        <img src={s.company.logoUrl} alt={name} className="w-10 h-10 rounded-full object-cover" />
      ) : (
        <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shrink-0">
          <Sun className="text-white w-6 h-6" />
        </div>
      )}
      {!compact && (
        <div>
          <div className={cx('text-2xl font-bold leading-none', light ? 'text-white' : 'text-gray-900 dark:text-white')}>{name}</div>
          <span className={cx('text-xs font-medium', light ? 'text-primary-300' : 'text-primary-600 dark:text-primary-400')}>{tagline}</span>
        </div>
      )}
    </div>
  );
};

export default Logo;
