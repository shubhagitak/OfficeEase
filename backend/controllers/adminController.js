const User = require('../models/User');
const Request = require('../models/Request');
const Supply = require('../models/Supply');

// GET /api/admin/dashboard
const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      fulfilledRequests,
      totalEmployees,
      totalSupplies,
      lowStockSupplies,
      recentActivity,
    ] = await Promise.all([
      Request.countDocuments(),
      Request.countDocuments({ status: 'Pending' }),
      Request.countDocuments({ status: 'Approved' }),
      Request.countDocuments({ status: 'Rejected' }),
      Request.countDocuments({ status: 'Fulfilled' }),
      User.countDocuments({ role: 'employee' }),
      Supply.countDocuments(),
      Supply.find({ $expr: { $lte: ['$availableQuantity', '$lowStockThreshold'] } }).sort({
        availableQuantity: 1,
      }),
      Request.find()
        .populate('employeeId', 'name email department')
        .populate('supplyId', 'name category unit')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalRequests,
          pendingRequests,
          approvedRequests,
          rejectedRequests,
          fulfilledRequests,
          totalEmployees,
          totalSupplies,
          lowStockCount: lowStockSupplies.length,
        },
        lowStockSupplies,
        recentActivity,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    const requestCounts = await Request.aggregate([
      {
        $group: {
          _id: '$employeeId',
          totalRequests: { $sum: 1 },
          pendingRequests: {
            $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
          },
        },
      },
    ]);

    const countMap = new Map(
      requestCounts.map((item) => [
        item._id.toString(),
        { totalRequests: item.totalRequests, pendingRequests: item.pendingRequests },
      ])
    );

    const enrichedUsers = users.map((u) => {
      const counts = countMap.get(u._id.toString()) || { totalRequests: 0, pendingRequests: 0 };
      return {
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department,
        createdAt: u.createdAt,
        totalRequests: counts.totalRequests,
        pendingRequests: counts.pendingRequests,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedUsers.length,
      data: enrichedUsers,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAdminDashboard,
  getAllUsers,
};
