import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Loader2, CheckCircle2, Circle, XCircle, CalendarClock } from 'lucide-react';
import { api } from '../lib/api';
import { STATUS_PUBLIC, SERVICE_LABELS } from '../lib/constants';
import { cx, fmtDate } from '../lib/format';
import { waLink } from '../lib/whatsapp';
import { useSettings } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';
import PageHeader from '../components/PageHeader';
import WhatsAppIcon from '../components/WhatsAppIcon';
import type { OrderStatus, ServiceType } from '../types';

interface Tracked {
  number: string; name: string; serviceType: ServiceType; status: OrderStatus; createdAt: string; scheduledAt?: string;
  history: { status: OrderStatus; at: string }[];
}

const FLOW: OrderStatus[] = ['new', 'contacted', 'site_visit', 'quoted', 'installing', 'completed'];

const TrackPage: React.FC = () => {
  useSeo('تتبع طلبك');
  const settings = useSettings();
  const [params] = useSearchParams();
  const [number, setNumber] = useState(params.get('number') || '');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<Tracked | null>(null);

  useEffect(() => {
    try {
      const last = JSON.parse(localStorage.getItem('lastOrder') || 'null');
      if (last && (!params.get('number') || params.get('number') === last.number)) {
        setNumber(last.number);
        setPhone(last.phone);
      }
    } catch { /* ignore */ }
  }, [params]);

  const search = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    try {
      setOrder(await api.get<Tracked>(`/api/public/orders/track?number=${encodeURIComponent(number.trim())}&phone=${encodeURIComponent(phone)}`));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const reached = (s: OrderStatus) => order && (order.history.some((h) => h.status === s) || FLOW.indexOf(order.status) >= FLOW.indexOf(s));
  const when = (s: OrderStatus) => [...(order?.history || [])].reverse().find((h) => h.status === s)?.at;

  return (
    <>
      <PageHeader kicker="تتبع الطلب" title="أين وصل طلبك؟" subtitle="أدخل رقم الطلب ورقم الهاتف الذي سجلت به لمعرفة حالة طلبك." />
      <div className="container-x max-w-2xl pb-20">
        <form onSubmit={search} className="card p-6 grid sm:grid-cols-5 gap-3 -mt-4">
          <input className="input sm:col-span-2" dir="ltr" placeholder="BR-1001" value={number} onChange={(e) => setNumber(e.target.value)} required aria-label="رقم الطلب" />
          <input className="input sm:col-span-2" dir="ltr" type="tel" placeholder="09xx xxx xxx" value={phone} onChange={(e) => setPhone(e.target.value)} required aria-label="رقم الهاتف" />
          <button className="btn-primary sm:col-span-1" disabled={loading}>{loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />} بحث</button>
        </form>

        {error && <div className="mt-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-xl p-4 font-bold text-center">{error}</div>}

        {order && (
          <div className="card p-6 md:p-8 mt-6">
            <div className="flex flex-wrap justify-between gap-3 mb-6">
              <div>
                <div className="text-sm text-gray-500">الطلب</div>
                <div className="text-2xl font-extrabold text-gray-900 dark:text-white" dir="ltr">{order.number}</div>
              </div>
              <div className="text-sm text-gray-500 text-left">
                <div>{SERVICE_LABELS[order.serviceType]}</div>
                <div>{fmtDate(order.createdAt)}</div>
              </div>
            </div>
            {order.scheduledAt && order.status !== 'completed' && (
              <div className="mb-6 flex items-center gap-2 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 rounded-xl p-3 font-bold text-sm">
                <CalendarClock size={18} /> الموعد المحدد: {fmtDate(order.scheduledAt, true)}
              </div>
            )}
            {order.status === 'cancelled' ? (
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300 font-bold"><XCircle className="text-gray-400" /> {STATUS_PUBLIC.cancelled}</div>
            ) : (
              <ol className="space-y-0">
                {FLOW.map((s, i) => {
                  const ok = reached(s);
                  const current = order.status === s;
                  return (
                    <li key={s} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        {ok ? <CheckCircle2 className={cx('shrink-0', current ? 'text-primary-500' : 'text-primary-400')} size={26} /> : <Circle className="text-gray-300 dark:text-gray-600 shrink-0" size={26} />}
                        {i < FLOW.length - 1 && <div className={cx('w-0.5 flex-1 min-h-[28px]', ok && reached(FLOW[i + 1]) ? 'bg-primary-400' : 'bg-gray-200 dark:bg-gray-700')} />}
                      </div>
                      <div className="pb-6">
                        <div className={cx('font-bold', ok ? 'text-gray-900 dark:text-white' : 'text-gray-400', current && 'text-primary-700 dark:text-primary-300')}>{STATUS_PUBLIC[s]}{current && ' ← الحالة الحالية'}</div>
                        {when(s) && <div className="text-xs text-gray-500">{fmtDate(when(s), true)}</div>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            {settings?.contact?.whatsapp && (
              <a href={waLink(settings.contact.whatsapp, `مرحباً، أستفسر عن طلبي رقم ${order.number}`)} target="_blank" rel="noopener noreferrer" className="btn-wa w-full mt-4">
                <WhatsAppIcon size={20} /> استفسر عن طلبك عبر واتساب
              </a>
            )}
          </div>
        )}
        <p className="text-center text-sm text-gray-500 mt-8">ليس لديك طلب؟ <Link to="/order" className="text-primary-600 font-bold">سجّل طلبك الآن</Link></p>
      </div>
    </>
  );
};

export default TrackPage;
