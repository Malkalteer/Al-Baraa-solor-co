import React, { useState } from 'react';
import { fmtNumber } from '../../lib/format';

/** Single-series column chart (orders per day). One hue, hover tooltip, recessive grid. */
export const ColumnChart: React.FC<{ data: { label: string; value: number; tip: string }[]; height?: number; title: string }> = ({ data, height = 180, title }) => {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const nice = Math.max(2, Math.ceil(max / 2) * 2);
  const ticks = [0, nice / 2, nice];
  return (
    <figure className="relative" aria-label={title}>
      <div className="flex">
        <div className="flex flex-col justify-between text-[11px] text-gray-400 pl-2 text-left" style={{ height }} dir="ltr">
          {[...ticks].reverse().map((t) => <span key={t} className="leading-none">{t}</span>)}
        </div>
        <div className="relative flex-1" style={{ height }} dir="ltr">
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-gray-100 dark:border-gray-800" style={{ bottom: `${(t / nice) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {data.map((d, i) => (
              <div key={i} className="flex-1 h-full flex items-end relative cursor-default" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0} aria-label={d.tip}>
                <div
                  className={`w-full max-w-[18px] mx-auto rounded-t-[4px] transition-colors ${hover === i ? 'bg-primary-700 dark:bg-primary-300' : 'bg-primary-500 dark:bg-primary-400'}`}
                  style={{ height: d.value ? `${(d.value / nice) * 100}%` : 0, minHeight: d.value ? 3 : 0 }}
                />
              </div>
            ))}
          </div>
          {hover !== null && (
            <div className="absolute -top-2 z-10 pointer-events-none bg-gray-900 text-white text-xs rounded-lg px-2.5 py-1.5 whitespace-nowrap shadow-lg"
              style={{ left: `${((hover + 0.5) / data.length) * 100}%`, transform: 'translate(-50%, -100%)' }} dir="rtl">
              {data[hover].tip}
            </div>
          )}
        </div>
      </div>
      <div className="flex justify-between text-[11px] text-gray-400 mt-2 pr-6" dir="ltr">
        <span>{data[0]?.label}</span>
        <span>{data[Math.floor(data.length / 2)]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </figure>
  );
};

/** Ranked horizontal bars with direct value labels (single series). */
export const BarList: React.FC<{ data: { label: string; value: number; color?: string }[]; empty?: string }> = ({ data, empty = 'لا توجد بيانات بعد' }) => {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  if (!data.length) return <p className="text-sm text-gray-400 py-6 text-center">{empty}</p>;
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label} title={`${d.label}: ${d.value} (${Math.round((d.value / total) * 100)}%)`}>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
              {d.color && <span className={`w-2 h-2 rounded-full ${d.color}`} />}
              {d.label}
            </span>
            <span className="text-gray-500 tabular-nums">{fmtNumber(d.value)} <span className="text-gray-400 text-xs">({Math.round((d.value / total) * 100)}%)</span></span>
          </div>
          <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
            <div className="h-full rounded-full bg-primary-500 dark:bg-primary-400" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
};
