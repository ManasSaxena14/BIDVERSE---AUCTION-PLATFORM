const asyncHandler = require('express-async-handler');
const Commission = require('../models/Commission');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Retrieve capital settlement history with governance filtering
 * @route   GET /api/commissions
 * @access  Private (Seller/Superadmin)
 */
const getCommissions = asyncHandler(async (req, res, next) => {
  const { status, seller } = req.query;
  const query = {};

  if (status) query.status = status;
  if (seller) query.seller = seller;

  /**
   * Access Pattern: Entities are restricted to their own settlement records
   */
  if (req.user.role !== 'superadmin') {
    query.seller = req.user._id;
  }

  const commissions = await Commission.find(query)
    .populate('auctionItem', 'title')
    .populate('seller', 'name email')
    .populate('winner', 'name email')
    .sort({ createdAt: -1 });

  const totalCommission = commissions.reduce((sum, c) => sum + c.commissionAmount, 0);
  const totalPayout = commissions.reduce((sum, c) => sum + c.sellerPayout, 0);

  res.status(200).json({
    success: true,
    message: 'Settlement history successfully synchronized.',
    count: commissions.length,
    summary: {
      totalCommission,
      totalPayout,
      totalRevenue: totalCommission + totalPayout
    },
    commissions
  });
});

/**
 * @desc    Execute settlement status modification
 * @route   PUT /api/commissions/:id/status
 * @access  Private (Superadmin)
 */
const updateCommissionStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;

  const commission = await Commission.findById(req.params.id);

  if (!commission) {
    return next(new ErrorResponse('Registry Failure: Targeted settlement identifier not found.', 404));
  }

  commission.status = status;
  if (status === 'paid') {
    commission.paidAt = new Date();
  }

  await commission.save();

  const updatedCommission = await Commission.findById(commission._id)
    .populate('auctionItem', 'title')
    .populate('seller', 'name email')
    .populate('winner', 'name email');

  res.status(200).json({
    success: true,
    message: 'Settlement status successfully modified and re-syndicated.',
    commission: updatedCommission
  });
});

module.exports = {
  getCommissions,
  updateCommissionStatus
};

