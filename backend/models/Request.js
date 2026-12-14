const mongoose = require('mongoose');

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Pending', 'Approved', 'Rejected', 'Fulfilled'];

const requestSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employee reference is required'],
    },
    supplyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supply',
      required: [true, 'Supply item reference is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Requested quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      max: [1000, 'Quantity cannot exceed 1000 per request'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number',
      },
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: 'Priority must be Low, Medium, or High',
      },
      default: 'Medium',
      required: true,
    },
    reason: {
      type: String,
      required: [true, 'Reason or description is required'],
      trim: true,
      minlength: [3, 'Reason must be at least 3 characters'],
      maxlength: [500, 'Reason cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Status must be Pending, Approved, Rejected, or Fulfilled',
      },
      default: 'Pending',
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Admin remarks cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

requestSchema.index({ employeeId: 1, createdAt: -1 });
requestSchema.index({ status: 1, priority: 1, createdAt: -1 });

requestSchema.statics.PRIORITIES = PRIORITIES;
requestSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model('Request', requestSchema);
