import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ImagePlus, Loader2, X, Sun, Zap, Battery, Package as PackageIcon, Search } from 'lucide-react';
import { useSettings } from '../context/SiteContext';
import { api, ApiError } from '../lib/api';
import { GOVERNORATES, SERVICE_TYPES, SERVICE_LABELS } from '../lib/constants';
import { cx, fmtNumber } from '../lib/format';
import { waLink } from '../lib/whatsapp';
import { useSeo } from '../lib/useSeo';
import Icon from '../components/Icon';
import WhatsAppIcon from '../components/WhatsAppIcon';
import type { Order, OrderSource, ServiceType } from '../types';

interface Draft {
  source?: OrderSource;
  serviceType?: ServiceType;
  message?: string;
  details?: Order['details'];
}

const STEPS = ['نوع الخدمة', 'تفاصيل الطلب', 'معلومات التواصل'];

const OrderPage: React.FC = () => {
  useSeo('اطلب منظومتك', 'سجل طلبك للحصول على كشف مجاني وعرض سعر لمنظومة الطاقة الشمسية.');
  const settings = useSettings();
  const { state } = useLocation() as { state: Draft | null };
  const [params] = useSearchParams();
  const draft = useMemo<Draft>(() => state || {}, [state]);

  const [step, setStep] = useState(draft.serviceType ? 1 : 0);
  const [serviceType, setServiceType] = useState<ServiceType>(draft.serviceType || (params.get('type') as ServiceType) || 'home');
  const [form, setForm] = useState({ name: '', phone: '', governorate: '', city: '', address: '', message: draft.message || '', serialNumber: '', website: '' });
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ number: string } | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step, done]);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const ok = Array.from(list).filter((f) => f.type.startsWith('image/') && f.size <= 6 * 1024 * 1024);
    if (ok.length < list.length) setError('بعض الملفات ليست صوراً أو أكبر من 6 ميغا');
    setFiles((prev) => [...prev, ...ok].slice(0, 3));
  };

  const next = () => {
    setError('');
    if (step === 1 && !form.governorate) return setError('يرجى اختيار المحافظة');
    setStep((s) => Math.min(2, s + 1));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError('يرجى كتابة الاسم');
    if (form.phone.replace(/\D/g, '').length < 9) return setError('يرجى كتابة رقم هاتف صحيح');
    setSending(true);
    try {
      const payload = {
        name: form.name, phone: form.phone, governorate: form.governorate, city: form.city, address: form.address,
        serviceType,
        source: serviceType === 'maintenance' && !draft.source ? 'maintenance' : draft.source || 'form',
        message: form.message,
        details: { ...(draft.details || {}), ...(form.serialNumber ? { serialNumber: form.serialNumber } : {}) },
        website: form.website,
      };
      const fd = new FormData();
      fd.append('payload', JSON.stringify(payload));
      files.forEach((f) => fd.append('images', f));
      const res = await api.post<{ number: string }>('/api/public/orders', fd);
      try {
        localStorage.setItem('lastOrder', JSON.stringify({ number: res.number, phone: form.phone }));
      } catch { /* ignore */ }
      setDone(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'تعذر إرسال الطلب');
    } finally {
      setSending(false);
    }
  };

  const waMessage = done
    ? [
        `مرحباً ${settings?.company?.shortName || ''}، قمت بتسجيل طلب عبر الموقع ✅`,
        `رقم الطلب: ${done.number}`,
        `الاسم: ${form.name}`,
        `الخدمة: ${SERVICE_LABELS[serviceType]}`,
        `المحافظة: ${form.governorate}${form.city ? ` - ${form.city}` : ''}`,
        draft.details?.packageName && `الباقة: ${draft.details.packageName}`,
        draft.details?.productName && `المنتج: ${draft.details.productName}`,
        draft.details?.system?.panels && `المنظومة المقترحة: ${draft.details.system.panels} ألواح، إنفرتر ${draft.details.system.inverterKw} كيلو، بطاريات ${draft.details.system.batteryKwh} ك.و.س`,
        form.message && `ملاحظات: ${form.message.slice(0, 500)}`,
      ].filter(Boolean).join('\n')
    : '';

  if (done) {
    return (
      <div className="pt-32 pb-20 container-x max-w-2xl">
        <div className="card p-8 md:p-10 text-center">
          <CheckCircle2 size={72} className="mx-auto text-primary-500 mb-4" />
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">تم تسجيل طلبك بنجاح!</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">احتفظ برقم الطلب لمتابعة حالته. سيتواصل معك فريقنا قريباً.</p>
          <div className="inline-block bg-primary-50 dark:bg-primary-900/30 border-2 border-dashed border-primary-300 dark:border-primary-700 rounded-2xl px-8 py-4 mb-8">
            <div className="text-sm text-gray-500">رقم الطلب</div>
            <div className="text-4xl font-extrabold text-primary-700 dark:text-primary-300 tracking-wider" dir="ltr">{done.number}</div>
          </div>
          {settings?.contact?.whatsapp && (
            <>
              <p className="font-bold text-gray-800 dark:text-gray-200 mb-3">لتسريع الرد، أرسل تفاصيل طلبك عبر الواتساب:</p>
              <a href={waLink(settings.contact.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className="btn-wa w-full text-lg py-4 mb-3">
                <WhatsAppIcon size={24} /> إرسال الطلب عبر واتساب
              </a>
            </>
          )}
          <Link to={`/track?number=${done.number}`} className="btn-outline w-full py-3"><Search size={18} /> تتبع حالة الطلب</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 bg-gray-50 dark:bg-dark-bg min-h-screen">
      <div className="container-x max-w-3xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-2">اطلب منظومتك</h1>
          <p className="text-gray-600 dark:text-gray-400">3 خطوات بسيطة، وكشف فني مجاني</p>
        </div>

        <ol className="flex items-center justify-between mb-8 max-w-md mx-auto">
          {STEPS.map((s, i) => (
            <li key={s} className="flex-1 flex flex-col items-center relative">
              {i > 0 && <span className={cx('absolute top-4 right-1/2 w-full h-0.5 -z-0', i <= step ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700')} />}
              <span className={cx('relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold', i <= step ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500')}>{i + 1}</span>
              <span className={cx('text-xs mt-2 font-bold', i <= step ? 'text-primary-700 dark:text-primary-300' : 'text-gray-400')}>{s}</span>
            </li>
          ))}
        </ol>

        {(draft.details?.system?.panels || draft.details?.packageName || draft.details?.productName) && (
          <div className="card p-4 mb-6 border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10">
            <div className="text-sm font-bold text-primary-800 dark:text-primary-300 mb-2 flex items-center gap-2"><PackageIcon size={16} /> {draft.details?.packageName || draft.details?.productName || 'المنظومة المقترحة من الحاسبة'}</div>
            {draft.details?.system?.panels ? (
              <div className="flex flex-wrap gap-4 text-sm text-gray-700 dark:text-gray-300">
                <span className="flex items-center gap-1"><Sun size={16} className="text-yellow-500" /> {draft.details.system.panels} ألواح</span>
                <span className="flex items-center gap-1"><Zap size={16} className="text-orange-500" /> إنفرتر {draft.details.system.inverterKw} كيلو</span>
                <span className="flex items-center gap-1"><Battery size={16} className="text-emerald-500" /> {draft.details.system.batteryKwh} ك.و.س</span>
                {!!draft.details.system.estimatedCostUsd && <span>≈ {fmtNumber(draft.details.system.estimatedCostUsd)}$</span>}
              </div>
            ) : null}
          </div>
        )}

        <form onSubmit={submit} className="card p-6 md:p-8">
          {step === 0 && (
            <div className="grid sm:grid-cols-2 gap-3">
              {SERVICE_TYPES.map((s) => (
                <button type="button" key={s.value} onClick={() => { setServiceType(s.value); setStep(1); }}
                  className={cx('flex items-center gap-4 p-4 rounded-2xl border-2 text-right transition', serviceType === s.value ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-100 dark:border-gray-700 hover:border-primary-300')}>
                  <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-300 flex items-center justify-center shrink-0"><Icon name={s.icon} size={24} /></div>
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white">{s.label}</div>
                    <div className="text-sm text-gray-500">{s.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="text-sm text-gray-500">نوع الخدمة: <b className="text-gray-900 dark:text-white">{SERVICE_LABELS[serviceType]}</b> <button type="button" className="text-primary-600 font-bold mr-2" onClick={() => setStep(0)}>تغيير</button></div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="gov">المحافظة *</label>
                  <select id="gov" className="input" value={form.governorate} onChange={set('governorate')} required>
                    <option value="">اختر المحافظة</option>
                    {GOVERNORATES.map((g) => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="city">المدينة / المنطقة</label>
                  <input id="city" className="input" value={form.city} onChange={set('city')} maxLength={80} placeholder="مثال: المزة" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="address">العنوان التفصيلي (اختياري)</label>
                <input id="address" className="input" value={form.address} onChange={set('address')} maxLength={200} />
              </div>
              {serviceType === 'maintenance' && (
                <div>
                  <label className="label" htmlFor="serial">رقم الكفالة / الرقم التسلسلي (إن وجد)</label>
                  <input id="serial" className="input" value={form.serialNumber} onChange={set('serialNumber')} maxLength={60} dir="ltr" />
                </div>
              )}
              <div>
                <label className="label" htmlFor="msg">{serviceType === 'maintenance' ? 'صف المشكلة' : 'ما الأجهزة التي تريد تشغيلها؟ أو أي تفاصيل أخرى'}</label>
                <textarea id="msg" className="input min-h-[120px]" value={form.message} onChange={set('message')} maxLength={2000} placeholder={serviceType === 'agricultural' ? 'مثال: غطاس 7.5 حصان، عمق البئر 150 متر' : 'مثال: براد، غسالة، 10 لمبات، مكيف'} />
              </div>
              <div>
                <span className="label">صور للسطح أو المنظومة الحالية (اختياري - حتى 3 صور)</span>
                <div className="flex flex-wrap gap-3">
                  {files.map((f, i) => (
                    <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                      <img src={previews[i]} alt={f.name} className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setFiles((l) => l.filter((_, j) => j !== i))} className="absolute top-1 left-1 bg-black/60 text-white rounded-full p-1" aria-label="حذف الصورة"><X size={14} /></button>
                    </div>
                  ))}
                  {files.length < 3 && (
                    <label className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-primary-400 hover:text-primary-500">
                      <ImagePlus size={24} />
                      <span className="text-xs mt-1">إضافة</span>
                      <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
                    </label>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="label" htmlFor="name">الاسم الكامل *</label>
                <input id="name" className="input" value={form.name} onChange={set('name')} maxLength={80} required autoComplete="name" />
              </div>
              <div>
                <label className="label" htmlFor="phone">رقم الهاتف (واتساب) *</label>
                <input id="phone" className="input text-left" dir="ltr" type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} maxLength={25} placeholder="09xx xxx xxx" required autoComplete="tel" />
                <p className="text-xs text-gray-500 mt-1">سنتواصل معك على هذا الرقم عبر الواتساب أو الاتصال.</p>
              </div>
              <input type="text" name="website" value={form.website} onChange={set('website')} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            </div>
          )}

          {error && <div className="mt-5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-xl p-3 text-sm font-bold">{error}</div>}

          {step > 0 && (
            <div className="flex justify-between gap-3 mt-8">
              <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-outline"><ArrowRight size={18} /> السابق</button>
              {step < 2 ? (
                <button type="button" onClick={next} className="btn-primary">التالي <ArrowLeft size={18} /></button>
              ) : (
                <button type="submit" disabled={sending} className="btn-primary px-8">
                  {sending ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />} إرسال الطلب
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default OrderPage;
