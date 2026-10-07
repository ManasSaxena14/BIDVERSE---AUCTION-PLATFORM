const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AuctionItem',
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Capital allocation amount is required'],
    min: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  // Bumped whenever the bidder raises their bid; drives "latest activity" views.
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

/**
 * Performance Optimization: High-frequency transaction indexes
 */
bidSchema.index({ item: 1, amount: -1 }); // Optimized for "Highest Bid" lookups
bidSchema.index({ user: 1, createdAt: -1 }); // Optimized for user proposal history
bidSchema.index({ user: 1, item: 1 }, { unique: true }); // One bid per user per item

module.exports = mongoose.model('Bid', bidSchema);

