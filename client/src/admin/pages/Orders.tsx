import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Download, Plus, LayoutList, Columns3, Phone, ChevronRight, ChevronLeft, RotateCcw } from 'lucide-react';
import { api, qs } from '../../lib/api';
import { GOVERNORATES, SERVICE_TYPES, SERVICE_LABELS, STATUSES, SOURCE_LABELS } from '../../lib/constants';
import { cx, fmtDate, fmtPhone, timeAgo } from '../../lib/format';
import { waLink } from '../../lib/whatsapp';
import { useAuth } from '../../context/AuthContext';
import WhatsAppIcon from '../../components/WhatsAppIcon';
import { Empty, Field, Modal, PageTitle, Spinner, StatusBadge, useToast } from '../components/ui';
import type { Order, OrderStatus, ServiceType } from '../../types';

interface ListRes { items: Order[]; total: number; page: number; pages: number }

const Orders: React.FC = () => {
  const { can } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [view, setView] = useState<'table' | 'board'>(() => {
    try {
      return (localStorage.getItem('ordersView') as 'table' | 'board') || 'table';
    } catch {
      return 'table';
    }
  });
  const [data, setData] = useState<ListRes | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(params.get('q') || '');
  const [showNew, setShowNew] = useState(false);
  const { toast, toastNode } = useToast();

  const filters = {
    status: params.get('status') || '',
    serviceType: params.get('serviceType') || '',
    governorate: params.get('governorate') || '',
    from: params.get('from') || '',
    to: params.get('to') || '',
    q: params.get('q') || '',
    page: params.get('page') || '1',
  };

  const setFilter = (k: string, v: string) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    if (k !== 'page') p.delete('page');
    setParams(p, { replace: true });
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const f = view === 'board' ? { ...filters, status: '', page: '1', limit: 200 } : { ...filters, limit: 25 };
      setData(await api.get<ListRes>(`/api/admin/orders${qs(f)}`));
    } catch (e) {
      toast((e as Error).message, 'err');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.toString(), view]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { try { localStorage.setItem('ordersView', view); } catch { /* ignore */ } }, [view]);

  const moveTo = async (id: string, status: OrderStatus) => {
    setData((d) => d && { ...d, items: d.items.map((o) => (o._id === id ? { ...o, status } : o)) });
    try {
      await api.patch(`/api/admin/orders/${id}`, { status });
      toast('تم تحديث الحالة');
    } catch (e) {
      toast((e as Error).message, 'err');
      load();
    }
  };

  const hasFilters = Object.entries(filters).some(([k, v]) => k !== 'page' && v);

  return (
    <>
      <PageTitle
        title="الطلبات"
        subtitle={data ? `${data.total} طلب` : undefined}
        actions={
          <>
            <div className="inline-flex bg-white dark:bg-dark-card rounded-lg p-1 border border-gray-200 dark:border-gray-700">
              <button onClick={() => setView('table')} className={cx('p-1.5 rounded-md', view === 'table' && 'bg-primary-600 text-white')} aria-label="عرض جدول"><LayoutList size={18} /></button>
              <button onClick={() => setView('board')} className={cx('p-1.5 rounded-md', view === 'board' && 'bg-primary-600 text-white')} aria-label="عرض لوحة"><Columns3 size={18} /></button>
            </div>
            {can('admin', 'sales') && <a href={`/api/admin/orders/export.csv${qs({ ...filters, page: undefined })}`} className="btn-outline btn-sm"><Download size={16} /> تصدير Excel</a>}
            {can('admin', 'sales') && <button onClick={() => setShowNew(true)} className="btn-primary btn-sm"><Plus size={16} /> طلب جديد</button>}
          </>
        }
      />

      <div className="card p-4 mb-5 space-y-3">
        <div className="flex flex-wrap gap-2">
          <form onSubmit={(e) => { e.preventDefault(); setFilter('q', q.trim()); }} className="flex-1 min-w-[220px] relative">
            <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input py-2 pr-10" placeholder="بحث بالاسم، الهاتف، رقم الطلب..." value={q} onChange={(e) => setQ(e.target.value)} />
          </form>
          <select className="input py-2 w-auto" value={filters.serviceType} onChange={(e) => setFilter('serviceType', e.target.value)} aria-label="نوع الخدمة">
            <option value="">كل الخدمات</option>
            {SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <select className="input py-2 w-auto" value={filters.governorate} onChange={(e) => setFilter('governorate', e.target.value)} aria-label="المحافظة">
            <option value="">كل المحافظات</option>
            {GOVERNORATES.map((g) => <option key={g}>{g}</option>)}
          </select>
          <input type="date" className="input py-2 w-auto" value={filters.from} onChange={(e) => setFilter('from', e.target.value)} aria-label="من تاريخ" />
          <input type="date" className="input py-2 w-auto" value={filters.to} onChange={(e) => setFilter('to', e.target.value)} aria-label="إلى تاريخ" />
          {hasFilters && <button onClick={() => { setQ(''); setParams({}, { replace: true }); }} className="btn-outline btn-sm"><RotateCcw size={14} /> مسح</button>}
        </div>
        {view === 'table' && (
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setFilter('status', '')} className={cx('px-3 py-1 rounded-full text-xs font-bold', !filters.status ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300')}>الكل</button>
            {STATUSES.map((s) => (
              <button key={s.value} onClick={() => setFilter('status', s.value)} className={cx('px-3 py-1 rounded-full text-xs font-bold', filters.status === s.value ? 'ring-2 ring-offset-1 ring-primary-500 dark:ring-offset-dark-card ' + s.color : s.color)}>{s.label}</button>
            ))}
          </div>
        )}
      </div>

      {loading && !data ? <Spinner /> : !data?.items.length ? (
        <Empty text={hasFilters ? 'لا توجد طلبات مطابقة للفلاتر' : 'لا توجد طلبات بعد. ستظهر هنا الطلبات القادمة من الموقع.'} />
      ) : view === 'table' ? (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th className="text-right font-bold p-3">الطلب</th>
                  <th className="text-right font-bold p-3">الزبون</th>
                  <th className="text-right font-bold p-3 hidden md:table-cell">الخدمة</th>
                  <th className="text-right font-bold p-3 hidden lg:table-cell">المنطقة</th>
                  <th className="text-right font-bold p-3">الحالة</th>
                  <th className="text-right font-bold p-3 hidden xl:table-cell">الفني</th>
                  <th className="text-right font-bold p-3 hidden sm:table-cell">التاريخ</th>
                  <th className="p-3"><span className="sr-only">تواصل</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {data.items.map((o) => (
                  <tr key={o._id} onClick={() => navigate(`/admin/orders/${o._id}`)} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer">
                    <td className="p-3 font-bold text-primary-700 dark:text-primary-300 whitespace-nowrap" dir="ltr">{o.number}</td>
                    <td className="p-3">
                      <div className="font-bold text-gray-900 dark:text-white">{o.customer.name}</div>
                      <div className="text-xs text-gray-500" dir="ltr">{fmtPhone(o.customer.phone)}</div>
                    </td>
                    <td className="p-3 hidden md:table-cell">
                      <div>{SERVICE_LABELS[o.serviceType]}</div>
                      <div className="text-xs text-gray-400">{SOURCE_LABELS[o.source]}</div>
                    </td>
                    <td className="p-3 hidden lg:table-cell text-gray-600 dark:text-gray-300">{[o.customer.governorate, o.customer.city].filter(Boolean).join(' - ') || '-'}</td>
                    <td className="p-3"><StatusBadge status={o.status} /></td>
                    <td className="p-3 hidden xl:table-cell text-gray-600 dark:text-gray-300">{o.assignedTo?.name || '-'}</td>
                    <td className="p-3 hidden sm:table-cell text-gray-500 whitespace-nowrap" title={fmtDate(o.createdAt, true)}>{timeAgo(o.createdAt)}</td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-1 justify-end">
                        <a href={waLink(o.customer.phone, `مرحباً ${o.customer.name}، معك فريق البراء للطاقة بخصوص طلبك ${o.number}`)} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-[#25D366] hover:bg-green-50 dark:hover:bg-green-900/20" aria-label="واتساب"><WhatsAppIcon size={18} /></a>
                        <a href={`tel:+${o.customer.phone}`} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="اتصال"><Phone size={18} /></a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.pages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-5">
              <button disabled={data.page <= 1} onClick={() => setFilter('page', String(data.page - 1))} className="btn-outline btn-sm"><ChevronRight size={16} /> السابق</button>
              <span className="text-sm text-gray-500">صفحة {data.page} من {data.pages}</span>
              <button disabled={data.page >= data.pages} onClick={() => setFilter('page', String(data.page + 1))} className="btn-outline btn-sm">التالي <ChevronLeft size={16} /></button>
            </div>
          )}
        </>
      ) : (
        <Board orders={data.items} onMove={moveTo} />
      )}

      <NewOrderModal open={showNew} onClose={() => setShowNew(false)} onCreated={(o) => { setShowNew(false); navigate(`/admin/orders/${o._id}`); }} />
      {toastNode}
    </>
  );
};

const Board: React.FC<{ orders: Order[]; onMove: (id: string, s: OrderStatus) => void }> = ({ orders, onMove }) => {
  const [over, setOver] = useState<OrderStatus | null>(null);
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 lg:mx-0 lg:px-0">
      {STATUSES.map((s) => {
        const list = orders.filter((o) => o.status === s.value);
        return (
          <div
            key={s.value}
            onDragOver={(e) => { e.preventDefault(); setOver(s.value); }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) onMove(id, s.value); }}
            className={cx('w-72 shrink-0 rounded-2xl p-3 bg-gray-100/70 dark:bg-gray-800/40 transition', over === s.value && 'ring-2 ring-primary-500')}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <StatusBadge status={s.value} />
              <span className="text-xs font-bold text-gray-500">{list.length}</span>
            </div>
            <div className="space-y-2 min-h-[80px]">
              {list.map((o) => (
                <Link
                  key={o._id}
                  to={`/admin/orders/${o._id}`}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', o._id)}
                  className="block bg-white dark:bg-dark-card rounded-xl p-3 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md cursor-grab active:cursor-grabbing"
                >
                  <div className="flex justify-between text-xs text-gray-400 mb-1"><span dir="ltr">{o.number}</span><span>{timeAgo(o.createdAt)}</span></div>
                  <div className="font-bold text-gray-900 dark:text-white text-sm">{o.customer.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{SERVICE_LABELS[o.serviceType]}{o.customer.governorate && ` · ${o.customer.governorate}`}</div>
                  {o.assignedTo && <div className="text-[11px] text-primary-700 dark:text-primary-300 mt-1.5 font-bold">👷 {o.assignedTo.name}</div>}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const NewOrderModal: React.FC<{ open: boolean; onClose: () => void; onCreated: (o: Order) => void }> = ({ open, onClose, onCreated }) => {
  const [f, setF] = useState({ name: '', phone: '', governorate: '', city: '', address: '', serviceType: 'home' as ServiceType, message: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      onCreated(await api.post<Order>('/api/admin/orders', f));
      setF({ name: '', phone: '', governorate: '', city: '', address: '', serviceType: 'home', message: '' });
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal open={open} onClose={onClose} title="إضافة طلب يدوي (مكالمة / زيارة)">
      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
        <Field label="الاسم *"><input className="input" value={f.name} onChange={set('name')} required /></Field>
        <Field label="الهاتف *"><input className="input" dir="ltr" value={f.phone} onChange={set('phone')} required /></Field>
        <Field label="المحافظة">
          <select className="input" value={f.governorate} onChange={set('governorate')}><option value="">-</option>{GOVERNORATES.map((g) => <option key={g}>{g}</option>)}</select>
        </Field>
        <Field label="المدينة"><input className="input" value={f.city} onChange={set('city')} /></Field>
        <Field label="نوع الخدمة" className="sm:col-span-2">
          <select className="input" value={f.serviceType} onChange={set('serviceType')}>{SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
        </Field>
        <Field label="التفاصيل" className="sm:col-span-2"><textarea className="input min-h-[90px]" value={f.message} onChange={set('message')} /></Field>
        {err && <div className="sm:col-span-2 text-sm text-red-600 font-bold">{err}</div>}
        <div className="sm:col-span-2 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-outline">إلغاء</button>
          <button className="btn-primary" disabled={busy}>حفظ الطلب</button>
        </div>
      </form>
    </Modal>
  );
};

export default Orders;
