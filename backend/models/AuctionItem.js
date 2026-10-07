const mongoose = require('mongoose');

/**
 * Asset Allocation Profile (AuctionItem Schema)
 * Defines the parameters for resource liquidation and valuation tracking.
 */
const auctionItemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Asset title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Asset description is required']
  },
  startingPrice: {
    type: Number,
    required: [true, 'Initial valuation is required'],
    min: 0
  },
  currentBid: {
    type: Number,
    default: function() {
      return this.startingPrice;
    }
  },
  category: {
    type: String,
    required: [true, 'Asset classification is required'],
    trim: true
  },
  image: {
    type: String,
    trim: true,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  endDate: {
    type: Date,
    required: [true, 'Liquidation deadline is required']
  },
  status: {
    type: String,
    enum: ['active', 'closed'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

/**
 * Valuation Integrity Index: Optimize for scale and high-frequency querying
 */
auctionItemSchema.index({ status: 1, endDate: -1 });
auctionItemSchema.index({ category: 1, status: 1 });
auctionItemSchema.index({ currentBid: 1 });
auctionItemSchema.index({ title: 'text', description: 'text' });
auctionItemSchema.index({ createdBy: 1 }); // Optimize "my auctions" queries

/**
 * Settlement: create the commission record for closed auctions that have a
 * winning bid. Idempotent — the unique index on Commission.auctionItem makes
 * a repeat call a no-op, so it is safe to run from several code paths.
 */
auctionItemSchema.statics.settleItems = async function(itemIds) {
  const Bid = require('./Bid');
  const Commission = require('./Commission');
  const rate = Number(process.env.COMMISSION_RATE) || 10;

  for (const itemId of itemIds) {
    const item = await this.findById(itemId).select('createdBy status');
    if (!item || item.status !== 'closed') continue;

    const winningBid = await Bid.findOne({ item: itemId }).sort({ amount: -1 });
    if (!winningBid) continue;

    try {
      await Commission.create({
        auctionItem: itemId,
        seller: item.createdBy,
        winner: winningBid.user,
        finalBidAmount: winningBid.amount,
        commissionRate: rate
      });
    } catch (err) {
      if (err.code !== 11000) throw err; // already settled
    }
  }
};

/**
 * Temporal Synchronization: close expired auctions and settle them
 */
auctionItemSchema.statics.updateExpiredItems = async function() {
  const expired = await this.find({ endDate: { $lt: new Date() }, status: 'active' }).select('_id');
  if (expired.length === 0) return { modifiedCount: 0 };

  const ids = expired.map((item) => item._id);
  const result = await this.updateMany(
    { _id: { $in: ids }, status: 'active' },
    { $set: { status: 'closed' } }
  );
  await this.settleItems(ids);
  return result;
};

/**
 * Registry Retrieval: Fetch assets with enforced temporal synchronization
 */
auctionItemSchema.statics.findWithUpdatedStatus = async function(query = {}, projection = null, options = {}) {
  await this.updateExpiredItems();
  return this.find(query, projection, options);
};

/**
 * Valuation Realignment: Recalculate current asset valuation based on proposal history
 */
auctionItemSchema.statics.updateCurrentBid = async function(itemId) {
  const Bid = require('./Bid');
  const item = await this.findById(itemId);
  
  if (!item) return;
  
  const highestBid = await Bid.findOne({ item: itemId }).sort({ amount: -1 });
  
  if (highestBid) {
    item.currentBid = highestBid.amount;
  } else {
    item.currentBid = item.startingPrice;
  }
  
  await item.save();
  return item;
};

module.exports = mongoose.model('AuctionItem', auctionItemSchema);