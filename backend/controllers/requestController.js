const mongoose = require('mongoose');
const Request = require('../models/Request');
const Supply = require('../models/Supply');
const User = require('../models/User');
const AppError = require('../utils/AppError');

// POST /api/requests
const createRequest = async (req, res, next) => {
  try {
    const { supplyId, quantity, priority, reason } = req.body;

    if (!supplyId || quantity === undefined || quantity === '' || !reason || !reason.trim()) {
      return next(new AppError('Supply item, quantity, and reason are required.', 400));
    }

    if (!mongoose.Types.ObjectId.isValid(supplyId)) {
      return next(new AppError('Invalid supply item ID.', 400));
    }

    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      return next(new AppError('Quantity must be a whole number of at least 1.', 400));
    }

    const normalizedPriority = priority || 'Medium';
    if (!Request.PRIORITIES.includes(normalizedPriority)) {
      return next(new AppError('Priority must be Low, Medium, or High.', 400));
    }

    const supply = await Supply.findById(supplyId);
    if (!supply) {
      return next(new AppError('Selected supply item was not found.', 404));
    }

    if (supply.availableQuantity < parsedQuantity) {
      return next(
        new AppError(
          `Insufficient stock for "${supply.name}". Requested: ${parsedQuantity}, Available: ${supply.availableQuantity} ${supply.unit || 'units'}.`,
          400
        )
      );
    }

    const newRequest = await Request.create({
      employeeId: req.user._id,
      supplyId: supply._id,
      quantity: parsedQuantity,
      priority: normalizedPriority,
      reason: reason.trim(),
      status: 'Pending',
    });

    const populated = await Request.findById(newRequest._id)
      .populate('employeeId', 'name email department role')
      .populate('supplyId', 'name category image availableQuantity unit');

    res.status(201).json({
      success: true,
      message: 'Supply request submitted successfully.',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/requests/my
const getMyRequests = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const baseFilter = { employeeId: req.user._id };
    const filter = { ...baseFilter };

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const term = search.trim();
      const regex = new RegExp(term, 'i');
      const matchingSupplies = await Supply.find({
        $or: [{ name: regex }, { category: regex }],
      }).select('_id');
      const supplyIds = matchingSupplies.map((s) => s._id);

      const orConditions = [{ reason: regex }, { adminRemarks: regex }, { supplyId: { $in: supplyIds } }];
      if (mongoose.Types.ObjectId.isValid(term)) {
        orConditions.push({ _id: term });
      }
      filter.$or = orConditions;
    }

    const [requests, allMyRequests] = await Promise.all([
      Request.find(filter)
        .populate('supplyId', 'name category image availableQuantity unit')
        .sort({ createdAt: -1 }),
      Request.find(baseFilter).select('status'),
    ]);

    const stats = {
      total: allMyRequests.length,
      pending: allMyRequests.filter((r) => r.status === 'Pending').length,
      approved: allMyRequests.filter((r) => r.status === 'Approved').length,
      rejected: allMyRequests.filter((r) => r.status === 'Rejected').length,
      fulfilled: allMyRequests.filter((r) => r.status === 'Fulfilled').length,
    };

    res.status(200).json({
      success: true,
      count: requests.length,
      stats,
      data: requests,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/requests/:id
const getRequestById = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('employeeId', 'name email department role')
      .populate('supplyId', 'name description category image availableQuantity unit');

    if (!request) {
      return next(new AppError('Supply request not found.', 404));
    }

    if (
      req.user.role !== 'admin' &&
      request.employeeId._id.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('Access denied. You can only view your own requests.', 403));
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/requests (Admin only)
const getAllRequests = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const term = search.trim();
      const regex = new RegExp(term, 'i');

      const [matchingUsers, matchingSupplies] = await Promise.all([
        User.find({ $or: [{ name: regex }, { email: regex }, { department: regex }] }).select('_id'),
        Supply.find({ $or: [{ name: regex }, { category: regex }] }).select('_id'),
      ]);

      const orConditions = [
        { reason: regex },
        { adminRemarks: regex },
        { employeeId: { $in: matchingUsers.map((u) => u._id) } },
        { supplyId: { $in: matchingSupplies.map((s) => s._id) } },
      ];

      if (mongoose.Types.ObjectId.isValid(term)) {
        orConditions.push({ _id: term });
      }

      filter.$or = orConditions;
    }

    const requests = await Request.find(filter)
      .populate('employeeId', 'name email department role')
      .populate('supplyId', 'name category image availableQuantity unit')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/requests/:id/status (Admin only)
const updateRequestStatus = async (req, res, next) => {
  try {
    const { status, adminRemarks } = req.body;

    if (!status || !Request.STATUSES.includes(status)) {
      return next(
        new AppError(`Invalid status. Must be one of: ${Request.STATUSES.join(', ')}.`, 400)
      );
    }

    const request = await Request.findById(req.params.id);
    if (!request) {
      return next(new AppError('Supply request not found.', 404));
    }

    if (request.employeeId.toString() === req.user._id.toString()) {
      return next(new AppError('You cannot approve, reject, or update your own request.', 403));
    }

    const currentStatus = request.status;

    if (currentStatus === 'Fulfilled' || currentStatus === 'Rejected') {
      return next(
        new AppError(`Cannot modify a request that is already ${currentStatus}.`, 400)
      );
    }

    if (status === 'Pending' && currentStatus !== 'Pending') {
      return next(new AppError('Cannot revert a processed request back to Pending.', 400));
    }

    // Stock adjustment transitions:
    // Pending -> Approved or Fulfilled: atomically deduct stock
    if (currentStatus === 'Pending' && (status === 'Approved' || status === 'Fulfilled')) {
      const updatedSupply = await Supply.findOneAndUpdate(
        { _id: request.supplyId, availableQuantity: { $gte: request.quantity } },
        { $inc: { availableQuantity: -request.quantity } },
        { new: true }
      );

      if (!updatedSupply) {
        const existingSupply = await Supply.findById(request.supplyId);
        if (!existingSupply) {
          return next(new AppError('Associated supply item no longer exists.', 404));
        }
        return next(
          new AppError(
            `Insufficient stock to ${status.toLowerCase()} this request. Available: ${existingSupply.availableQuantity}, Requested: ${request.quantity}.`,
            400
          )
        );
      }
    }

    // Approved -> Rejected: restore previously reserved stock
    if (currentStatus === 'Approved' && status === 'Rejected') {
      await Supply.findByIdAndUpdate(request.supplyId, {
        $inc: { availableQuantity: request.quantity },
      });
    }

    request.status = status;
    if (adminRemarks !== undefined) {
      request.adminRemarks = adminRemarks.trim();
    }

    await request.save();

    const populated = await Request.findById(request._id)
      .populate('employeeId', 'name email department role')
      .populate('supplyId', 'name category image availableQuantity unit');

    res.status(200).json({
      success: true,
      message: `Request marked as ${status}.`,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getRequestById,
  getAllRequests,
  updateRequestStatus,
};
