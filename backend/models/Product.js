const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    category: {
      type: String,
      required: true,
      enum: ["vegetable", "fruit", "dairy", "drinks", "snack", "dessert"],
      index: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    oldPrice: {
      type: Number,
      default: null
    },
    unit: {
      type: String,
      required: true,
      default: "/ kg"
    },
    image: {
      type: String,
      required: true
    },
    rating: {
      type: String,
      default: "4.7"
    },
    offer: {
      type: String,
      default: ""
    },
    stock: {
      type: Number,
      default: 50,
      min: 0
    },
    inStock: {
      type: Boolean,
      default: true
    },
    description: {
      type: String,
      default: "Farm fresh high quality product delivered right to your doorstep."
    },
    origin: {
      type: String,
      default: "Local Organic Farms"
    }
  },
  {
    timestamps: true
  }
);

productSchema.index({ name: "text", category: "text", description: "text" });
// Compound performance indexes for catalog filtering & sorting
productSchema.index({ category: 1, price: 1 });
productSchema.index({ category: 1, inStock: 1 });
productSchema.index({ inStock: 1, rating: -1 });

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);
