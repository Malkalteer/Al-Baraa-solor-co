import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, Search } from 'lucide-react';
import { api } from '../../lib/api';
import { cx } from '../../lib/format';
import Icon, { ICONS } from '../../components/Icon';
import { Empty, Field, GalleryInput, ImageInput, ListInput, Modal, PageTitle, Spinner, Toggle, useToast } from '../components/ui';

export type FieldDef = {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'boolean' | 'image' | 'gallery' | 'list' | 'select' | 'icon' | 'date';
  options?: readonly { value: string; label: string }[];
  required?: boolean;
  hint?: string;
  full?: boolean;
  dir?: 'ltr';
};

export interface CrudConfig<T> {
  endpoint: string;
  title: string;
  subtitle?: string;
  singular: string;
  fields: FieldDef[];
  defaults: Partial<T>;
  sortable?: boolean;
  searchable?: boolean;
  hasActive?: boolean;
  renderItem: (item: T) => React.ReactNode;
  image?: (item: T) => string | undefined;
}

type Item = { _id: string; active?: boolean; [k: string]: unknown };

function CrudPage<T extends Item>({ config }: { config: CrudConfig<T> }) {
  const [items, setItems] = useState<T[] | null>(null);
  const [editing, setEditing] = useState<Partial<T> | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const { toast, toastNode } = useToast();
  const hasActive = config.hasActive !== false;

  const load = useCallback(async (query = '') => {
    try {
      setItems(await api.get<T[]>(`${config.endpoint}${query ? `?q=${encodeURIComponent(query)}` : ''}`));
    } catch (e) {
      toast((e as Error).message, 'err');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.endpoint]);

  useEffect(() => {
    setItems(null);
    load();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErr('');
    try {
      const body = { ...editing } as Record<string, unknown>;
      if (body._id) await api.put(`${config.endpoint}/${body._id}`, body);
      else await api.post(config.endpoint, { ...body, order: items?.length || 0 });
      setEditing(null);
      toast('تم الحفظ');
      load(q);
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: T) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    try {
      await api.del(`${config.endpoint}/${item._id}`);
      toast('تم الحذف');
      load(q);
    } catch (e) {
      toast((e as Error).message, 'err');
    }
  };

  const toggleActive = async (item: T) => {
    await api.put(`${config.endpoint}/${item._id}`, { active: !item.active });
    load(q);
  };

  const move = async (index: number, dir: -1 | 1) => {
    if (!items) return;
    const list = [...items];
    const j = index + dir;
    if (j < 0 || j >= list.length) return;
    [list[index], list[j]] = [list[j], list[index]];
    setItems(list);
    await api.post(`${config.endpoint}/reorder`, { ids: list.map((x) => x._id) });
  };

  const setField = (name: string, value: unknown) => setEditing((e) => ({ ...(e || {}), [name]: value }) as Partial<T>);

  return (
    <>
      <PageTitle title={config.title} subtitle={config.subtitle} actions={<button onClick={() => { setErr(''); setEditing({ ...config.defaults }); }} className="btn-primary btn-sm"><Plus size={16} /> إضافة {config.singular}</button>} />
      {config.searchable && (
        <form onSubmit={(e) => { e.preventDefault(); load(q); }} className="relative mb-4 max-w-md">
          <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input py-2 pr-10" placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
      )}
      {!items ? <Spinner /> : items.length === 0 ? (
        <Empty text="لا توجد عناصر بعد" action={<button onClick={() => setEditing({ ...config.defaults })} className="btn-primary btn-sm"><Plus size={16} /> إضافة</button>} />
      ) : (
        <div className="card divide-y divide-gray-100 dark:divide-gray-800">
          {items.map((item, i) => (
            <div key={item._id} className={cx('flex items-center gap-4 p-4', hasActive && item.active === false && 'opacity-50')}>
              {config.image && (
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                  {config.image(item) && <img src={config.image(item)} alt="" className="w-full h-full object-cover" />}
                </div>
              )}
              <div className="flex-1 min-w-0">{config.renderItem(item)}</div>
              <div className="flex items-center gap-1 shrink-0">
                {config.sortable !== false && (
                  <>
                    <button onClick={() => move(i, -1)} disabled={i === 0} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30" aria-label="أعلى"><ArrowUp size={16} /></button>
                    <button onClick={() => move(i, 1)} disabled={i === items.length - 1} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30" aria-label="أسفل"><ArrowDown size={16} /></button>
                  </>
                )}
                {hasActive && <button onClick={() => toggleActive(item)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" title={item.active === false ? 'إظهار' : 'إخفاء'}>{item.active === false ? <EyeOff size={16} /> : <Eye size={16} />}</button>}
                <button onClick={() => { setErr(''); setEditing({ ...item }); }} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="تعديل"><Pencil size={16} /></button>
                <button onClick={() => remove(item)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" aria-label="حذف"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? `تعديل ${config.singular}` : `إضافة ${config.singular}`} wide>
        {editing && (
          <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
            {config.fields.map((f) => {
              const v = (editing as Record<string, unknown>)[f.name];
              const full = f.full || ['textarea', 'image', 'gallery', 'list', 'icon'].includes(f.type);
              return (
                <Field key={f.name} label={f.label + (f.required ? ' *' : '')} hint={f.hint} className={full ? 'sm:col-span-2' : ''}>
                  {f.type === 'text' && <input className="input" dir={f.dir} value={(v as string) ?? ''} onChange={(e) => setField(f.name, e.target.value)} required={f.required} />}
                  {f.type === 'textarea' && <textarea className="input min-h-[100px]" value={(v as string) ?? ''} onChange={(e) => setField(f.name, e.target.value)} required={f.required} />}
                  {f.type === 'number' && <input type="number" step="any" className="input" value={(v as number) ?? ''} onChange={(e) => setField(f.name, e.target.value === '' ? '' : Number(e.target.value))} required={f.required} />}
                  {f.type === 'date' && <input type="date" className="input" value={v ? String(v).slice(0, 10) : ''} onChange={(e) => setField(f.name, e.target.value || null)} required={f.required} />}
                  {f.type === 'boolean' && <div className="pt-2"><Toggle checked={!!v} onChange={(x) => setField(f.name, x)} label={v ? 'نعم' : 'لا'} /></div>}
                  {f.type === 'select' && (
                    <select className="input" value={(v as string) ?? ''} onChange={(e) => setField(f.name, e.target.value)} required={f.required}>
                      {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  )}
                  {f.type === 'image' && <ImageInput value={(v as string) || ''} onChange={(x) => setField(f.name, x)} />}
                  {f.type === 'gallery' && <GalleryInput value={(v as string[]) || []} onChange={(x) => setField(f.name, x)} />}
                  {f.type === 'list' && <ListInput value={(v as string[]) || []} onChange={(x) => setField(f.name, x)} />}
                  {f.type === 'icon' && <IconPicker value={(v as string) || ''} onChange={(x) => setField(f.name, x)} />}
                </Field>
              );
            })}
            {err && <div className="sm:col-span-2 text-sm text-red-600 font-bold">{err}</div>}
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline">إلغاء</button>
              <button className="btn-primary" disabled={saving}>حفظ</button>
            </div>
          </form>
        )}
      </Modal>
      {toastNode}
    </>
  );
}

export const IconPicker: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {Object.keys(ICONS).map((k) => (
      <button type="button" key={k} onClick={() => onChange(k)} title={k} className={cx('w-11 h-11 rounded-xl flex items-center justify-center border-2 transition', value === k ? 'border-primary-500 bg-primary-50 text-primary-600 dark:bg-primary-900/30' : 'border-gray-100 dark:border-gray-700 text-gray-500 hover:border-gray-300')}>
        <Icon name={k} size={20} />
      </button>
    ))}
  </div>
);

export default CrudPage;
