const express = require('express');
const {
  getSupplies,
  getSupplyById,
  createSupply,
  updateSupply,
  deleteSupply,
} = require('../controllers/supplyController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getSupplies);
router.get('/:id', getSupplyById);
router.post('/', protect, authorize('admin'), createSupply);
router.put('/:id', protect, authorize('admin'), updateSupply);
router.delete('/:id', protect, authorize('admin'), deleteSupply);

module.exports = router;
