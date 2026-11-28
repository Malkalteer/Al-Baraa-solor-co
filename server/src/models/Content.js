import mongoose from 'mongoose';

const { Schema } = mongoose;

const base = {
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
};

const opts = {
  timestamps: true,
  toJSON: {
    transform: (_doc, ret) => {
      delete ret.__v;
      return ret;
    },
  },
};

export const Service = mongoose.model(
  'Service',
  new Schema(
    {
      title: { type: String, required: true, trim: true },
      description: { type: String, default: '' },
      icon: { type: String, default: 'Sun' },
      ...base,
    },
    opts
  )
);

export const Project = mongoose.model(
  'Project',
  new Schema(
    {
      title: { type: String, required: true, trim: true },
      location: { type: String, default: '' },
      governorate: { type: String, default: '' },
      category: { type: String, enum: ['home', 'commercial', 'agricultural', 'other'], default: 'home' },
      capacity: { type: String, default: '' },
      description: { type: String, default: '' },
      imageUrl: { type: String, default: '' },
      gallery: [String],
      featured: { type: Boolean, default: true },
      completedAt: Date,
      ...base,
    },
    opts
  )
);

export const PRODUCT_CATEGORIES = ['panel', 'inverter', 'battery', 'pump', 'accessory'];

export const Product = mongoose.model(
  'Product',
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      brand: { type: String, default: '' },
      category: { type: String, enum: PRODUCT_CATEGORIES, default: 'panel' },
      description: { type: String, default: '' },
      specs: [String],
      priceUsd: { type: Number, default: 0 },
      showPrice: { type: Boolean, default: true },
      warrantyYears: { type: Number, default: 0 },
      imageUrl: { type: String, default: '' },
      inStock: { type: Boolean, default: true },
      ...base,
    },
    opts
  )
);

export const Package = mongoose.model(
  'Package',
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      capacityKw: { type: Number, default: 0 },
      description: { type: String, default: '' },
      suitableFor: { type: String, default: '' },
      features: [String],
      panels: { type: Number, default: 0 },
      inverterKw: { type: Number, default: 0 },
      batteryKwh: { type: Number, default: 0 },
      priceUsd: { type: Number, default: 0 },
      showPrice: { type: Boolean, default: true },
      popular: { type: Boolean, default: false },
      imageUrl: { type: String, default: '' },
      ...base,
    },
    opts
  )
);

export const Faq = mongoose.model(
  'Faq',
  new Schema(
    {
      question: { type: String, required: true, trim: true },
      answer: { type: String, default: '' },
      ...base,
    },
    opts
  )
);

export const Testimonial = mongoose.model(
  'Testimonial',
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      location: { type: String, default: '' },
      text: { type: String, default: '' },
      rating: { type: Number, min: 1, max: 5, default: 5 },
      imageUrl: { type: String, default: '' },
      ...base,
    },
    opts
  )
);

export const Warranty = mongoose.model(
  'Warranty',
  new Schema(
    {
      serialNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
      customerName: { type: String, required: true, trim: true },
      phone: { type: String, default: '' },
      system: { type: String, default: '' },
      installDate: { type: Date, required: true },
      warrantyYears: { type: Number, default: 5 },
      orderNumber: { type: String, default: '' },
      nextMaintenanceAt: Date,
      notes: { type: String, default: '' },
    },
    opts
  )
);
