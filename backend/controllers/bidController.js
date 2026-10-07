const asyncHandler = require('express-async-handler');
const Bid = require('../models/Bid');
const AuctionItem = require('../models/AuctionItem');
const ErrorResponse = require('../utils/errorResponse');

/**
 * Shared bid placement used by create and update (a user holds exactly one bid
 * per item, so "update" is simply "raise my bid").
 *
 * Race safety: the item's currentBid is raised with a single conditional
 * atomic update. If two bidders submit simultaneously, only one satisfies
 * `currentBid < amount`; the other gets a clear 409 instead of silently
 * overwriting the leader.
 */
const placeBid = async ({ userId, itemId, amount }) => {
  const now = new Date();

  const raised = await AuctionItem.findOneAndUpdate(
    {
      _id: itemId,
      status: 'active',
      endDate: { $gt: now },
      currentBid: { $lt: amount },
      startingPrice: { $lte: amount }
    },
    { $set: { currentBid: amount } },
    { new: true }
  );

  if (!raised) {
    const latest = await AuctionItem.findById(itemId);
    if (!latest) throw new ErrorResponse('Registry Failure: Targeted asset identifier not found.', 404);
    if (latest.status === 'closed' || latest.endDate <= now) {
      throw new ErrorResponse('Protocol Violation: Targeted liquidation window has closed.', 400);
    }
    throw new ErrorResponse(
      `Your bid must be higher than the current highest bid of $${latest.currentBid.toLocaleString()} (it may have just changed).`,
      409
    );
  }

  try {
    // findOneAndUpdate (not save) so the pre-save guard doesn't compare the
    // bid against the price we just raised.
    return await Bid.findOneAndUpdate(
      { user: userId, item: itemId },
      { $set: { amount, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    await AuctionItem.updateCurrentBid(itemId); // roll the price back to the true highest bid
    throw error;
  }
};

const populateBid = (id) =>
  Bid.findById(id).populate('user', 'name email').populate('item', 'title currentBid');

/**
 * @desc    Propose new capital allocation (Create Bid)
 * @route   POST /api/bids
 * @access  Private (Bidder, Superadmin)
 */
const createBid = asyncHandler(async (req, res, next) => {
  const { item, amount } = req.body;
  const numAmount = Number(amount);

  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    return next(new ErrorResponse('Protocol Violation: Invalid allocation amount.', 400));
  }

  const auctionItem = await AuctionItem.findById(item);
  if (!auctionItem) {
    return next(new ErrorResponse('Registry Failure: Targeted asset identifier not found.', 404));
  }

  if (auctionItem.createdBy.toString() === req.user._id.toString()) {
    return next(new ErrorResponse('Conflict of Interest: Sellers cannot bid on their own auctions.', 403));
  }

  const bid = await placeBid({ userId: req.user._id, itemId: item, amount: numAmount });
  const populatedBid = await populateBid(bid._id);

  res.status(201).json({
    success: true,
    message: 'Capital allocation proposal successfully registered with the global terminal.',
    bid: populatedBid,
    currentBid: numAmount
  });
});

/**
 * @desc    Retrieve capital proposal history with registry filtering
 * @route   GET /api/bids
 * @access  Private
 */
const getBids = asyncHandler(async (req, res, next) => {
  const { item, user, sort = 'createdAt', page = 1, limit = 10 } = req.query;

  const query = {};
  if (item) query.item = item;
  if (user) query.user = user;

  let sortOption = { createdAt: -1 };
  if (sort === 'amount_desc') sortOption = { amount: -1 };
  else if (sort === 'amount_asc') sortOption = { amount: 1 };
  else if (sort === 'recent') sortOption = { updatedAt: -1 };

  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 1000);
  const skip = (pageNum - 1) * limitNum;

  const bids = await Bid.find(query)
    .populate('user', 'name email')
    .populate('item', 'title currentBid status endDate')
    .sort(sortOption)
    .skip(skip)
    .limit(limitNum);

  const total = await Bid.countDocuments(query);

  res.status(200).json({
    success: true,
    count: bids.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    bids
  });
});

/**
 * @desc    Retrieve specific capital proposal intelligence
 * @route   GET /api/bids/:id
 * @access  Private
 */
const getBidById = asyncHandler(async (req, res, next) => {
  const bid = await Bid.findById(req.params.id)
    .populate('user', 'name email')
    .populate('item', 'title currentBid');

  if (!bid) {
    return next(new ErrorResponse('Registry Failure: Specified proposal identifier not found.', 404));
  }

  res.status(200).json({
    success: true,
    bid
  });
});

/**
 * @desc    Modify existing capital proposal parameters
 * @route   PUT /api/bids/:id
 * @access  Private (Owner, Superadmin)
 */
const updateBid = asyncHandler(async (req, res, next) => {
  const numAmount = Number(req.body.amount);

  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    return next(new ErrorResponse('Protocol Violation: Invalid allocation parameters.', 400));
  }

  const existing = req.resource;
  if (numAmount <= existing.amount) {
    return next(new ErrorResponse('Valuation Failure: An updated bid must be higher than your current bid.', 400));
  }

  const bid = await placeBid({ userId: existing.user, itemId: existing.item, amount: numAmount });
  const updatedBid = await populateBid(bid._id);

  res.status(200).json({
    success: true,
    message: 'Capital proposal parameters successfully modified and re-syndicated.',
    bid: updatedBid
  });
});

/**
 * @desc    Rescind capital proposal (Delete Bid)
 * @route   DELETE /api/bids/:id
 * @access  Private (Owner, Superadmin)
 */
const deleteBid = asyncHandler(async (req, res, next) => {
  const bid = req.resource;
  const auctionItem = await AuctionItem.findById(bid.item);

  // Once an auction has closed its result (and settlement) is final.
  const closed = auctionItem && (auctionItem.status === 'closed' || auctionItem.endDate <= new Date());
  if (closed && req.user.role !== 'superadmin') {
    return next(new ErrorResponse('Protocol Violation: Bids cannot be rescinded after the auction has closed.', 400));
  }

  await Bid.findByIdAndDelete(bid._id);
  await AuctionItem.updateCurrentBid(bid.item);

  res.status(200).json({
    success: true,
    message: 'Capital proposal successfully rescinded and purged from the registry.'
  });
});

/**
 * @desc    Public ranking of bidders by committed volume (with auction wins)
 * @route   GET /api/bids/leaderboard
 * @access  Public — exposes display names only, never emails
 */
const getLeaderboard = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 50, 1), 100);

  const [volume, wins] = await Promise.all([
    Bid.aggregate([
      {
        $group: {
          _id: '$user',
          totalBids: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          highestBid: { $max: '$amount' }
        }
      },
      { $sort: { totalAmount: -1 } },
      { $limit: limit },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $match: { 'user.status': { $ne: 'inactive' } } },
      {
        $project: {
          _id: 0,
          id: '$_id',
          name: '$user.name',
          totalBids: 1,
          totalAmount: 1,
          highestBid: 1
        }
      }
    ]),
    // A "win" = top bid on an auction that has closed.
    Bid.aggregate([
      { $sort: { amount: -1 } },
      { $group: { _id: '$item', user: { $first: '$user' } } },
      { $lookup: { from: 'auctionitems', localField: '_id', foreignField: '_id', as: 'item' } },
      { $unwind: '$item' },
      { $match: { 'item.status': 'closed' } },
      { $group: { _id: '$user', wins: { $sum: 1 } } }
    ])
  ]);

  const winsByUser = new Map(wins.map((w) => [String(w._id), w.wins]));
  const leaderboard = volume.map((row, index) => ({
    ...row,
    itemCount: row.totalBids, // one bid per user per item
    totalWins: winsByUser.get(String(row.id)) || 0,
    rank: index + 1
  }));

  res.status(200).json({ success: true, count: leaderboard.length, leaderboard });
});

module.exports = {
  getLeaderboard,
  createBid,
  getBids,
  getBidById,
  updateBid,
  deleteBid
};