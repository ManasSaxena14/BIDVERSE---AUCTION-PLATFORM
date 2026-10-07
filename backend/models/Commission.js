const mongoose = require('mongoose');

/**
 * Capital Settlement Protocol (Commission Schema)
 * Defines the financial redistribution parameters for completed asset liquidations.
 */
const commissionSchema = new mongoose.Schema({
  auctionItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AuctionItem',
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  winner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  finalBidAmount: {
    type: Number,
    required: true
  },
  commissionRate: {
    type: Number,
    default: 10,
    min: 0,
    max: 100
  },
  commissionAmount: {
    type: Number,
    required: true
  },
  sellerPayout: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'cancelled'],
    default: 'pending'
  },
  paidAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

commissionSchema.index({ auctionItem: 1 }, { unique: true });
commissionSchema.index({ seller: 1, createdAt: -1 });

/**
 * Settlement Calculation: derived amounts must exist *before* validation runs
 * (they are `required`), so this has to be a pre('validate') hook — in a
 * pre('save') hook it fires too late and every create() fails validation.
 */
commissionSchema.pre('validate', function(next) {
  if (this.isNew || this.isModified('finalBidAmount') || this.isModified('commissionRate')) {
    this.commissionAmount = Math.round(this.finalBidAmount * this.commissionRate) / 100;
    this.sellerPayout = this.finalBidAmount - this.commissionAmount;
  }
  next();
});

module.exports = mongoose.model('Commission', commissionSchema);

