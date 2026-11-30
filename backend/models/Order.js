import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  customer: { type: mongoose.Schema.Types.Mixed, required: true },
  items: { type: mongoose.Schema.Types.Mixed, required: true },
  subtotal: Number,
  deliveryFee: Number,
  total: Number,
  discount: { type: Number, default: 0 },
  vat: { type: Number, default: 0 },
  pointsDiscount: { type: Number, default: 0 },
  promoCode: String,
  paymentChannel: String,
  checkoutMode: String,
  returnRequested: { type: Boolean, default: false },
  totalWeight: { type: Number, default: 0 },
  paymentMethod: { type: String, default: 'paystack' },
  status: { type: String, default: 'pending' },
  seen: { type: Boolean, default: false },
  paid: { type: Boolean, default: false },
  trackingNumber: { type: String, default: '' },
  shippingMethod: { type: String, default: 'delivery' },
  shippingPayment: { type: String, default: 'online' },
  shippingDue: { type: Number, default: 0 },
  returnRequest: { type: mongoose.Schema.Types.Mixed, default: null },
  refund: { type: mongoose.Schema.Types.Mixed, default: null },
  stockRestored: { type: Boolean, default: false },
  paystackReference: String,
  history: { type: mongoose.Schema.Types.Mixed, default: [] },
  createdAt: { type: String, default: () => new Date().toISOString() },
})

export default mongoose.models.Order || mongoose.model('Order', orderSchema)
