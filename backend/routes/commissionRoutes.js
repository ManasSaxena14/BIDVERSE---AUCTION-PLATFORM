const express = require('express');
const { getCommissions, updateCommissionStatus } = require('../controllers/commissionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorization');

const router = express.Router();

/**
 * Settlements are created automatically when an auction closes
 * (AuctionItem.updateExpiredItems), so there is no create endpoint.
 */
/**
 * Platform Intelligence: Retrieve settlement history records
 */
router.get('/', protect, getCommissions);

/**
 * Governance: settlement status overrides
 */
router.put('/:id/status', protect, authorize('superadmin'), updateCommissionStatus);

module.exports = router;

