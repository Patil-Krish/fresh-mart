const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, default: 1 },
  unit: { type: String, default: "" },
  image: { type: String, default: "" }
});

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true
    },
    userId: {
      type: String,
      default: "guest"
    },
    userEmail: {
      type: String,
      default: ""
    },
    customerName: {
      type: String,
      default: "Valued Customer"
    },
    customerPhone: {
      type: String,
      default: ""
    },
    deliveryAddress: {
      type: String,
      default: ""
    },
    paymentMethod: {
      type: String,
      enum: ["COD", "UPI", "CARD", "NETBANKING"],
      default: "COD"
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ["Confirmed", "Packing", "Out for Delivery", "Arrived", "Delivered", "Cancelled"],
      default: "Confirmed"
    },
    statusTimestamps: {
      confirmedAt: { type: Date, default: Date.now },
      packedAt: { type: Date },
      outForDeliveryAt: { type: Date },
      arrivedAt: { type: Date },
      deliveredAt: { type: Date },
      cancelledAt: { type: Date }
    },
    estimatedDeliveryMinutes: {
      type: Number,
      default: 30
    },
    deliveryCoordinates: {
      lat: { type: Number, default: 19.1176 },
      lng: { type: Number, default: 72.9060 }
    },
    dest_lat: {
      type: Number,
      default: 19.1176
    },
    dest_lng: {
      type: Number,
      default: 72.9060
    },
    riderCoordinates: {
      lat: { type: Number, default: 19.1290 },
      lng: { type: Number, default: 72.8940 }
    },
    riderTelemetry: {
      lat: { type: Number },
      lng: { type: Number },
      speed: { type: Number, default: 0 },
      heading: { type: Number, default: 0 },
      accuracy: { type: Number, default: 0 },
      timestamp: { type: Date }
    },
    riderId: {
      type: String,
      default: ""
    },
    riderEmail: {
      type: String,
      default: ""
    },
    riderName: {
      type: String,
      default: "Rahul Verma"
    },
    riderPhone: {
      type: String,
      default: "+91 98251 44320"
    },
    clientOrderKey: {
      type: String,
      default: undefined
    }
  },
  {
    timestamps: true
  }
);

// High-speed indexes for instantaneous lookup under rush traffic
orderSchema.index({ userEmail: 1, createdAt: -1 });
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index(
  { userId: 1, clientOrderKey: 1 },
  { unique: true, partialFilterExpression: { clientOrderKey: { $type: "string" } } }
);
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

module.exports = mongoose.models.Order || mongoose.model("Order", orderSchema);
