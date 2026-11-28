import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator as CalcIcon, Plus, Trash2, Sun, Zap, Battery, Wallet, TrendingDown, ArrowLeft, Info } from 'lucide-react';
import { useSettings } from '../context/SiteContext';
import { APPLIANCE_PRESETS, DEFAULT_APPLIANCES, DEFAULT_PRICING, estimateFromAppliances, estimateFromMonthly } from '../lib/calc';
import { fmtNumber, cx, toLatinDigits } from '../lib/format';
import type { Appliance } from '../types';

const numberInput = (v: string) => {
  const n = parseFloat(toLatinDigits(v));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

const Calculator: React.FC = () => {
  const settings = useSettings();
  const pricing = { ...DEFAULT_PRICING, ...(settings?.pricing || {}) };
  const navigate = useNavigate();
  const [mode, setMode] = useState<'appliances' | 'monthly'>('appliances');
  const [items, setItems] = useState<Appliance[]>(DEFAULT_APPLIANCES);
  const [monthly, setMonthly] = useState('300');

  const est = useMemo(
    () => (mode === 'appliances' ? estimateFromAppliances(items, pricing) : estimateFromMonthly(numberInput(monthly), pricing)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, items, monthly, settings]
  );

  const update = (i: number, patch: Partial<Appliance>) => setItems((list) => list.map((a, j) => (j === i ? { ...a, ...patch } : a)));
  const addPreset = (name: string) => {
    const p = APPLIANCE_PRESETS.find((a) => a.name === name);
    setItems((l) => [...l, p ? { ...p } : { name: 'جهاز آخر', watts: 100, qty: 1, hoursDay: 2, hoursNight: 0 }]);
  };

  const orderIt = () =>
    navigate('/order', {
      state: {
        source: 'calculator',
        serviceType: 'home',
        message: `حسب الحاسبة: استهلاك يومي ${est.dailyKwh} ك.و.س، أحتاج تقريباً ${est.panels} ألواح وإنفرتر ${est.inverterKw} كيلو وبطاريات ${est.batteryKwh} ك.و.س`,
        details: {
          monthlyKwh: mode === 'monthly' ? numberInput(monthly) : undefined,
          appliances: mode === 'appliances' ? items.filter((a) => a.watts > 0 && a.qty > 0) : undefined,
          system: {
            dailyKwh: est.dailyKwh, panels: est.panels, panelWatt: est.panelWatt, inverterKw: est.inverterKw,
            batteryKwh: est.batteryKwh, estimatedCostUsd: est.estimatedCostUsd,
          },
        },
      },
    });

  const showPrice = pricing.showEstimatedPrice !== false;

  return (
    <section id="calculator" className="py-20 bg-gradient-to-br from-primary-50 to-white dark:from-[#102a23] dark:to-dark-bg">
      <div className="container-x">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-white dark:bg-white/10 text-primary-600 dark:text-primary-400 px-4 py-1 rounded-full text-sm font-bold mb-4 shadow-sm">
            <CalcIcon size={16} /> حاسبة المنظومة الذكية
          </div>
          <h2 className="section-title">اعرف حجم منظومتك وتكلفتها خلال دقيقة</h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">أضف أجهزتك وساعات تشغيلها، وسنقترح لك عدد الألواح وحجم الإنفرتر والبطاريات المناسب.</p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-white dark:bg-dark-card rounded-xl p-1 shadow-sm border border-gray-100 dark:border-gray-800">
            {[
              { k: 'appliances', l: 'حسب الأجهزة' },
              { k: 'monthly', l: 'حسب الاستهلاك الشهري' },
            ].map((t) => (
              <button key={t.k} onClick={() => setMode(t.k as typeof mode)} className={cx('px-5 py-2 rounded-lg font-bold text-sm transition', mode === t.k ? 'bg-primary-600 text-white shadow' : 'text-gray-600 dark:text-gray-300')}>
                {t.l}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 card p-5 md:p-6">
            {mode === 'appliances' ? (
              <>
                <div className="hidden md:grid grid-cols-12 gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 px-1 mb-2">
                  <div className="col-span-4">الجهاز</div>
                  <div className="col-span-2">الاستطاعة (واط)</div>
                  <div className="col-span-2">العدد</div>
                  <div className="col-span-2">ساعات نهاراً</div>
                  <div className="col-span-2">ساعات ليلاً</div>
                </div>
                <div className="space-y-3 md:space-y-2">
                  {items.map((a, i) => (
                    <div key={i} className="grid grid-cols-2 md:grid-cols-12 gap-2 items-center bg-gray-50 dark:bg-gray-800/50 md:bg-transparent md:dark:bg-transparent p-3 md:p-0 rounded-xl">
                      <input className="input py-2 col-span-2 md:col-span-4" value={a.name} onChange={(e) => update(i, { name: e.target.value })} aria-label="اسم الجهاز" />
                      {(['watts', 'qty', 'hoursDay', 'hoursNight'] as const).map((f) => (
                        <label key={f} className="md:col-span-2 relative">
                          <span className="md:hidden text-[11px] text-gray-500 block mb-0.5">{{ watts: 'واط', qty: 'العدد', hoursDay: 'ساعات نهاراً', hoursNight: 'ساعات ليلاً' }[f]}</span>
                          <input
                            type="number"
                            inputMode="decimal"
                            min={0}
                            max={f.startsWith('hours') ? 24 : undefined}
                            step={f.startsWith('hours') ? 0.5 : 1}
                            className={cx('input py-2 text-center', f === 'hoursNight' && 'pl-9')}
                            value={a[f]}
                            onChange={(e) => update(i, { [f]: Math.min(f.startsWith('hours') ? 24 : 1e6, numberInput(e.target.value)) })}
                          />
                          {f === 'hoursNight' && (
                            <button onClick={() => setItems((l) => l.filter((_, j) => j !== i))} className="absolute left-2 bottom-2.5 text-gray-400 hover:text-red-500" aria-label="حذف الجهاز">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2 items-center">
                  <select className="input py-2 w-auto flex-1 min-w-[200px]" value="" onChange={(e) => e.target.value && addPreset(e.target.value)}>
                    <option value="">+ أضف جهازاً من القائمة...</option>
                    {APPLIANCE_PRESETS.map((p) => <option key={p.name} value={p.name}>{p.name} ({p.watts} واط)</option>)}
                  </select>
                  <button onClick={() => addPreset('')} className="btn-outline py-2"><Plus size={16} /> جهاز مخصص</button>
                </div>
              </>
            ) : (
              <div className="py-6">
                <label className="label">متوسط استهلاكك الشهري (كيلو واط ساعي)</label>
                <input type="number" inputMode="decimal" min={0} className="input text-2xl font-bold" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
                <p className="text-sm text-gray-500 mt-3 flex items-start gap-2">
                  <Info size={16} className="shrink-0 mt-0.5" />
                  تجد الرقم في فاتورة الكهرباء. نفترض أن 40% من الاستهلاك يكون ليلاً على البطاريات.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-primary-700 to-primary-900 text-white p-6 shadow-2xl shadow-primary-900/20 flex flex-col">
            <h3 className="font-extrabold text-lg mb-1">المنظومة المقترحة لك</h3>
            <p className="text-primary-100 text-sm mb-5">استهلاك يومي تقريبي: <b className="text-white">{est.dailyKwh}</b> كيلو واط ساعي</p>
            <div className="grid grid-cols-3 gap-3 mb-5">
              <Res icon={<Sun className="text-yellow-300" />} v={est.panels} unit={`لوح ${est.panelWatt}W`} />
              <Res icon={<Zap className="text-orange-300" />} v={est.inverterKw} unit="كيلو إنفرتر" />
              <Res icon={<Battery className="text-emerald-300" />} v={est.batteryKwh} unit="ك.و.س بطاريات" />
            </div>
            {showPrice && est.estimatedCostUsd > 0 && (
              <div className="bg-white/10 rounded-xl p-4 mb-3">
                <div className="flex items-center gap-2 text-primary-100 text-sm"><Wallet size={16} /> التكلفة التقريبية</div>
                <div className="text-2xl font-extrabold mt-1">من {fmtNumber(est.costMinUsd)}$ إلى {fmtNumber(est.costMaxUsd)}$</div>
              </div>
            )}
            {est.monthlySavingsSyp > 0 && (
              <div className="bg-white/10 rounded-xl p-4 mb-5">
                <div className="flex items-center gap-2 text-primary-100 text-sm"><TrendingDown size={16} /> توفير شهري تقديري</div>
                <div className="text-xl font-extrabold mt-1">{fmtNumber(est.monthlySavingsSyp)} ل.س</div>
                {showPrice && est.paybackMonths > 0 && est.paybackMonths < 600 && (
                  <div className="text-xs text-primary-100 mt-1">تسترد قيمة المنظومة خلال قرابة {est.paybackMonths >= 24 ? `${(est.paybackMonths / 12).toFixed(1)} سنة` : `${est.paybackMonths} شهر`}</div>
                )}
              </div>
            )}
            <button disabled={!est.panels} onClick={orderIt} className="btn w-full bg-white text-primary-700 hover:bg-gray-100 py-3.5 mt-auto">
              اطلب هذه المنظومة <ArrowLeft size={18} />
            </button>
            <p className="text-[11px] text-primary-200 mt-3 text-center">النتائج تقديرية، ويحدد الكشف الفني المجاني الحجم والسعر النهائي.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

const Res: React.FC<{ icon: React.ReactNode; v: number; unit: string }> = ({ icon, v, unit }) => (
  <div className="bg-white/10 rounded-xl p-3 text-center">
    <div className="flex justify-center mb-1">{icon}</div>
    <div className="text-2xl font-extrabold">{fmtNumber(v, 1)}</div>
    <div className="text-[11px] text-primary-100 leading-tight">{unit}</div>
  </div>
);

export default Calculator;
