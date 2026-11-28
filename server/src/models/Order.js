import mongoose from 'mongoose';

export const ORDER_STATUSES = ['new', 'contacted', 'site_visit', 'quoted', 'installing', 'completed', 'cancelled'];
export const SERVICE_TYPES = ['home', 'commercial', 'agricultural', 'maintenance', 'other'];
export const ORDER_SOURCES = ['form', 'calculator', 'package', 'product', 'chat', 'maintenance', 'manual'];

const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } });
const ORDER_NUMBER_START = 1000;
export const Counter = mongoose.model('Counter', counterSchema);

export async function nextOrderNumber() {
  const c = await Counter.findOneAndUpdate(
    { _id: 'order' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `BR-${ORDER_NUMBER_START + c.seq}`;
}

const applianceSchema = new mongoose.Schema(
  { name: String, watts: Number, qty: Number, hoursDay: Number, hoursNight: Number },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    number: { type: String, unique: true, index: true },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, index: true },
      governorate: { type: String, default: '' },
      city: { type: String, default: '' },
      address: { type: String, default: '' },
    },
    serviceType: { type: String, enum: SERVICE_TYPES, default: 'home', index: true },
    source: { type: String, enum: ORDER_SOURCES, default: 'form' },
    message: { type: String, default: '' },
    details: {
      monthlyKwh: Number,
      appliances: [applianceSchema],
      system: {
        dailyKwh: Number,
        panels: Number,
        panelWatt: Number,
        inverterKw: Number,
        batteryKwh: Number,
        estimatedCostUsd: Number,
      },
      packageId: String,
      packageName: String,
      productId: String,
      productName: String,
      serialNumber: String,
    },
    images: [String],
    status: { type: String, enum: ORDER_STATUSES, default: 'new', index: true },
    statusHistory: [
      {
        status: String,
        note: String,
        at: { type: Date, default: Date.now },
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    notes: [
      {
        text: String,
        at: { type: Date, default: Date.now },
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    quoteAmountUsd: Number,
    scheduledAt: Date,
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
