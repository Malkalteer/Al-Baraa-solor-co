import { toLatinDigits } from './format';

/** Normalise any phone to the international digits wa.me expects (Syrian numbers default to 963). */
export function waNumber(phone = '') {
  let d = toLatinDigits(phone).replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '963' + d.slice(1);
  else if (d.length === 9 && d.startsWith('9')) d = '963' + d;
  return d;
}

export function waLink(phone: string, text?: string) {
  const n = waNumber(phone);
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/** Replace {placeholders} in admin message templates. Unknown/empty values become "___" for staff to fill in. */
export function fillTemplate(body: string, vars: Record<string, string | number | undefined>) {
  return body.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? (vars[k] !== undefined && vars[k] !== '' ? String(vars[k]) : '___') : m));
}

export function openWhatsApp(phone: string, text?: string) {
  window.open(waLink(phone, text), '_blank', 'noopener');
}
