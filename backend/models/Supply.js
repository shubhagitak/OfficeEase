const mongoose = require('mongoose');

const SUPPLY_CATEGORIES = [
  'Writing Instruments',
  'Paper & Notebooks',
  'Desk Accessories',
  'Filing & Storage',
  'Printer Supplies',
  'Stationery & Other',
];

const supplySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Supply name is required'],
      trim: true,
      unique: true,
      minlength: [2, 'Supply name must be at least 2 characters'],
      maxlength: [100, 'Supply name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: {
        values: SUPPLY_CATEGORIES,
        message: `Category must be one of: ${SUPPLY_CATEGORIES.join(', ')}`,
      },
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Available quantity cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Available quantity must be a whole number',
      },
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: [0, 'Low stock threshold cannot be negative'],
    },
    unit: {
      type: String,
      trim: true,
      default: 'units',
      maxlength: [30, 'Unit cannot exceed 30 characters'],
    },
  },
  {
    timestamps: true,
  }
);

supplySchema.statics.CATEGORIES = SUPPLY_CATEGORIES;

module.exports = mongoose.model('Supply', supplySchema);
