export type ServiceType = 'home' | 'commercial' | 'agricultural' | 'maintenance' | 'other';
export type OrderStatus = 'new' | 'contacted' | 'site_visit' | 'quoted' | 'installing' | 'completed' | 'cancelled';
export type OrderSource = 'form' | 'calculator' | 'package' | 'product' | 'chat' | 'maintenance' | 'manual';
export type Role = 'admin' | 'sales' | 'technician';

interface Base {
  _id: string;
  order?: number;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Service extends Base { title: string; description: string; icon: string }
export interface Project extends Base {
  title: string; location: string; governorate: string; category: string; capacity: string;
  description: string; imageUrl: string; gallery: string[]; featured: boolean;
}
export interface Product extends Base {
  name: string; brand: string; category: 'panel' | 'inverter' | 'battery' | 'pump' | 'accessory';
  description: string; specs: string[]; priceUsd: number; showPrice: boolean; warrantyYears: number;
  imageUrl: string; inStock: boolean;
}
export interface Package extends Base {
  name: string; capacityKw: number; description: string; suitableFor: string; features: string[];
  panels: number; inverterKw: number; batteryKwh: number; priceUsd: number; showPrice: boolean;
  popular: boolean; imageUrl: string;
}
export interface Faq extends Base { question: string; answer: string }
export interface Testimonial extends Base { name: string; location: string; text: string; rating: number; imageUrl: string }
export interface Warranty extends Base {
  serialNumber: string; customerName: string; phone: string; system: string; installDate: string;
  warrantyYears: number; orderNumber: string; nextMaintenanceAt?: string; notes: string;
}

export interface Pricing {
  usdToSyp: number; gridTariffSyp: number; panelWatt: number; panelPriceUsd: number;
  inverterPricePerKwUsd: number; batteryPricePerKwhUsd: number; installationPercent: number;
  sunHours: number; systemEfficiency: number; batteryDoD: number; showEstimatedPrice: boolean;
}

export interface WhatsappTemplate { key: string; title: string; body: string }

export interface Settings {
  company: { name: string; shortName: string; tagline: string; about: string; logoUrl: string };
  contact: {
    whatsapp: string; whatsappGreeting: string; phone: string; phone2: string; email: string;
    address: string; city: string; workingHours: string; mapEmbedUrl: string;
  };
  social: { facebook: string; instagram: string; telegram: string; youtube: string; tiktok: string };
  hero: { badge: string; title: string; highlight: string; titleEnd: string; subtitle: string; imageUrl: string; bullets: string[] };
  stats: { projects: number; years: number; customers: number; warrantyYears: number };
  features: { title: string; description: string; icon: string }[];
  pricing: Pricing;
  whatsappTemplates?: WhatsappTemplate[];
  ai: { enabled: boolean; extraInstructions?: string };
  seo: { title: string; description: string; keywords: string };
  sections: {
    showPackages: boolean; showProducts: boolean; showTestimonials: boolean; showFaq: boolean;
    showAiChat: boolean; announcement: string;
  };
}

export interface SiteData {
  settings: Settings;
  services: Service[];
  projects: Project[];
  products: Product[];
  packages: Package[];
  faqs: Faq[];
  testimonials: Testimonial[];
}

export interface Appliance { name: string; watts: number; qty: number; hoursDay: number; hoursNight: number }

export interface SystemEstimate {
  dailyKwh: number; nightKwh: number; peakW: number; panels: number; panelWatt: number;
  pvKw: number; inverterKw: number; batteryKwh: number; estimatedCostUsd: number;
  costMinUsd: number; costMaxUsd: number; monthlySavingsSyp: number; paybackMonths: number;
}

export interface User { _id: string; name: string; email: string; phone?: string; role: Role; active: boolean; lastLoginAt?: string }

export interface Order {
  _id: string;
  number: string;
  customer: { name: string; phone: string; governorate: string; city: string; address: string };
  serviceType: ServiceType;
  source: OrderSource;
  message: string;
  details: {
    monthlyKwh?: number;
    appliances?: Appliance[];
    system?: Partial<Pick<SystemEstimate, 'dailyKwh' | 'panels' | 'panelWatt' | 'inverterKw' | 'batteryKwh' | 'estimatedCostUsd'>>;
    packageId?: string; packageName?: string; productId?: string; productName?: string; serialNumber?: string;
  };
  images: string[];
  status: OrderStatus;
  statusHistory: { _id?: string; status: OrderStatus; note?: string; at: string; by?: { _id: string; name: string } }[];
  notes: { _id: string; text: string; at: string; by?: { _id: string; name: string } }[];
  assignedTo?: { _id: string; name: string; phone?: string } | null;
  quoteAmountUsd?: number;
  scheduledAt?: string;
  createdAt: string;
  updatedAt: string;
}
