import React, { useEffect, useRef, useState } from 'react';
import { X, Loader2, ImagePlus, Trash2, Plus, GripVertical } from 'lucide-react';
import { uploadImage } from '../../lib/api';
import { cx } from '../../lib/format';
import { STATUS_MAP } from '../../lib/constants';
import type { OrderStatus } from '../../types';

export const Spinner: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cx('flex justify-center py-16', className)}><Loader2 className="animate-spin text-primary-500" size={32} /></div>
);

export const PageTitle: React.FC<{ title: string; subtitle?: string; actions?: React.ReactNode }> = ({ title, subtitle, actions }) => (
  <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{title}</h1>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);

export const StatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const s = STATUS_MAP[status];
  return (
    <span className={cx('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap', s?.color)}>
      <span className={cx('w-1.5 h-1.5 rounded-full', s?.dot)} />
      {s?.label || status}
    </span>
  );
};

export const Modal: React.FC<{ open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }> = ({ open, onClose, title, children, wide }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] bg-black/50 flex items-start sm:items-center justify-center p-3 overflow-y-auto" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={cx('bg-white dark:bg-dark-card rounded-2xl w-full shadow-2xl my-8', wide ? 'max-w-3xl' : 'max-w-lg')} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="إغلاق"><X size={20} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

export const Field: React.FC<{ label: string; hint?: string; children: React.ReactNode; className?: string }> = ({ label, hint, children, className }) => (
  <label className={cx('block', className)}>
    <span className="label">{label}</span>
    {children}
    {hint && <span className="block text-xs text-gray-500 mt-1">{hint}</span>}
  </label>
);

export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
  <label className="flex items-center gap-3 cursor-pointer select-none">
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cx('relative w-11 h-6 rounded-full transition shrink-0', checked ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600')}>
      <span className={cx('absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all', checked ? 'right-0.5' : 'right-[22px]')} />
    </button>
    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{label}</span>
  </label>
);

export const ImageInput: React.FC<{ value: string; onChange: (url: string) => void }> = ({ value, onChange }) => {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      onChange(await uploadImage(f));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <div className="flex gap-3 items-start">
        <div className="w-24 h-24 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0">
          {busy ? <Loader2 className="animate-spin text-primary-500" /> : value ? <img src={value} alt="" className="w-full h-full object-cover" /> : <ImagePlus className="text-gray-300" />}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <button type="button" onClick={() => ref.current?.click()} className="btn-outline btn-sm"><ImagePlus size={16} /> رفع صورة</button>
            {value && <button type="button" onClick={() => onChange('')} className="btn-outline btn-sm text-red-600"><Trash2 size={16} /></button>}
          </div>
          <input className="input py-2 text-xs" dir="ltr" placeholder="أو الصق رابط صورة https://..." value={value || ''} onChange={(e) => onChange(e.target.value)} />
          {err && <p className="text-xs text-red-600">{err}</p>}
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
    </div>
  );
};

export const GalleryInput: React.FC<{ value: string[]; onChange: (v: string[]) => void }> = ({ value = [], onChange }) => {
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) urls.push(await uploadImage(f));
      onChange([...value, ...urls]);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-wrap gap-2">
      {value.map((u, i) => (
        <div key={u + i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
          <img src={u} alt="" className="w-full h-full object-cover" />
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="absolute top-1 left-1 bg-black/60 text-white rounded-full p-0.5" aria-label="حذف"><X size={14} /></button>
        </div>
      ))}
      <button type="button" onClick={() => ref.current?.click()} className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-400 hover:text-primary-500">
        {busy ? <Loader2 className="animate-spin" /> : <Plus />}
      </button>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
    </div>
  );
};

export const ListInput: React.FC<{ value: string[]; onChange: (v: string[]) => void; placeholder?: string }> = ({ value = [], onChange, placeholder }) => {
  const [draft, setDraft] = useState('');
  const add = () => {
    if (!draft.trim()) return;
    onChange([...value, draft.trim()]);
    setDraft('');
  };
  return (
    <div className="space-y-2">
      {value.map((v, i) => (
        <div key={i} className="flex gap-2 items-center">
          <GripVertical size={16} className="text-gray-300 shrink-0" />
          <input className="input py-2" value={v} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="p-2 text-gray-400 hover:text-red-500" aria-label="حذف"><Trash2 size={16} /></button>
        </div>
      ))}
      <div className="flex gap-2">
        <input className="input py-2" value={draft} placeholder={placeholder || 'أضف عنصراً...'} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button type="button" onClick={add} className="btn-outline btn-sm"><Plus size={16} /></button>
      </div>
    </div>
  );
};

export const Empty: React.FC<{ text: string; action?: React.ReactNode }> = ({ text, action }) => (
  <div className="card p-12 text-center text-gray-500">
    <p className="mb-4">{text}</p>
    {action}
  </div>
);

export function useToast() {
  const [msg, setMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3500);
    return () => clearTimeout(t);
  }, [msg]);
  const node = msg ? (
    <div className={cx('fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] px-5 py-3 rounded-xl shadow-xl font-bold text-sm text-white', msg.type === 'ok' ? 'bg-gray-900' : 'bg-red-600')} role="status">
      {msg.text}
    </div>
  ) : null;
  return { toast: (text: string, type: 'ok' | 'err' = 'ok') => setMsg({ text, type }), toastNode: node };
}
