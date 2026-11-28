import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Phone, MapPin, Sun, Zap, Battery, Trash2, Send, Save, CalendarClock, History, StickyNote, Package as PackageIcon, Copy } from 'lucide-react';
import { api } from '../../lib/api';
import { STATUSES, SERVICE_LABELS, SERVICE_TYPES, SOURCE_LABELS, ROLE_LABELS, GOVERNORATES } from '../../lib/constants';
import { fmtDate, fmtNumber, fmtPhone, timeAgo } from '../../lib/format';
import { fillTemplate, waLink } from '../../lib/whatsapp';
import { useAuth } from '../../context/AuthContext';
import WhatsAppIcon from '../../components/WhatsAppIcon';
import { Field, Modal, Spinner, StatusBadge, useToast } from '../components/ui';
import type { Order, OrderStatus, Settings, User, ServiceType } from '../../types';

const toLocalInput = (d?: string) => {
  if (!d) return '';
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 16);
};

const OrderDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useAuth();
  const { toast, toastNode } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [related, setRelated] = useState<Order[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [staff, setStaff] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [edit, setEdit] = useState({ quote: '', scheduledAt: '', assignedTo: '' });
  const [editCustomer, setEditCustomer] = useState(false);

  useEffect(() => {
    api.get<{ order: Order; related: Order[] }>(`/api/admin/orders/${id}`)
      .then((r) => {
        setOrder(r.order);
        setRelated(r.related);
        setEdit({ quote: r.order.quoteAmountUsd ? String(r.order.quoteAmountUsd) : '', scheduledAt: toLocalInput(r.order.scheduledAt), assignedTo: r.order.assignedTo?._id || '' });
      })
      .catch((e) => setError(e.message));
    api.get<Settings>('/api/admin/settings').then(setSettings).catch(() => {});
    api.get<User[]>('/api/admin/users').then(setStaff).catch(() => {});
  }, [id]);

  if (error) return <div className="card p-6 text-red-600">{error}</div>;
  if (!order) return <Spinner />;

  const patch = async (body: Record<string, unknown>, msg = 'تم الحفظ') => {
    try {
      const o = await api.patch<Order>(`/api/admin/orders/${order._id}`, body);
      setOrder(o);
      toast(msg);
      return o;
    } catch (e) {
      toast((e as Error).message, 'err');
    }
  };

  const changeStatus = async (status: OrderStatus) => {
    if (status === order.status) return;
    await patch({ status, statusNote }, 'تم تحديث الحالة');
    setStatusNote('');
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    try {
      const notes = await api.post<Order['notes']>(`/api/admin/orders/${order._id}/notes`, { text: note });
      setOrder({ ...order, notes });
      setNote('');
    } catch (err) {
      toast((err as Error).message, 'err');
    }
  };

  const remove = async () => {
    if (!confirm(`حذف الطلب ${order.number} نهائياً؟`)) return;
    await api.del(`/api/admin/orders/${order._id}`);
    navigate('/admin/orders');
  };

  const vars = {
    name: order.customer.name,
    number: order.number,
    company: settings?.company?.name,
    quote: order.quoteAmountUsd ? fmtNumber(order.quoteAmountUsd) : undefined,
    date: order.scheduledAt ? fmtDate(order.scheduledAt, true) : undefined,
    status: STATUSES.find((s) => s.value === order.status)?.label,
  };
  const templates = settings?.whatsappTemplates || [];
  const suggested = templates.find((t) => t.key === order.status);
  const sys = order.details?.system;
  const technicians = staff.filter((u) => u.active !== false);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <Link to="/admin/orders" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="رجوع"><ArrowRight /></Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
              <span dir="ltr">{order.number}</span> <StatusBadge status={order.status} />
            </h1>
            <p className="text-sm text-gray-500">{fmtDate(order.createdAt, true)} · {SOURCE_LABELS[order.source]}</p>
          </div>
        </div>
        {can('admin') && <button onClick={remove} className="btn-outline btn-sm text-red-600"><Trash2 size={16} /> حذف</button>}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* customer */}
          <div className="card p-5">
            <div className="flex justify-between items-start mb-4">
              <h2 className="font-extrabold text-gray-900 dark:text-white">الزبون</h2>
              {can('admin', 'sales') && <button onClick={() => setEditCustomer(true)} className="text-sm text-primary-600 font-bold">تعديل</button>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xl font-extrabold text-gray-900 dark:text-white">{order.customer.name}</div>
                <div className="text-gray-500 flex items-center gap-2 mt-1" dir="ltr">
                  {fmtPhone(order.customer.phone)}
                  <button onClick={() => { navigator.clipboard?.writeText(order.customer.phone); toast('تم نسخ الرقم'); }} className="text-gray-400 hover:text-gray-600" aria-label="نسخ الرقم"><Copy size={14} /></button>
                </div>
                {(order.customer.governorate || order.customer.city || order.customer.address) && (
                  <div className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1.5 mt-2"><MapPin size={16} className="text-primary-500" />{[order.customer.governorate, order.customer.city, order.customer.address].filter(Boolean).join(' - ')}</div>
                )}
              </div>
              <div className="flex gap-2">
                <a href={`tel:+${order.customer.phone}`} className="btn-outline"><Phone size={18} /> اتصال</a>
                <a href={waLink(order.customer.phone, suggested ? fillTemplate(suggested.body, vars) : `مرحباً ${order.customer.name}`)} target="_blank" rel="noopener noreferrer" className="btn-wa"><WhatsAppIcon size={18} /> واتساب</a>
              </div>
            </div>
          </div>

          {/* whatsapp templates */}
          {templates.length > 0 && (
            <div className="card p-5">
              <h2 className="font-extrabold text-gray-900 dark:text-white mb-1">رسائل واتساب جاهزة</h2>
              <p className="text-xs text-gray-500 mb-4">اضغط على الرسالة لفتح محادثة الزبون مع النص جاهزاً. يمكنك تعديل القوالب من الإعدادات.</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {templates.map((t) => (
                  <a key={t.key + t.title} href={waLink(order.customer.phone, fillTemplate(t.body, vars))} target="_blank" rel="noopener noreferrer"
                    className={`p-3 rounded-xl border text-sm hover:border-[#25D366] hover:bg-green-50 dark:hover:bg-green-900/10 transition ${t.key === order.status ? 'border-[#25D366] bg-green-50/60 dark:bg-green-900/10' : 'border-gray-200 dark:border-gray-700'}`}>
                    <div className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5"><WhatsAppIcon size={14} className="text-[#25D366]" /> {t.title}</div>
                    <div className="text-xs text-gray-500 mt-1 line-clamp-2 whitespace-pre-line">{fillTemplate(t.body, vars)}</div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* details */}
          <div className="card p-5">
            <h2 className="font-extrabold text-gray-900 dark:text-white mb-4">تفاصيل الطلب</h2>
            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm mb-4">
              <div><dt className="text-gray-500">نوع الخدمة</dt><dd className="font-bold">{SERVICE_LABELS[order.serviceType]}</dd></div>
              {order.details?.packageName && <div><dt className="text-gray-500">الباقة</dt><dd className="font-bold flex items-center gap-1"><PackageIcon size={14} />{order.details.packageName}</dd></div>}
              {order.details?.productName && <div><dt className="text-gray-500">المنتج</dt><dd className="font-bold">{order.details.productName}</dd></div>}
              {order.details?.serialNumber && <div><dt className="text-gray-500">رقم الكفالة</dt><dd className="font-bold" dir="ltr">{order.details.serialNumber}</dd></div>}
              {order.details?.monthlyKwh ? <div><dt className="text-gray-500">الاستهلاك الشهري</dt><dd className="font-bold">{order.details.monthlyKwh} ك.و.س</dd></div> : null}
            </dl>
            {sys?.panels ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <Chip icon={<Sun className="text-yellow-500" size={18} />} label="الألواح" value={`${sys.panels} × ${sys.panelWatt || ''}W`} />
                <Chip icon={<Zap className="text-orange-500" size={18} />} label="الإنفرتر" value={`${sys.inverterKw} كيلو`} />
                <Chip icon={<Battery className="text-emerald-500" size={18} />} label="البطاريات" value={`${sys.batteryKwh} ك.و.س`} />
                <Chip icon={<span className="text-primary-600 font-bold">$</span>} label="التقدير" value={sys.estimatedCostUsd ? `${fmtNumber(sys.estimatedCostUsd)}$` : '-'} />
              </div>
            ) : null}
            {order.message && <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-4 text-gray-700 dark:text-gray-200 whitespace-pre-line text-sm leading-relaxed">{order.message}</div>}
            {!!order.details?.appliances?.length && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="text-gray-500"><tr><th className="text-right p-2">الجهاز</th><th className="p-2">واط</th><th className="p-2">العدد</th><th className="p-2">نهاراً</th><th className="p-2">ليلاً</th></tr></thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-center">
                    {order.details.appliances.map((a, i) => <tr key={i}><td className="text-right p-2 font-semibold">{a.name}</td><td className="p-2">{a.watts}</td><td className="p-2">{a.qty}</td><td className="p-2">{a.hoursDay}</td><td className="p-2">{a.hoursNight}</td></tr>)}
                  </tbody>
                </table>
              </div>
            )}
            {!!order.images?.length && (
              <div className="flex flex-wrap gap-2 mt-4">
                {order.images.map((u) => <a key={u} href={u} target="_blank" rel="noopener noreferrer"><img src={u} alt="صورة مرفقة" className="w-28 h-28 object-cover rounded-xl border border-gray-200 dark:border-gray-700" /></a>)}
              </div>
            )}
          </div>

          {/* notes */}
          <div className="card p-5">
            <h2 className="font-extrabold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><StickyNote size={18} /> ملاحظات داخلية</h2>
            <form onSubmit={addNote} className="flex gap-2 mb-4">
              <input className="input py-2" placeholder="أضف ملاحظة (لا تظهر للزبون)..." value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} />
              <button className="btn-primary btn-sm px-4" aria-label="إضافة"><Send size={16} className="rotate-180" /></button>
            </form>
            {order.notes.length === 0 ? <p className="text-sm text-gray-400">لا توجد ملاحظات</p> : (
              <ul className="space-y-3">
                {[...order.notes].reverse().map((n) => (
                  <li key={n._id} className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl p-3">
                    <div className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">{n.text}</div>
                    <div className="text-[11px] text-gray-500 mt-1">{n.by?.name || '—'} · {timeAgo(n.at)}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* status */}
          <div className="card p-5">
            <h2 className="font-extrabold text-gray-900 dark:text-white mb-3">تغيير الحالة</h2>
            <input className="input py-2 text-sm mb-3" placeholder="ملاحظة مع تغيير الحالة (اختياري)" value={statusNote} onChange={(e) => setStatusNote(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              {STATUSES.map((s) => (
                <button key={s.value} onClick={() => changeStatus(s.value)} className={`px-2 py-2 rounded-xl text-xs font-bold border-2 transition ${order.status === s.value ? 'border-primary-500 ' + s.color : 'border-transparent bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:border-gray-200'}`}>{s.label}</button>
              ))}
            </div>
          </div>

          {/* management */}
          <div className="card p-5 space-y-4">
            <h2 className="font-extrabold text-gray-900 dark:text-white">المتابعة</h2>
            <Field label="الموعد (كشف / تركيب)">
              <input type="datetime-local" className="input py-2" value={edit.scheduledAt} onChange={(e) => setEdit({ ...edit, scheduledAt: e.target.value })} />
            </Field>
            {can('admin', 'sales') && (
              <>
                <Field label="الموظف / الفني المسؤول">
                  <select className="input py-2" value={edit.assignedTo} onChange={(e) => setEdit({ ...edit, assignedTo: e.target.value })}>
                    <option value="">غير محدد</option>
                    {technicians.map((u) => <option key={u._id} value={u._id}>{u.name} ({ROLE_LABELS[u.role]})</option>)}
                  </select>
                </Field>
                <Field label="قيمة عرض السعر ($)">
                  <input type="number" min={0} className="input py-2" value={edit.quote} onChange={(e) => setEdit({ ...edit, quote: e.target.value })} />
                </Field>
              </>
            )}
            <button
              onClick={() => patch({
                scheduledAt: edit.scheduledAt ? new Date(edit.scheduledAt).toISOString() : null,
                ...(can('admin', 'sales') ? { assignedTo: edit.assignedTo || null, quoteAmountUsd: edit.quote ? Number(edit.quote) : null } : {}),
              })}
              className="btn-primary w-full"
            >
              <Save size={18} /> حفظ
            </button>
            {order.scheduledAt && <p className="text-xs text-gray-500 flex items-center gap-1"><CalendarClock size={14} /> {fmtDate(order.scheduledAt, true)}</p>}
          </div>

          {/* history */}
          <div className="card p-5">
            <h2 className="font-extrabold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><History size={18} /> سجل الحالة</h2>
            <ol className="relative border-r-2 border-gray-100 dark:border-gray-800 mr-2 space-y-4">
              {[...order.statusHistory].reverse().map((h, i) => (
                <li key={h._id || i} className="pr-4 relative">
                  <span className="absolute -right-[7px] top-1.5 w-3 h-3 rounded-full bg-primary-500 ring-4 ring-white dark:ring-dark-card" />
                  <StatusBadge status={h.status} />
                  {h.note && <div className="text-xs text-gray-600 dark:text-gray-300 mt-1">{h.note}</div>}
                  <div className="text-[11px] text-gray-400 mt-1">{fmtDate(h.at, true)}{h.by?.name && ` · ${h.by.name}`}</div>
                </li>
              ))}
            </ol>
          </div>

          {related.length > 0 && (
            <div className="card p-5">
              <h2 className="font-extrabold text-gray-900 dark:text-white mb-3">طلبات أخرى لنفس الزبون</h2>
              <ul className="space-y-2">
                {related.map((r) => (
                  <li key={r._id}><Link to={`/admin/orders/${r._id}`} className="flex justify-between items-center text-sm hover:bg-gray-50 dark:hover:bg-gray-800 p-2 rounded-lg"><span dir="ltr" className="font-bold">{r.number}</span><StatusBadge status={r.status} /></Link></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <CustomerModal open={editCustomer} order={order} onClose={() => setEditCustomer(false)} onSave={async (body) => { const o = await patch(body); if (o) setEditCustomer(false); }} />
      {toastNode}
    </>
  );
};

const Chip: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-3">
    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">{icon}{label}</div>
    <div className="font-extrabold text-gray-900 dark:text-white">{value}</div>
  </div>
);

const CustomerModal: React.FC<{ open: boolean; order: Order; onClose: () => void; onSave: (b: Record<string, unknown>) => void }> = ({ open, order, onClose, onSave }) => {
  const [c, setC] = useState(order.customer);
  const [serviceType, setServiceType] = useState<ServiceType>(order.serviceType);
  useEffect(() => { setC(order.customer); setServiceType(order.serviceType); }, [order, open]);
  const set = (k: keyof typeof c) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setC({ ...c, [k]: e.target.value });
  return (
    <Modal open={open} onClose={onClose} title="تعديل بيانات الزبون">
      <form onSubmit={(e) => { e.preventDefault(); onSave({ customer: c, serviceType }); }} className="grid sm:grid-cols-2 gap-4">
        <Field label="الاسم"><input className="input" value={c.name} onChange={set('name')} required /></Field>
        <Field label="الهاتف"><input className="input" dir="ltr" value={c.phone} onChange={set('phone')} required /></Field>
        <Field label="المحافظة"><select className="input" value={c.governorate} onChange={set('governorate')}><option value="">-</option>{GOVERNORATES.map((g) => <option key={g}>{g}</option>)}</select></Field>
        <Field label="المدينة"><input className="input" value={c.city} onChange={set('city')} /></Field>
        <Field label="العنوان" className="sm:col-span-2"><input className="input" value={c.address} onChange={set('address')} /></Field>
        <Field label="نوع الخدمة" className="sm:col-span-2"><select className="input" value={serviceType} onChange={(e) => setServiceType(e.target.value as ServiceType)}>{SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></Field>
        <div className="sm:col-span-2 flex justify-end gap-2"><button type="button" onClick={onClose} className="btn-outline">إلغاء</button><button className="btn-primary">حفظ</button></div>
      </form>
    </Modal>
  );
};

export default OrderDetail;
