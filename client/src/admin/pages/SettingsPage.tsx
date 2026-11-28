import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, ExternalLink, Info } from 'lucide-react';
import { api } from '../../lib/api';
import { STATUSES } from '../../lib/constants';
import { cx, fmtNumber, fmtPhone } from '../../lib/format';
import { waLink, waNumber } from '../../lib/whatsapp';
import { estimateFromAppliances, DEFAULT_APPLIANCES } from '../../lib/calc';
import { useSite } from '../../context/SiteContext';
import WhatsAppIcon from '../../components/WhatsAppIcon';
import { Field, ImageInput, ListInput, PageTitle, Spinner, Toggle, useToast } from '../components/ui';
import { IconPicker } from './CrudPage';
import type { Settings } from '../../types';

const TABS = [
  { k: 'contact', l: 'الشركة والتواصل' },
  { k: 'home', l: 'الصفحة الرئيسية' },
  { k: 'pricing', l: 'الأسعار والحاسبة' },
  { k: 'templates', l: 'رسائل الواتساب' },
  { k: 'seo', l: 'SEO والمستشار الذكي' },
] as const;

type Tab = (typeof TABS)[number]['k'];

const SettingsPage: React.FC = () => {
  const { reload } = useSite();
  const [s, setS] = useState<Settings | null>(null);
  const [tab, setTab] = useState<Tab>('contact');
  const [saving, setSaving] = useState(false);
  const { toast, toastNode } = useToast();

  useEffect(() => {
    api.get<Settings>('/api/admin/settings').then(setS);
  }, []);

  if (!s) return <Spinner />;

  const set = <K extends keyof Settings>(section: K, patch: Partial<Settings[K]>) =>
    setS((prev) => (prev ? { ...prev, [section]: { ...(prev[section] as object), ...patch } } : prev));

  const save = async () => {
    setSaving(true);
    try {
      const saved = await api.put<Settings>('/api/admin/settings', s as unknown as Record<string, unknown>);
      setS(saved);
      reload();
      toast('تم حفظ الإعدادات وتحديث الموقع');
    } catch (e) {
      toast((e as Error).message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const text = <K extends keyof Settings>(section: K, key: keyof Settings[K] & string, label: string, opts: { hint?: string; dir?: 'ltr'; area?: boolean; full?: boolean; type?: string } = {}) => {
    const value = ((s[section] as Record<string, unknown>)?.[key] ?? '') as string | number;
    const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(section, { [key]: opts.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value } as Partial<Settings[K]>);
    return (
      <Field label={label} hint={opts.hint} className={opts.full || opts.area ? 'md:col-span-2' : ''}>
        {opts.area ? <textarea className="input min-h-[90px]" value={value} onChange={onChange} /> : <input className="input" type={opts.type || 'text'} step="any" dir={opts.dir} value={value} onChange={onChange} />}
      </Field>
    );
  };

  const sample = estimateFromAppliances(DEFAULT_APPLIANCES, s.pricing);

  return (
    <>
      <PageTitle title="إعدادات الموقع" subtitle="كل التغييرات تظهر على الموقع فوراً بعد الحفظ" actions={<button onClick={save} disabled={saving} className="btn-primary btn-sm"><Save size={16} /> {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}</button>} />
      <div className="flex gap-1 overflow-x-auto no-scrollbar mb-5 bg-white dark:bg-dark-card rounded-xl p-1 border border-gray-100 dark:border-gray-800 w-fit max-w-full">
        {TABS.map((t) => (
          <button key={t.k} onClick={() => setTab(t.k)} className={cx('px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap', tab === t.k ? 'bg-primary-600 text-white' : 'text-gray-600 dark:text-gray-300')}>{t.l}</button>
        ))}
      </div>

      {tab === 'contact' && (
        <div className="space-y-6">
          <section className="card p-5 border-2 border-[#25D366]/40">
            <h2 className="font-extrabold mb-1 flex items-center gap-2"><WhatsAppIcon className="text-[#25D366]" /> رقم الواتساب</h2>
            <p className="text-sm text-gray-500 mb-4">هذا الرقم يُستخدم في كل أزرار الواتساب بالموقع، وفي رسائل الطلبات. عند تغيير الرقم يكفي تعديله هنا.</p>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="رقم الواتساب" hint={s.contact.whatsapp ? `سيُحفظ بالصيغة: ${fmtPhone(waNumber(s.contact.whatsapp))}` : 'مثال: 0944123456 أو +963944123456'}>
                <div className="flex gap-2">
                  <input className="input" dir="ltr" value={s.contact.whatsapp} onChange={(e) => set('contact', { whatsapp: e.target.value })} />
                  {s.contact.whatsapp && <a href={waLink(s.contact.whatsapp, 'اختبار')} target="_blank" rel="noopener noreferrer" className="btn-wa px-3" title="اختبار الرقم"><ExternalLink size={16} /></a>}
                </div>
              </Field>
              {text('contact', 'whatsappGreeting', 'الرسالة الافتراضية عند الضغط على زر الواتساب')}
            </div>
          </section>
          <section className="card p-5">
            <h2 className="font-extrabold mb-4">معلومات التواصل</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {text('contact', 'phone', 'رقم الهاتف الرئيسي', { dir: 'ltr' })}
              {text('contact', 'phone2', 'رقم هاتف إضافي', { dir: 'ltr' })}
              {text('contact', 'email', 'البريد الإلكتروني', { dir: 'ltr' })}
              {text('contact', 'workingHours', 'أوقات الدوام')}
              {text('contact', 'city', 'المدينة')}
              {text('contact', 'address', 'العنوان')}
              {text('contact', 'mapEmbedUrl', 'رابط تضمين خريطة Google (اختياري)', { dir: 'ltr', full: true, hint: 'من Google Maps: مشاركة ← تضمين خريطة ← انسخ الرابط الموجود داخل src="..."' })}
            </div>
          </section>
          <section className="card p-5">
            <h2 className="font-extrabold mb-4">الشركة</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {text('company', 'name', 'اسم الشركة الكامل')}
              {text('company', 'shortName', 'الاسم المختصر (يظهر في الشعار)')}
              {text('company', 'tagline', 'العبارة تحت الشعار')}
              <Field label="الشعار (اختياري)"><ImageInput value={s.company.logoUrl} onChange={(v) => set('company', { logoUrl: v })} /></Field>
              {text('company', 'about', 'نبذة عن الشركة (تظهر في الفوتر)', { area: true })}
            </div>
          </section>
          <section className="card p-5">
            <h2 className="font-extrabold mb-4">وسائل التواصل الاجتماعي</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {text('social', 'facebook', 'فيسبوك', { dir: 'ltr' })}
              {text('social', 'instagram', 'إنستغرام', { dir: 'ltr' })}
              {text('social', 'telegram', 'تلغرام', { dir: 'ltr' })}
              {text('social', 'youtube', 'يوتيوب', { dir: 'ltr' })}
              {text('social', 'tiktok', 'تيك توك', { dir: 'ltr' })}
            </div>
          </section>
        </div>
      )}

      {tab === 'home' && (
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="font-extrabold mb-4">الواجهة الرئيسية (Hero)</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {text('hero', 'badge', 'الشارة الصغيرة')}
              {text('hero', 'title', 'العنوان - الجزء الأول')}
              {text('hero', 'highlight', 'الكلمة الملونة')}
              {text('hero', 'titleEnd', 'العنوان - السطر الثاني')}
              {text('hero', 'subtitle', 'النص التعريفي', { area: true })}
              <Field label="صورة الخلفية" className="md:col-span-2"><ImageInput value={s.hero.imageUrl} onChange={(v) => set('hero', { imageUrl: v })} /></Field>
              <Field label="النقاط المميزة" className="md:col-span-2"><ListInput value={s.hero.bullets || []} onChange={(v) => set('hero', { bullets: v })} /></Field>
            </div>
          </section>
          <section className="card p-5">
            <h2 className="font-extrabold mb-4">الأرقام والإحصائيات</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {text('stats', 'projects', 'عدد المشاريع', { type: 'number' })}
              {text('stats', 'customers', 'عدد الزبائن', { type: 'number' })}
              {text('stats', 'years', 'سنوات الخبرة', { type: 'number' })}
              {text('stats', 'warrantyYears', 'سنوات الكفالة', { type: 'number' })}
            </div>
          </section>
          <section className="card p-5">
            <h2 className="font-extrabold mb-4">لماذا تختارنا؟</h2>
            <div className="space-y-4">
              {s.features.map((f, i) => (
                <div key={i} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 space-y-3">
                  <div className="flex gap-2">
                    <input className="input" placeholder="العنوان" value={f.title} onChange={(e) => setS({ ...s, features: s.features.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} />
                    <button onClick={() => setS({ ...s, features: s.features.filter((_, j) => j !== i) })} className="p-2 text-red-500" aria-label="حذف"><Trash2 size={18} /></button>
                  </div>
                  <textarea className="input" placeholder="الوصف" value={f.description} onChange={(e) => setS({ ...s, features: s.features.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })} />
                  <IconPicker value={f.icon} onChange={(v) => setS({ ...s, features: s.features.map((x, j) => (j === i ? { ...x, icon: v } : x)) })} />
                </div>
              ))}
              <button onClick={() => setS({ ...s, features: [...s.features, { title: '', description: '', icon: 'ShieldCheck' }] })} className="btn-outline btn-sm"><Plus size={16} /> إضافة ميزة</button>
            </div>
          </section>
          <section className="card p-5">
            <h2 className="font-extrabold mb-4">أقسام الموقع</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Toggle checked={s.sections.showPackages} onChange={(v) => set('sections', { showPackages: v })} label="إظهار الباقات" />
              <Toggle checked={s.sections.showTestimonials} onChange={(v) => set('sections', { showTestimonials: v })} label="إظهار آراء الزبائن" />
              <Toggle checked={s.sections.showFaq} onChange={(v) => set('sections', { showFaq: v })} label="إظهار الأسئلة الشائعة" />
              <Toggle checked={s.sections.showAiChat} onChange={(v) => set('sections', { showAiChat: v })} label="إظهار المستشار الذكي" />
              {text('sections', 'announcement', 'شريط إعلان أعلى الموقع (اتركه فارغاً لإخفائه)', { full: true, hint: 'مثال: 🔥 عرض خاص: صيانة مجانية مع كل منظومة حتى نهاية الشهر' })}
            </div>
          </section>
        </div>
      )}

      {tab === 'pricing' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <section className="card p-5 lg:col-span-2">
            <h2 className="font-extrabold mb-1">معطيات الحاسبة</h2>
            <p className="text-sm text-gray-500 mb-4">تُستخدم هذه القيم لحساب المنظومة المقترحة وتكلفتها التقريبية في حاسبة الموقع. حدّثها عند تغير الأسعار.</p>
            <div className="grid md:grid-cols-2 gap-4">
              {text('pricing', 'usdToSyp', 'سعر صرف الدولار (ل.س)', { type: 'number' })}
              {text('pricing', 'gridTariffSyp', 'تكلفة الكيلو واط ساعي البديلة (ل.س)', { type: 'number', hint: 'سعر الكهرباء أو الأمبيرات - لحساب التوفير' })}
              {text('pricing', 'panelWatt', 'استطاعة اللوح (واط)', { type: 'number' })}
              {text('pricing', 'panelPriceUsd', 'سعر اللوح ($)', { type: 'number' })}
              {text('pricing', 'inverterPricePerKwUsd', 'سعر الإنفرتر لكل كيلو واط ($)', { type: 'number' })}
              {text('pricing', 'batteryPricePerKwhUsd', 'سعر البطارية لكل كيلو واط ساعي ($)', { type: 'number' })}
              {text('pricing', 'installationPercent', 'تكلفة التركيب والملحقات (% من المعدات)', { type: 'number' })}
              {text('pricing', 'sunHours', 'ساعات الشمس الفعالة يومياً', { type: 'number' })}
              {text('pricing', 'systemEfficiency', 'كفاءة النظام (0 - 1)', { type: 'number', hint: 'عادة 0.75 - 0.85' })}
              {text('pricing', 'batteryDoD', 'عمق تفريغ البطارية (0 - 1)', { type: 'number', hint: 'ليثيوم 0.9 - جل 0.5' })}
              <div className="md:col-span-2"><Toggle checked={s.pricing.showEstimatedPrice} onChange={(v) => set('pricing', { showEstimatedPrice: v })} label="إظهار التكلفة التقريبية للزوار" /></div>
            </div>
          </section>
          <aside className="card p-5 h-fit">
            <h3 className="font-extrabold mb-3 flex items-center gap-2"><Info size={18} /> معاينة</h3>
            <p className="text-xs text-gray-500 mb-3">منزل نموذجي (إنارة، براد، غسالة، تلفاز، راوتر):</p>
            <ul className="text-sm space-y-2">
              <li className="flex justify-between"><span>الاستهلاك اليومي</span><b>{sample.dailyKwh} ك.و.س</b></li>
              <li className="flex justify-between"><span>الألواح</span><b>{sample.panels}</b></li>
              <li className="flex justify-between"><span>الإنفرتر</span><b>{sample.inverterKw} كيلو</b></li>
              <li className="flex justify-between"><span>البطاريات</span><b>{sample.batteryKwh} ك.و.س</b></li>
              <li className="flex justify-between border-t border-gray-100 dark:border-gray-800 pt-2"><span>التكلفة</span><b>{fmtNumber(sample.costMinUsd)}$ - {fmtNumber(sample.costMaxUsd)}$</b></li>
            </ul>
          </aside>
        </div>
      )}

      {tab === 'templates' && (
        <section className="card p-5">
          <h2 className="font-extrabold mb-1">قوالب رسائل الواتساب</h2>
          <p className="text-sm text-gray-500 mb-2">تظهر في صفحة كل طلب لإرسالها للزبون بضغطة. القالب المرتبط بحالة الطلب الحالية يُقترح تلقائياً.</p>
          <p className="text-xs text-gray-500 mb-5 bg-gray-50 dark:bg-gray-800 rounded-lg p-3" dir="rtl">
            المتغيرات المتاحة: <code dir="ltr">{'{name}'}</code> اسم الزبون · <code dir="ltr">{'{number}'}</code> رقم الطلب · <code dir="ltr">{'{company}'}</code> اسم الشركة · <code dir="ltr">{'{quote}'}</code> عرض السعر · <code dir="ltr">{'{date}'}</code> الموعد · <code dir="ltr">{'{status}'}</code> الحالة
          </p>
          <div className="space-y-4">
            {(s.whatsappTemplates || []).map((t, i) => {
              const upd = (patch: Partial<typeof t>) => setS({ ...s, whatsappTemplates: s.whatsappTemplates!.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return (
                <div key={i} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 space-y-3">
                  <div className="grid md:grid-cols-[1fr_200px_auto] gap-2">
                    <input className="input" placeholder="عنوان القالب" value={t.title} onChange={(e) => upd({ title: e.target.value })} />
                    <select className="input" value={t.key} onChange={(e) => upd({ key: e.target.value })} aria-label="الحالة المرتبطة">
                      <option value="">بدون حالة</option>
                      {STATUSES.map((st) => <option key={st.value} value={st.value}>{st.label}</option>)}
                    </select>
                    <button onClick={() => setS({ ...s, whatsappTemplates: s.whatsappTemplates!.filter((_, j) => j !== i) })} className="p-2 text-red-500" aria-label="حذف"><Trash2 size={18} /></button>
                  </div>
                  <textarea className="input min-h-[100px]" value={t.body} onChange={(e) => upd({ body: e.target.value })} />
                </div>
              );
            })}
            <button onClick={() => setS({ ...s, whatsappTemplates: [...(s.whatsappTemplates || []), { key: '', title: 'قالب جديد', body: 'مرحباً {name}، ' }] })} className="btn-outline btn-sm"><Plus size={16} /> إضافة قالب</button>
          </div>
        </section>
      )}

      {tab === 'seo' && (
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="font-extrabold mb-4">محركات البحث (SEO)</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {text('seo', 'title', 'عنوان الموقع', { full: true })}
              {text('seo', 'description', 'وصف الموقع', { area: true })}
              {text('seo', 'keywords', 'الكلمات المفتاحية (مفصولة بفواصل)', { full: true })}
            </div>
          </section>
          <section className="card p-5">
            <h2 className="font-extrabold mb-1">المستشار الذكي</h2>
            <p className="text-sm text-gray-500 mb-4">يعمل عند إضافة GEMINI_API_KEY في ملف ‎.env على السيرفر. المفتاح لا يظهر للزوار.</p>
            <div className="space-y-4">
              <Toggle checked={s.ai.enabled} onChange={(v) => set('ai', { enabled: v })} label="تفعيل المستشار الذكي" />
              {text('ai', 'extraInstructions', 'تعليمات إضافية للمستشار', { area: true, hint: 'مثال: لدينا عرض تقسيط على 6 أشهر. ركز على بطاريات الليثيوم.' })}
            </div>
          </section>
        </div>
      )}

      <div className="sticky bottom-4 mt-6 flex justify-end">
        <button onClick={save} disabled={saving} className="btn-primary shadow-2xl"><Save size={18} /> {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}</button>
      </div>
      {toastNode}
    </>
  );
};

export default SettingsPage;
