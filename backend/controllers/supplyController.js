const Supply = require('../models/Supply');
const Request = require('../models/Request');
const AppError = require('../utils/AppError');

// GET /api/supplies
const getSupplies = async (req, res, next) => {
  try {
    const { category, search, lowStock } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    if (lowStock === 'true') {
      filter.$expr = { $lte: ['$availableQuantity', '$lowStockThreshold'] };
    }

    const supplies = await Supply.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: supplies.length,
      data: supplies,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/supplies/:id
const getSupplyById = async (req, res, next) => {
  try {
    const supply = await Supply.findById(req.params.id);
    if (!supply) {
      return next(new AppError('Supply item not found.', 404));
    }

    res.status(200).json({
      success: true,
      data: supply,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/supplies (Admin)
const createSupply = async (req, res, next) => {
  try {
    const { name, description, category, image, availableQuantity, lowStockThreshold, unit } = req.body;

    if (!name || !description || !category || availableQuantity === undefined || availableQuantity === '') {
      return next(new AppError('Name, description, category, and available quantity are required.', 400));
    }

    const parsedQty = Number(availableQuantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 0) {
      return next(new AppError('Available quantity must be a whole number of 0 or greater.', 400));
    }

    const parsedThreshold =
      lowStockThreshold !== undefined && lowStockThreshold !== '' ? Number(lowStockThreshold) : 10;
    if (!Number.isInteger(parsedThreshold) || parsedThreshold < 0) {
      return next(new AppError('Low stock threshold must be a whole number of 0 or greater.', 400));
    }

    const supply = await Supply.create({
      name: name.trim(),
      description: description.trim(),
      category,
      image: image ? image.trim() : '',
      availableQuantity: parsedQty,
      lowStockThreshold: parsedThreshold,
      unit: unit ? unit.trim() : 'units',
    });

    res.status(201).json({
      success: true,
      message: 'Supply item created successfully.',
      data: supply,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/supplies/:id (Admin)
const updateSupply = async (req, res, next) => {
  try {
    const supply = await Supply.findById(req.params.id);
    if (!supply) {
      return next(new AppError('Supply item not found.', 404));
    }

    const { name, description, category, image, availableQuantity, lowStockThreshold, unit } = req.body;

    if (name !== undefined) supply.name = name.trim();
    if (description !== undefined) supply.description = description.trim();
    if (category !== undefined) supply.category = category;
    if (image !== undefined) supply.image = image.trim();
    if (unit !== undefined) supply.unit = unit.trim() || 'units';

    if (availableQuantity !== undefined) {
      const parsedQty = Number(availableQuantity);
      if (!Number.isInteger(parsedQty) || parsedQty < 0) {
        return next(new AppError('Available quantity must be a whole number of 0 or greater.', 400));
      }
      supply.availableQuantity = parsedQty;
    }

    if (lowStockThreshold !== undefined) {
      const parsedThreshold = Number(lowStockThreshold);
      if (!Number.isInteger(parsedThreshold) || parsedThreshold < 0) {
        return next(new AppError('Low stock threshold must be a whole number of 0 or greater.', 400));
      }
      supply.lowStockThreshold = parsedThreshold;
    }

    await supply.save();

    res.status(200).json({
      success: true,
      message: 'Supply item updated successfully.',
      data: supply,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/supplies/:id (Admin)
const deleteSupply = async (req, res, next) => {
  try {
    const supply = await Supply.findById(req.params.id);
    if (!supply) {
      return next(new AppError('Supply item not found.', 404));
    }

    const activeRequests = await Request.countDocuments({
      supplyId: supply._id,
      status: { $in: ['Pending', 'Approved'] },
    });

    if (activeRequests > 0) {
      return next(
        new AppError(
          `Cannot delete "${supply.name}" while it has ${activeRequests} active Pending or Approved request(s).`,
          400
        )
      );
    }

    await supply.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Supply item deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSupplies,
  getSupplyById,
  createSupply,
  updateSupply,
  deleteSupply,
};
