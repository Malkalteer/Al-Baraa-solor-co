import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, CalendarDays, Inbox, CheckCircle2, TrendingUp, DollarSign, CalendarClock, ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api';
import { STATUSES, SERVICE_LABELS, SOURCE_LABELS } from '../../lib/constants';
import { fmtDate, fmtNumber, timeAgo } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { PageTitle, Spinner, StatusBadge } from '../components/ui';
import { BarList, ColumnChart } from '../components/Charts';
import type { Order, OrderStatus, OrderSource, ServiceType } from '../../types';

interface Stats {
  total: number; today: number; month: number; open: number; completionRate: number; completedRevenueUsd: number;
  statusCounts: Record<OrderStatus, number>;
  byService: { _id: ServiceType; count: number }[];
  byGovernorate: { _id: string; count: number }[];
  bySource: { _id: OrderSource; count: number }[];
  daily: { date: string; count: number }[];
  recent: Order[];
  upcoming: Order[];
}

const Dashboard: React.FC = () => {
  const { user, can } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Stats>('/api/admin/stats').then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="card p-6 text-red-600">{error}</div>;
  if (!stats) return <Spinner />;

  const tiles = [
    { label: 'طلبات اليوم', value: stats.today, icon: CalendarDays, tone: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30' },
    { label: 'طلبات هذا الشهر', value: stats.month, icon: TrendingUp, tone: 'text-violet-600 bg-violet-50 dark:bg-violet-900/30' },
    { label: 'طلبات مفتوحة', value: stats.open, icon: Inbox, tone: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
    { label: 'إجمالي الطلبات', value: stats.total, icon: ClipboardList, tone: 'text-gray-600 bg-gray-100 dark:bg-gray-800' },
    { label: 'نسبة الإنجاز', value: `${stats.completionRate}%`, icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30', hint: 'من الطلبات المغلقة' },
    ...(can('admin', 'sales') ? [{ label: 'مبيعات مكتملة', value: `${fmtNumber(stats.completedRevenueUsd)}$`, icon: DollarSign, tone: 'text-primary-600 bg-primary-50 dark:bg-primary-900/30', hint: 'حسب عروض الأسعار' }] : []),
  ];

  return (
    <>
      <PageTitle title={`أهلاً ${user?.name} 👋`} subtitle="نظرة عامة على الطلبات والأداء" actions={<Link to="/admin/orders?status=new" className="btn-primary btn-sm">الطلبات الجديدة ({stats.statusCounts.new})</Link>} />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {tiles.map((t) => (
          <div key={t.label} className="card p-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${t.tone}`}><t.icon size={20} /></div>
            <div className="text-2xl font-extrabold text-gray-900 dark:text-white tabular-nums">{typeof t.value === 'number' ? fmtNumber(t.value) : t.value}</div>
            <div className="text-xs text-gray-500 font-semibold">{t.label}</div>
            {'hint' in t && t.hint && <div className="text-[10px] text-gray-400">{t.hint}</div>}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-extrabold text-gray-900 dark:text-white mb-1">الطلبات اليومية</h2>
          <p className="text-xs text-gray-500 mb-5">آخر 30 يوماً</p>
          <ColumnChart title="عدد الطلبات اليومية خلال آخر 30 يوماً" data={stats.daily.map((d) => ({ label: d.date.slice(5), value: d.count, tip: `${fmtDate(d.date)}: ${d.count} طلب` }))} />
        </div>
        <div className="card p-5">
          <h2 className="font-extrabold text-gray-900 dark:text-white mb-4">حسب الحالة</h2>
          <ul className="space-y-2">
            {STATUSES.map((s) => (
              <li key={s.value}>
                <Link to={`/admin/orders?status=${s.value}`} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                  <StatusBadge status={s.value} />
                  <span className="font-extrabold tabular-nums text-gray-900 dark:text-white">{stats.statusCounts[s.value]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-6">
        <div className="card p-5">
          <h2 className="font-extrabold text-gray-900 dark:text-white mb-4">حسب نوع الخدمة</h2>
          <BarList data={stats.byService.map((x) => ({ label: SERVICE_LABELS[x._id] || x._id, value: x.count }))} />
        </div>
        <div className="card p-5">
          <h2 className="font-extrabold text-gray-900 dark:text-white mb-4">حسب المحافظة</h2>
          <BarList data={stats.byGovernorate.slice(0, 8).map((x) => ({ label: x._id, value: x.count }))} />
        </div>
        <div className="card p-5">
          <h2 className="font-extrabold text-gray-900 dark:text-white mb-4">مصدر الطلب</h2>
          <BarList data={stats.bySource.map((x) => ({ label: SOURCE_LABELS[x._id] || x._id, value: x.count }))} />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-extrabold text-gray-900 dark:text-white">أحدث الطلبات</h2>
            <Link to="/admin/orders" className="text-sm text-primary-600 font-bold flex items-center gap-1">الكل <ArrowLeft size={14} /></Link>
          </div>
          {stats.recent.length === 0 ? <p className="text-sm text-gray-400 py-6 text-center">لا توجد طلبات بعد</p> : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {stats.recent.map((o) => (
                <li key={o._id}>
                  <Link to={`/admin/orders/${o._id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 -mx-2 px-2 rounded-lg">
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900 dark:text-white truncate">{o.customer.name} <span className="text-xs text-gray-400 font-normal" dir="ltr">{o.number}</span></div>
                      <div className="text-xs text-gray-500">{SERVICE_LABELS[o.serviceType]} · {timeAgo(o.createdAt)}</div>
                    </div>
                    <StatusBadge status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <h2 className="font-extrabold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><CalendarClock size={18} /> المواعيد القادمة</h2>
          {stats.upcoming.length === 0 ? <p className="text-sm text-gray-400 py-6 text-center">لا توجد مواعيد مجدولة. حدد موعد الكشف أو التركيب من صفحة الطلب.</p> : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {stats.upcoming.map((o) => (
                <li key={o._id}>
                  <Link to={`/admin/orders/${o._id}`} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white">{o.customer.name}</div>
                      <div className="text-xs text-gray-500">{fmtDate(o.scheduledAt, true)}</div>
                    </div>
                    <StatusBadge status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
};

export default Dashboard;
