import { Star } from 'lucide-react';
import Icon from '../../components/Icon';
import { PRODUCT_CATEGORIES, PROJECT_CATEGORIES } from '../../lib/constants';
import { fmtDate, fmtNumber } from '../../lib/format';
import type { CrudConfig } from './CrudPage';
import type { Faq, Package, Product, Project, Service, Testimonial, Warranty } from '../../types';

/* eslint-disable @typescript-eslint/no-explicit-any */
export const contentConfigs: Record<string, CrudConfig<any>> = {
  services: {
    endpoint: '/api/admin/services',
    title: 'الخدمات',
    subtitle: 'تظهر في قسم "خدماتنا" بالصفحة الرئيسية',
    singular: 'خدمة',
    defaults: { title: '', description: '', icon: 'Sun', active: true },
    fields: [
      { name: 'title', label: 'العنوان', type: 'text', required: true, full: true },
      { name: 'description', label: 'الوصف', type: 'textarea' },
      { name: 'icon', label: 'الأيقونة', type: 'icon' },
    ],
    renderItem: (s: Service) => (
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/40 text-primary-600 flex items-center justify-center shrink-0"><Icon name={s.icon} size={20} /></div>
        <div className="min-w-0"><div className="font-bold">{s.title}</div><div className="text-xs text-gray-500 truncate">{s.description}</div></div>
      </div>
    ),
  } as CrudConfig<Service>,

  packages: {
    endpoint: '/api/admin/packages',
    title: 'الباقات',
    subtitle: 'باقات المنظومات الجاهزة مع أسعارها',
    singular: 'باقة',
    defaults: { name: '', capacityKw: 0, suitableFor: '', description: '', features: [], panels: 0, inverterKw: 0, batteryKwh: 0, priceUsd: 0, showPrice: true, popular: false, active: true },
    fields: [
      { name: 'name', label: 'اسم الباقة', type: 'text', required: true },
      { name: 'capacityKw', label: 'الاستطاعة (كيلو واط)', type: 'number' },
      { name: 'suitableFor', label: 'مناسبة لـ', type: 'text', full: true },
      { name: 'panels', label: 'عدد الألواح', type: 'number' },
      { name: 'inverterKw', label: 'الإنفرتر (كيلو)', type: 'number' },
      { name: 'batteryKwh', label: 'البطاريات (ك.و.س)', type: 'number' },
      { name: 'priceUsd', label: 'السعر ($)', type: 'number' },
      { name: 'showPrice', label: 'إظهار السعر', type: 'boolean' },
      { name: 'popular', label: 'مميزة (الأكثر طلباً)', type: 'boolean' },
      { name: 'features', label: 'المميزات', type: 'list' },
      { name: 'description', label: 'وصف إضافي', type: 'textarea' },
    ],
    renderItem: (p: Package) => (
      <div>
        <div className="font-bold flex items-center gap-2">{p.name} {p.popular && <Star size={14} className="text-yellow-500" fill="currentColor" />}</div>
        <div className="text-xs text-gray-500">{p.panels} ألواح · {p.inverterKw} كيلو · {p.batteryKwh} ك.و.س · {p.showPrice ? `${fmtNumber(p.priceUsd)}$` : 'السعر مخفي'}</div>
      </div>
    ),
  } as CrudConfig<Package>,

  products: {
    endpoint: '/api/admin/products',
    title: 'المنتجات',
    subtitle: 'كتالوج الألواح والإنفرترات والبطاريات',
    singular: 'منتج',
    defaults: { name: '', brand: '', category: 'panel', description: '', specs: [], priceUsd: 0, showPrice: true, warrantyYears: 0, imageUrl: '', inStock: true, active: true },
    fields: [
      { name: 'name', label: 'اسم المنتج', type: 'text', required: true, full: true },
      { name: 'brand', label: 'الماركة', type: 'text' },
      { name: 'category', label: 'التصنيف', type: 'select', options: PRODUCT_CATEGORIES },
      { name: 'priceUsd', label: 'السعر ($)', type: 'number' },
      { name: 'warrantyYears', label: 'سنوات الكفالة', type: 'number' },
      { name: 'showPrice', label: 'إظهار السعر', type: 'boolean' },
      { name: 'inStock', label: 'متوفر', type: 'boolean' },
      { name: 'imageUrl', label: 'الصورة', type: 'image' },
      { name: 'specs', label: 'المواصفات', type: 'list' },
      { name: 'description', label: 'الوصف', type: 'textarea' },
    ],
    image: (p: Product) => p.imageUrl,
    renderItem: (p: Product) => (
      <div>
        <div className="font-bold">{p.name}</div>
        <div className="text-xs text-gray-500">{PRODUCT_CATEGORIES.find((c) => c.value === p.category)?.label} · {p.brand} · {p.priceUsd ? `${fmtNumber(p.priceUsd)}$` : '-'} {!p.inStock && '· غير متوفر'}</div>
      </div>
    ),
  } as CrudConfig<Product>,

  projects: {
    endpoint: '/api/admin/projects',
    title: 'المشاريع',
    subtitle: 'معرض الأعمال - المشاريع المميزة تظهر في الصفحة الرئيسية',
    singular: 'مشروع',
    defaults: { title: '', location: '', governorate: '', category: 'home', capacity: '', description: '', imageUrl: '', gallery: [], featured: true, active: true },
    fields: [
      { name: 'title', label: 'اسم المشروع', type: 'text', required: true },
      { name: 'capacity', label: 'الاستطاعة', type: 'text', hint: 'مثال: نظام 8 كيلو واط' },
      { name: 'location', label: 'الموقع', type: 'text', hint: 'مثال: ريف دمشق - يعفور' },
      { name: 'governorate', label: 'المحافظة', type: 'text' },
      { name: 'category', label: 'التصنيف', type: 'select', options: PROJECT_CATEGORIES },
      { name: 'featured', label: 'يظهر في الرئيسية', type: 'boolean' },
      { name: 'imageUrl', label: 'الصورة الرئيسية', type: 'image' },
      { name: 'gallery', label: 'صور إضافية', type: 'gallery' },
      { name: 'description', label: 'وصف المشروع', type: 'textarea' },
    ],
    image: (p: Project) => p.imageUrl,
    renderItem: (p: Project) => (
      <div><div className="font-bold">{p.title}</div><div className="text-xs text-gray-500">{p.location} · {p.capacity}</div></div>
    ),
  } as CrudConfig<Project>,

  testimonials: {
    endpoint: '/api/admin/testimonials',
    title: 'آراء الزبائن',
    singular: 'رأي',
    defaults: { name: '', location: '', text: '', rating: 5, imageUrl: '', active: true },
    fields: [
      { name: 'name', label: 'اسم الزبون', type: 'text', required: true },
      { name: 'location', label: 'المنطقة', type: 'text' },
      { name: 'rating', label: 'التقييم', type: 'select', options: [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: '★'.repeat(n) })) },
      { name: 'text', label: 'نص الرأي', type: 'textarea', required: true },
      { name: 'imageUrl', label: 'الصورة (اختياري)', type: 'image' },
    ],
    renderItem: (t: Testimonial) => (
      <div><div className="font-bold">{t.name} <span className="text-yellow-500 text-xs">{'★'.repeat(t.rating)}</span></div><div className="text-xs text-gray-500 truncate">{t.text}</div></div>
    ),
  } as CrudConfig<Testimonial>,

  faqs: {
    endpoint: '/api/admin/faqs',
    title: 'الأسئلة الشائعة',
    singular: 'سؤال',
    defaults: { question: '', answer: '', active: true },
    fields: [
      { name: 'question', label: 'السؤال', type: 'text', required: true, full: true },
      { name: 'answer', label: 'الجواب', type: 'textarea', required: true },
    ],
    renderItem: (f: Faq) => <div><div className="font-bold">{f.question}</div><div className="text-xs text-gray-500 truncate">{f.answer}</div></div>,
  } as CrudConfig<Faq>,
};

export const warrantyConfig: CrudConfig<any> = {
  endpoint: '/api/admin/warranties',
  title: 'الكفالات',
  subtitle: 'سجل كفالات الزبائن - يستطيع الزبون الاستعلام عنها من صفحة الصيانة والكفالة',
  singular: 'كفالة',
  sortable: false,
  searchable: true,
  hasActive: false,
  defaults: { serialNumber: '', customerName: '', phone: '', system: '', warrantyYears: 5, orderNumber: '', notes: '' },
  fields: [
    { name: 'serialNumber', label: 'رقم الكفالة', type: 'text', required: true, dir: 'ltr', hint: 'يُعطى للزبون على بطاقة الكفالة' },
    { name: 'customerName', label: 'اسم الزبون', type: 'text', required: true },
    { name: 'phone', label: 'الهاتف', type: 'text', dir: 'ltr' },
    { name: 'orderNumber', label: 'رقم الطلب المرتبط', type: 'text', dir: 'ltr' },
    { name: 'system', label: 'وصف المنظومة', type: 'text', full: true, hint: 'مثال: 8 ألواح 620W + إنفرتر 6 كيلو + بطارية 5 ك.و.س' },
    { name: 'installDate', label: 'تاريخ التركيب', type: 'date', required: true },
    { name: 'warrantyYears', label: 'مدة الكفالة (سنوات)', type: 'number' },
    { name: 'nextMaintenanceAt', label: 'موعد الصيانة القادمة', type: 'date' },
    { name: 'notes', label: 'ملاحظات', type: 'textarea' },
  ],
  renderItem: (w: Warranty) => {
    const end = new Date(w.installDate);
    end.setFullYear(end.getFullYear() + (w.warrantyYears || 0));
    const valid = end > new Date();
    return (
      <div>
        <div className="font-bold flex items-center gap-2"><span dir="ltr">{w.serialNumber}</span> <span className={`text-[11px] px-2 py-0.5 rounded-full ${valid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{valid ? 'سارية' : 'منتهية'}</span></div>
        <div className="text-xs text-gray-500">{w.customerName} · {w.system} · حتى {fmtDate(end)}</div>
      </div>
    );
  },
};
