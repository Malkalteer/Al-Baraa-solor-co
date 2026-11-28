import mongoose from 'mongoose';

const { Schema } = mongoose;

const templateSchema = new Schema(
  {
    key: { type: String, trim: true },
    title: { type: String, trim: true },
    body: { type: String, default: '' },
  },
  { _id: false }
);

const featureSchema = new Schema({ title: String, description: String, icon: String }, { _id: false });

const settingsSchema = new Schema(
  {
    _id: { type: String, default: 'main' },
    company: {
      name: { type: String, default: 'البراء للطاقة الشمسية' },
      shortName: { type: String, default: 'البراء' },
      tagline: { type: String, default: 'للطاقة الشمسية' },
      about: { type: String, default: '' },
      logoUrl: { type: String, default: '' },
    },
    contact: {
      // رقم الواتساب بالصيغة الدولية بدون + (مثال: 963944123456)
      whatsapp: { type: String, default: '' },
      whatsappGreeting: { type: String, default: 'مرحباً، أود الاستفسار عن منظومات الطاقة الشمسية' },
      phone: { type: String, default: '' },
      phone2: { type: String, default: '' },
      email: { type: String, default: '' },
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      workingHours: { type: String, default: '' },
      mapEmbedUrl: { type: String, default: '' },
    },
    social: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      telegram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      tiktok: { type: String, default: '' },
    },
    hero: {
      badge: String,
      title: String,
      highlight: String,
      titleEnd: String,
      subtitle: String,
      imageUrl: String,
      bullets: [String],
    },
    stats: {
      projects: { type: Number, default: 500 },
      years: { type: Number, default: 10 },
      customers: { type: Number, default: 1200 },
      warrantyYears: { type: Number, default: 25 },
    },
    features: [featureSchema],
    pricing: {
      usdToSyp: { type: Number, default: 11000 },
      gridTariffSyp: { type: Number, default: 750 },
      panelWatt: { type: Number, default: 620 },
      panelPriceUsd: { type: Number, default: 75 },
      inverterPricePerKwUsd: { type: Number, default: 130 },
      batteryPricePerKwhUsd: { type: Number, default: 160 },
      installationPercent: { type: Number, default: 12 },
      sunHours: { type: Number, default: 5.5 },
      systemEfficiency: { type: Number, default: 0.8 },
      batteryDoD: { type: Number, default: 0.9 },
      showEstimatedPrice: { type: Boolean, default: true },
    },
    whatsappTemplates: [templateSchema],
    ai: {
      enabled: { type: Boolean, default: true },
      extraInstructions: { type: String, default: '' },
    },
    seo: {
      title: String,
      description: String,
      keywords: String,
    },
    sections: {
      showPackages: { type: Boolean, default: true },
      showProducts: { type: Boolean, default: true },
      showTestimonials: { type: Boolean, default: true },
      showFaq: { type: Boolean, default: true },
      showAiChat: { type: Boolean, default: true },
      announcement: { type: String, default: '' },
    },
  },
  { timestamps: true, minimize: false }
);

settingsSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Settings = mongoose.model('Settings', settingsSchema);

export async function getSettings() {
  let s = await Settings.findById('main');
  if (!s) s = await Settings.create({ _id: 'main' });
  return s;
}
