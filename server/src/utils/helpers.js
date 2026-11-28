/** Wraps an async route handler so thrown errors reach the error middleware (Express 4). */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Normalises a phone number to international digits without "+".
 * Syrian local numbers (09xxxxxxxx / 9xxxxxxxx) are converted to 963 prefix.
 */
export function normalizePhone(input = '') {
  // Convert Arabic-Indic / Persian digits, then keep digits only
  let d = String(input)
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[^\d]/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '963' + d.slice(1);
  else if (d.length === 9 && d.startsWith('9')) d = '963' + d;
  return d;
}

/** Compare two phone numbers by their last 9 digits. */
export function samePhone(a, b) {
  const x = normalizePhone(a);
  const y = normalizePhone(b);
  return x.length >= 7 && y.length >= 7 && x.slice(-9) === y.slice(-9);
}

export function escapeRegex(s = '') {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Remove fields clients must never set directly. */
export function stripMeta(body = {}) {
  const { _id, __v, createdAt, updatedAt, ...rest } = body || {};
  return rest;
}

export function csvEscape(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(headers, rows) {
  const lines = [headers.map(csvEscape).join(',')];
  for (const r of rows) lines.push(r.map(csvEscape).join(','));
  // BOM so Excel opens Arabic text correctly
  return '﻿' + lines.join('\r\n');
}
