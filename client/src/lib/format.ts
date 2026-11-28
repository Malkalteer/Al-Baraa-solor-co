export const toLatinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0));

export const fmtNumber = (n: number | undefined | null, digits = 0) =>
  n === undefined || n === null || Number.isNaN(n)
    ? '-'
    : new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(n);

export const fmtUsd = (n: number | undefined | null) => (n ? `${fmtNumber(n)}$` : '-');

export const fmtDate = (d?: string | Date, withTime = false) => {
  if (!d) return '-';
  const date = new Date(d);
  return new Intl.DateTimeFormat('ar-SY-u-nu-latn', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date);
};

export const timeAgo = (d: string) => {
  const diff = (Date.now() - new Date(d).getTime()) / 1000;
  if (diff < 60) return 'الآن';
  if (diff < 3600) return `قبل ${Math.floor(diff / 60)} دقيقة`;
  if (diff < 86400) return `قبل ${Math.floor(diff / 3600)} ساعة`;
  if (diff < 86400 * 30) return `قبل ${Math.floor(diff / 86400)} يوم`;
  return fmtDate(d);
};

/** Display an international number (963944123456) as +963 944 123 456 */
export const fmtPhone = (p?: string) => {
  if (!p) return '';
  const d = p.replace(/\D/g, '');
  if (d.startsWith('963') && d.length === 12) return `+963 ${d.slice(3, 6)} ${d.slice(6, 9)} ${d.slice(9)}`;
  return d ? `+${d}` : p;
};

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
