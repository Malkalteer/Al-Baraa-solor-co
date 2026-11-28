import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldX, Search, Loader2, Wrench, CalendarCheck } from 'lucide-react';
import { api } from '../lib/api';
import { fmtDate } from '../lib/format';
import { useSeo } from '../lib/useSeo';
import PageHeader from '../components/PageHeader';

interface WarrantyResult {
  serialNumber: string; customerName: string; system: string; installDate: string; warrantyYears: number;
  endDate: string; valid: boolean; nextMaintenanceAt?: string;
}

const MaintenancePage: React.FC = () => {
  useSeo('الصيانة والكفالة', 'اطلب صيانة لمنظومتك أو استعلم عن حالة الكفالة.');
  const navigate = useNavigate();
  const [serial, setSerial] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<WarrantyResult | null>(null);

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      setResult(await api.get<WarrantyResult>(`/api/public/warranty/${encodeURIComponent(serial.trim())}`));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const requestMaintenance = () =>
    navigate('/order', { state: { source: 'maintenance', serviceType: 'maintenance', details: result ? { serialNumber: result.serialNumber } : undefined } });

  return (
    <>
      <PageHeader kicker="خدمة ما بعد البيع" title="الصيانة والكفالة" subtitle="استعلم عن كفالة منظومتك، أو اطلب زيارة صيانة من فريقنا الفني." />
      <div className="container-x max-w-5xl pb-20 grid md:grid-cols-2 gap-6">
        <div className="card p-6 md:p-8">
          <div className="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/40 text-primary-600 flex items-center justify-center mb-4"><ShieldCheck size={28} /></div>
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">الاستعلام عن الكفالة</h2>
          <p className="text-sm text-gray-500 mb-5">أدخل رقم الكفالة المكتوب على بطاقة الكفالة التي استلمتها.</p>
          <form onSubmit={check} className="flex gap-2">
            <input className="input" dir="ltr" placeholder="رقم الكفالة" value={serial} onChange={(e) => setSerial(e.target.value)} required maxLength={60} />
            <button className="btn-primary px-4" disabled={loading} aria-label="بحث">{loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}</button>
          </form>
          {error && <div className="mt-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-xl p-3 font-bold text-sm">{error}</div>}
          {result && (
            <div className={`mt-5 rounded-2xl p-5 border-2 ${result.valid ? 'border-primary-300 bg-primary-50 dark:bg-primary-900/20 dark:border-primary-800' : 'border-red-200 bg-red-50 dark:bg-red-900/10 dark:border-red-900'}`}>
              <div className={`flex items-center gap-2 font-extrabold text-lg mb-3 ${result.valid ? 'text-primary-700 dark:text-primary-300' : 'text-red-600'}`}>
                {result.valid ? <ShieldCheck /> : <ShieldX />} {result.valid ? 'الكفالة سارية' : 'انتهت الكفالة'}
              </div>
              <dl className="grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-gray-500">الاسم</dt><dd className="font-bold">{result.customerName}</dd>
                {result.system && <><dt className="text-gray-500">المنظومة</dt><dd className="font-bold">{result.system}</dd></>}
                <dt className="text-gray-500">تاريخ التركيب</dt><dd className="font-bold">{fmtDate(result.installDate)}</dd>
                <dt className="text-gray-500">مدة الكفالة</dt><dd className="font-bold">{result.warrantyYears} سنوات</dd>
                <dt className="text-gray-500">تنتهي في</dt><dd className="font-bold">{fmtDate(result.endDate)}</dd>
                {result.nextMaintenanceAt && <><dt className="text-gray-500 flex items-center gap-1"><CalendarCheck size={14} /> الصيانة القادمة</dt><dd className="font-bold">{fmtDate(result.nextMaintenanceAt)}</dd></>}
              </dl>
            </div>
          )}
        </div>

        <div className="card p-6 md:p-8 flex flex-col">
          <div className="w-14 h-14 rounded-2xl bg-orange-100 dark:bg-orange-900/30 text-orange-600 flex items-center justify-center mb-4"><Wrench size={28} /></div>
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">طلب صيانة</h2>
          <p className="text-sm text-gray-500 mb-5">هل تواجه مشكلة في المنظومة؟ انخفاض في الإنتاج، إنذار في الإنفرتر، أو تحتاج تنظيف الألواح؟ سجل طلب صيانة وسيتواصل معك الفني.</p>
          <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 mb-6 flex-1">
            <li>• تنظيف وفحص الألواح</li>
            <li>• فحص الإنفرتر والبطاريات وتحديث الإعدادات</li>
            <li>• توسعة المنظومة وإضافة ألواح أو بطاريات</li>
            <li>• صيانة منظومات من شركات أخرى</li>
          </ul>
          <button onClick={requestMaintenance} className="btn-primary w-full"><Wrench size={18} /> سجل طلب صيانة</button>
        </div>
      </div>
    </>
  );
};

export default MaintenancePage;
