const asyncHandler = require('express-async-handler');
const Bid = require('../models/Bid');
const AuctionItem = require('../models/AuctionItem');

const DAY = 24 * 60 * 60 * 1000;

/**
 * @desc    Activity feed for the signed-in user, derived from live bid data
 *          (outbid / leading / ending soon / won, plus new bids on your own
 *          listings). Nothing is stored, so it can never drift from the truth.
 * @route   GET /api/auth/notifications
 * @access  Private
 */
const getNotifications = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const events = [];

  await AuctionItem.updateExpiredItems();

  /* ---- As a bidder ---- */
  const myBids = await Bid.find({ user: userId })
    .populate('item', 'title currentBid status endDate createdBy')
    .lean();

  const liveItemIds = myBids.filter((b) => b.item).map((b) => b.item._id);

  // Latest competing bid per item → timestamps "you were outbid".
  const rivals = liveItemIds.length
    ? await Bid.find({ item: { $in: liveItemIds }, user: { $ne: userId } })
        .sort({ updatedAt: -1 })
        .select('item updatedAt')
        .lean()
    : [];
  const latestRival = new Map();
  rivals.forEach((r) => {
    const key = String(r.item);
    if (!latestRival.has(key)) latestRival.set(key, r.updatedAt || r.createdAt);
  });

  myBids.forEach((bid) => {
    const item = bid.item;
    if (!item) return;
    const active = item.status === 'active' && item.endDate > now;
    const leading = bid.amount >= item.currentBid;
    const link = `/items/${item._id}`;

    if (active && !leading) {
      events.push({
        id: `outbid-${bid._id}`, type: 'outbid', link,
        title: 'You have been outbid',
        subtitle: `${item.title} is now at $${item.currentBid.toLocaleString()}`,
        time: latestRival.get(String(item._id)) || bid.updatedAt
      });
    } else if (active && leading) {
      events.push({
        id: `leading-${bid._id}`, type: 'leading', link,
        title: 'You are the highest bidder',
        subtitle: `${item.title} at $${bid.amount.toLocaleString()}`,
        time: bid.updatedAt || bid.createdAt
      });
    }

    if (active && item.endDate - now < DAY) {
      events.push({
        id: `ending-${bid._id}`, type: 'ending', link,
        title: 'Auction ending within 24 hours',
        subtitle: item.title,
        time: item.endDate
      });
    }

    if (!active && leading && now - item.endDate < 14 * DAY) {
      events.push({
        id: `won-${bid._id}`, type: 'won', link,
        title: 'You won this auction',
        subtitle: `${item.title} for $${bid.amount.toLocaleString()}`,
        time: item.endDate
      });
    }
  });

  /* ---- As a seller ---- */
  const myItems = await AuctionItem.find({ createdBy: userId }).select('title status endDate currentBid').lean();
  if (myItems.length) {
    const titleById = new Map(myItems.map((i) => [String(i._id), i]));
    const incoming = await Bid.find({
      item: { $in: myItems.map((i) => i._id) },
      updatedAt: { $gte: new Date(now - 7 * DAY) }
    })
      .populate('user', 'name')
      .sort({ updatedAt: -1 })
      .limit(15)
      .lean();

    incoming.forEach((bid) => {
      const item = titleById.get(String(bid.item));
      events.push({
        id: `incoming-${bid._id}`, type: 'new_bid', link: `/auction/${bid.item}`,
        title: `New bid on your listing`,
        subtitle: `${bid.user?.name || 'A bidder'} bid $${bid.amount.toLocaleString()} on ${item?.title}`,
        time: bid.updatedAt || bid.createdAt
      });
    });

    myItems
      .filter((i) => i.status === 'closed' && now - i.endDate < 7 * DAY)
      .forEach((i) => {
        events.push({
          id: `closed-${i._id}`, type: 'closed', link: `/auction/${i._id}`,
          title: 'Your auction has closed',
          subtitle: `${i.title} finished at $${i.currentBid.toLocaleString()}`,
          time: i.endDate
        });
      });
  }

  events.sort((a, b) => new Date(b.time) - new Date(a.time));

  res.status(200).json({ success: true, count: events.length, notifications: events.slice(0, 30) });
});

module.exports = { getNotifications };
