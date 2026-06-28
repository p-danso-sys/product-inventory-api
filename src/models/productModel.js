// src/models/productModel.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be greater than or equal to 0']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity must be greater than or equal to 0'],
    default: 0
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    enum: {
      values: ['Electronics', 'Clothing', 'Books', 'Food', 'Furniture', 'Other'],
      message: 'Category must be one of: Electronics, Clothing, Books, Food, Furniture, Other'
    },
    default: 'Other'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual property: total value
productSchema.virtual('totalValue').get(function() {
  return this.price * this.quantity;
});

// Index for better query performance
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ quantity: 1 });

// Pre-save middleware to update updatedAt
productSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to get low stock products
productSchema.statics.findLowStock = function(threshold = 10) {
  return this.find({ quantity: { $lte: threshold }, isActive: true });
};

// Instance method to check if product is in stock
productSchema.methods.isInStock = function() {
  return this.quantity > 0;
};

// Instance method to reduce quantity
productSchema.methods.reduceQuantity = async function(amount) {
  if (this.quantity < amount) {
    throw new Error('Insufficient stock');
  }
  this.quantity -= amount;
  return await this.save();
};

const Product = mongoose.model('Product', productSchema);

module.exports = Product;