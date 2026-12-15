const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const AuctionItem = require('../models/AuctionItem');
const Bid = require('../models/Bid');
const ErrorResponse = require('../utils/errorResponse');
const escapeRegex = require('../utils/escapeRegex');

/**
 * @desc    Initiate new asset allocation (Create Item)
 * @route   POST /api/items
 * @access  Private (Auctioneer, Superadmin)
 */
const createItem = asyncHandler(async (req, res, next) => {
  const { title, description, startingPrice, category, image, endDate } = req.body;

  const item = await AuctionItem.create({
    title,
    description,
    startingPrice,
    category,
    image,
    endDate,
    createdBy: req.user._id
  });

  const populatedItem = await AuctionItem.findById(item._id).populate('createdBy', 'name');

  res.status(201).json({
    success: true,
    message: 'Asset successfully allocated and registered in the global terminal.',
    item: populatedItem
  });
});

/**
 * @desc    Retrieve assets with global registry filtering and pagination
 * @route   GET /api/items
 * @access  Public
 */
const getItems = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, search, sort, category, status, minPrice, maxPrice, createdBy } = req.query;

  const query = {};

  if (search) {
    const pattern = escapeRegex(String(search).slice(0, 100));
    query.$or = [
      { title: { $regex: pattern, $options: 'i' } },
      { description: { $regex: pattern, $options: 'i' } }
    ];
  }

  if (category) query.category = category;
  if (status) query.status = status;
  // Aggregation $match does not auto-cast ids like find() does, so a string id
  // would silently match nothing ("My Auctions" was always empty).
  if (createdBy) {
    if (!mongoose.Types.ObjectId.isValid(createdBy)) {
      return next(new ErrorResponse('Registry Failure: Invalid seller identifier.', 400));
    }
    query.createdBy = new mongoose.Types.ObjectId(createdBy);
  }

  if (minPrice || maxPrice) {
    query.currentBid = {};
    if (minPrice) query.currentBid.$gte = Number(minPrice);
    if (maxPrice) query.currentBid.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { currentBid: 1 };
  if (sort === 'price_desc') sortOption = { currentBid: -1 };
  if (sort === 'latest') sortOption = { createdAt: -1 };

  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 100); // Max 100 items per page
  const skip = (pageNum - 1) * limitNum;

  /**
   * Execution: Update expired items first, then fetch with bid counts
   * Using aggregation pipeline for better performance (avoids N+1 queries)
   */
  await AuctionItem.updateExpiredItems();
  
  const itemsWithBids = await AuctionItem.aggregate([
    // Match the query criteria
    { $match: query },
    
    // Lookup bids for each item
    {
      $lookup: {
        from: 'bids',
        localField: '_id',
        foreignField: 'item',
        as: 'bids'
      }
    },
    
    // Add totalBids field
    {
      $addFields: {
        totalBids: { $size: '$bids' }
      }
    },
    
    // Remove the bids array from output (we only need the count)
    {
      $project: {
        bids: 0
      }
    },
    
    // Sort
    { $sort: sortOption },
    
    // Skip and limit for pagination
    { $skip: skip },
    { $limit: limitNum },
    
    // Populate createdBy field
    {
      $lookup: {
        from: 'users',
        localField: 'createdBy',
        foreignField: '_id',
        as: 'createdBy'
      }
    },
    
    // Convert createdBy array to single object
    {
      $unwind: {
        path: '$createdBy',
        preserveNullAndEmptyArrays: true
      }
    },
    
    // This list is public: expose the seller's name only, never the email or
    // any other account field
    {
      $addFields: {
        createdBy: {
          $cond: [
            { $ifNull: ['$createdBy._id', false] },
            { _id: '$createdBy._id', name: '$createdBy.name' },
            '$$REMOVE'
          ]
        }
      }
    }
  ]);

  const total = await AuctionItem.countDocuments(query);

  res.status(200).json({
    success: true,
    count: itemsWithBids.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    items: itemsWithBids
  });
});

/**
 * @desc    Category directory: counts, live counts and total value per category
 * @route   GET /api/items/categories
 * @access  Public
 */
const getCategories = asyncHandler(async (req, res) => {
  await AuctionItem.updateExpiredItems();
  const categories = await AuctionItem.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
        totalValue: { $sum: '$currentBid' }
      }
    },
    { $project: { _id: 0, name: '$_id', count: 1, active: 1, totalValue: 1 } },
    { $sort: { count: -1, name: 1 } }
  ]);
  res.status(200).json({ success: true, categories });
});

/**
 * @desc    Retrieve specific asset intelligence by identifier
 * @route   GET /api/items/:id
 * @access  Public
 */
const getItemById = asyncHandler(async (req, res, next) => {
  const items = await AuctionItem.findWithUpdatedStatus({ _id: req.params.id });
  const item = items[0];

  if (!item) {
    return next(new ErrorResponse('Asset Intelligence Failure: Specified identifier not found.', 404));
  }

  await item.populate('createdBy', 'name');

  const bids = await Bid.find({ item: req.params.id })
    .populate('user', 'name')
    .sort({ amount: -1 });

  // Highest bid on a closed auction is the winner.
  const winner = item.status === 'closed' && bids[0]?.user
    ? { _id: bids[0].user._id, name: bids[0].user.name, amount: bids[0].amount }
    : null;

  res.status(200).json({
    success: true,
    item,
    bids,
    winner
  });
});

/**
 * @desc    Modify existing asset parameters
 * @route   PUT /api/items/:id
 * @access  Private (Owner, Superadmin)
 */
const updateItem = asyncHandler(async (req, res, next) => {
  const { title, description, startingPrice, category, image, endDate, status } = req.body;
  let item = req.resource;

  const wasActive = item.status === 'active';

  // A settled auction has a recorded winner and payout; reopening it would let a
  // different winner be crowned later while the old settlement stays on file.
  if (status === 'active' && item.status === 'closed') {
    const settled = await require('../models/Commission').exists({ auctionItem: item._id });
    if (settled) {
      return next(new ErrorResponse('Protocol Violation: A settled auction cannot be reopened.', 400));
    }
  }

  if (title) item.title = title;
  if (description) item.description = description;
  if (startingPrice !== undefined && startingPrice !== '') {
    item.startingPrice = startingPrice;
    // With no bids yet the displayed price must follow the starting price.
    const bidCount = await Bid.countDocuments({ item: item._id });
    if (bidCount === 0) item.currentBid = startingPrice;
  }
  if (category) item.category = category;
  if (image) item.image = image;
  if (endDate) item.endDate = endDate;
  if (status) item.status = status;

  await item.save();

  // Closing an auction by hand settles it exactly like natural expiry.
  if (wasActive && item.status === 'closed') {
    await AuctionItem.settleItems([item._id]);
  }

  const updatedItem = await AuctionItem.findById(item._id).populate('createdBy', 'name');

  res.status(200).json({
    success: true,
    message: 'Asset parameters successfully modified and re-syndicated.',
    item: updatedItem
  });
});

/**
 * @desc    Initiate asset liquidation protocol (Delete Item)
 * @route   DELETE /api/items/:id
 * @access  Private (Owner, Superadmin)
 */
const deleteItem = asyncHandler(async (req, res, next) => {
  const item = req.resource;

  /**
   * Cascade: Purge all associated capital proposals
   */
  await Bid.deleteMany({ item: item._id });
  await require('../models/Commission').deleteMany({ auctionItem: item._id, status: 'pending' });

  await AuctionItem.findByIdAndDelete(item._id);

  res.status(200).json({
    success: true,
    message: 'Asset and associated bid records have been purged from the global registry.'
  });
});

module.exports = {
  getCategories,
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem
};