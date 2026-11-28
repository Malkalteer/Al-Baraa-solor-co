import type { OrderStatus, ServiceType, OrderSource, Role } from '../types';

export const GOVERNORATES = [
  'دمشق', 'ريف دمشق', 'حلب', 'حمص', 'حماة', 'اللاذقية', 'طرطوس', 'إدلب',
  'درعا', 'السويداء', 'القنيطرة', 'دير الزور', 'الحسكة', 'الرقة',
];

export const SERVICE_TYPES: { value: ServiceType; label: string; desc: string; icon: string }[] = [
  { value: 'home', label: 'منظومة منزلية', desc: 'إنارة وتشغيل أجهزة المنزل', icon: 'Home' },
  { value: 'commercial', label: 'تجاري / صناعي', desc: 'محلات، معامل، ورشات', icon: 'Factory' },
  { value: 'agricultural', label: 'زراعي / آبار', desc: 'غطاسات ومضخات ري', icon: 'Sprout' },
  { value: 'maintenance', label: 'صيانة', desc: 'صيانة أو تحديث منظومة', icon: 'Wrench' },
  { value: 'other', label: 'استشارة / أخرى', desc: 'أي استفسار آخر', icon: 'MessageCircle' },
];

export const SERVICE_LABELS: Record<ServiceType, string> = Object.fromEntries(
  SERVICE_TYPES.map((s) => [s.value, s.label])
) as Record<ServiceType, string>;

export const STATUSES: { value: OrderStatus; label: string; color: string; dot: string }[] = [
  { value: 'new', label: 'جديد', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300', dot: 'bg-blue-500' },
  { value: 'contacted', label: 'تم التواصل', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300', dot: 'bg-cyan-500' },
  { value: 'site_visit', label: 'كشف ميداني', color: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300', dot: 'bg-violet-500' },
  { value: 'quoted', label: 'عرض سعر', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300', dot: 'bg-amber-500' },
  { value: 'installing', label: 'قيد التركيب', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300', dot: 'bg-orange-500' },
  { value: 'completed', label: 'مكتمل', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300', dot: 'bg-emerald-500' },
  { value: 'cancelled', label: 'ملغي', color: 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300', dot: 'bg-gray-400' },
];

export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.value, s])) as Record<OrderStatus, (typeof STATUSES)[number]>;

/** Customer-facing wording for the tracking page */
export const STATUS_PUBLIC: Record<OrderStatus, string> = {
  new: 'تم استلام طلبك',
  contacted: 'تواصل معك فريقنا',
  site_visit: 'موعد الكشف الميداني',
  quoted: 'تم إرسال عرض السعر',
  installing: 'جاري التركيب',
  completed: 'تم التسليم بنجاح',
  cancelled: 'تم إلغاء الطلب',
};

export const SOURCE_LABELS: Record<OrderSource, string> = {
  form: 'نموذج الطلب',
  calculator: 'الحاسبة',
  package: 'باقة',
  product: 'منتج',
  chat: 'المستشار الذكي',
  maintenance: 'طلب صيانة',
  manual: 'إدخال يدوي',
};

export const ROLE_LABELS: Record<Role, string> = { admin: 'مدير', sales: 'مبيعات', technician: 'فني' };

export const PRODUCT_CATEGORIES = [
  { value: 'panel', label: 'ألواح' },
  { value: 'inverter', label: 'إنفرترات' },
  { value: 'battery', label: 'بطاريات' },
  { value: 'pump', label: 'غطاسات ومضخات' },
  { value: 'accessory', label: 'إكسسوارات' },
] as const;

export const PROJECT_CATEGORIES = [
  { value: 'home', label: 'منزلي' },
  { value: 'commercial', label: 'تجاري / صناعي' },
  { value: 'agricultural', label: 'زراعي' },
  { value: 'other', label: 'أخرى' },
];
