const express = require('express');
const {
  createRequest,
  getMyRequests,
  getRequestById,
  getAllRequests,
  updateRequestStatus,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createRequest);
router.get('/my', getMyRequests);
router.get('/', authorize('admin'), getAllRequests);
router.get('/:id', getRequestById);
router.patch('/:id/status', authorize('admin'), updateRequestStatus);

module.exports = router;
