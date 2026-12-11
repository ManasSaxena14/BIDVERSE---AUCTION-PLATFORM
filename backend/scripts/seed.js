/**
 * Demo data seeder.
 *
 *   npm run seed          add demo users/auctions/bids (skips anything that exists)
 *   npm run seed:reset    wipe ALL collections first, then seed
 *
 * Safety: refuses to touch a remote database (mongodb+srv / non-localhost)
 * unless you pass --force, so it can never be pointed at production by accident.
 *
 * Demo accounts (password for all of them: Password123!):
 *   admin@bidverse.test      superadmin
 *   seller@bidverse.test     auctioneer
 *   seller2@bidverse.test    auctioneer
 *   bidder@bidverse.test     bidder
 *   bidder2@bidverse.test    bidder
 *   bidder3@bidverse.test    bidder
 */
const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const User = require('../models/User');
const AuctionItem = require('../models/AuctionItem');
const Bid = require('../models/Bid');
const Commission = require('../models/Commission');
const Review = require('../models/Review');

const args = new Set(process.argv.slice(2));
const PASSWORD = 'Password123!';
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

const uri = process.env.MONGO_URI || '';
const isLocal = /^mongodb:\/\/(127\.0\.0\.1|localhost)/.test(uri);

if (!uri) {
  console.error('MONGO_URI is not set.');
  process.exit(1);
}
if (!isLocal && !args.has('--force')) {
  console.error(
    'Refusing to seed a non-local database.\n' +
      'Point MONGO_URI at a local MongoDB, or re-run with --force if you really mean it.'
  );
  process.exit(1);
}

const img = (id) => `https://images.unsplash.com/${id}?w=800&h=600&fit=crop&auto=format`;

const USERS = [
  { name: 'Alex Admin', email: 'admin@bidverse.test', role: 'superadmin' },
  { name: 'Sofia Seller', email: 'seller@bidverse.test', role: 'auctioneer' },
  { name: 'Marcus Merchant', email: 'seller2@bidverse.test', role: 'auctioneer' },
  { name: 'Bella Bidder', email: 'bidder@bidverse.test', role: 'bidder' },
  { name: 'Ravi Rivera', email: 'bidder2@bidverse.test', role: 'bidder' },
  { name: 'Chloe Chen', email: 'bidder3@bidverse.test', role: 'bidder' }
];

// [title, category, startingPrice, endsInHours (negative = already ended), seller index, image, description]
const ITEMS = [
  ['Vintage Rolex Submariner 1968', 'Jewelry', 8500, 30, 1, 'photo-1523170335258-f5ed11844a49', 'A museum-grade Submariner with original dial and bracelet, serviced and certified.'],
  ['Abstract Gold Leaf Canvas', 'Art', 2200, 52, 1, 'photo-1541961017774-22349e4a1262', 'Hand-finished 24k gold leaf on stretched linen by an emerging gallery artist.'],
  ['Prototype Quantum Smartphone', 'Electronics', 1200, 0.7, 2, 'photo-1511707171634-5f897ff02aa9', 'One of twelve engineering prototypes ever produced. Includes signed provenance card.'],
  ['1967 Shelby GT500 Restomod', 'Vehicles', 95000, 120, 2, 'photo-1494976388531-d1058494cdd8', 'Frame-off restoration with a modern drivetrain. 1,200 original miles on the rebuild.'],
  ['Signed Match-Worn Football Jersey', 'Sports', 3200, 76, 1, 'photo-1579952363873-27f3bade9f55', 'Authenticated match-worn jersey with certificate of authenticity.'],
  ['Haute Couture Evening Gown', 'Fashion', 4100, 90, 2, 'photo-1566174053879-31528523f8ae', 'Runway original, hand-beaded over 400 hours. Archived in climate storage.'],
  ['First Edition Folio, 1623', 'Books', 15000, 200, 1, 'photo-1507842217343-583bb7270b66', 'Exceptionally preserved early folio with original binding.'],
  ['Diamond Tennis Bracelet, 12ct', 'Jewelry', 7800, 18, 2, 'photo-1515562141207-7a88fb7ce338', 'VS1 round brilliant diamonds set in platinum. GIA report included.'],
  ['Neon Light Sculpture No. 7', 'Art', 1800, 150, 1, 'photo-1549490349-8643362247b5', 'Gallery-scale neon installation, signed and numbered edition of 7.'],
  ['Analog Synth Rack, 1982', 'Collectibles', 2600, 64, 2, 'photo-1520523839897-bd0b52f945a0', 'Fully serviced vintage modular rack used on three platinum records.'],
  ['Limited Chronograph, Titanium', 'Jewelry', 3000, -48, 1, 'photo-1522312346375-d1a52e2b99b3', 'Closed lot: Swiss movement, titanium case, numbered 41/100.'],
  ['Rare Vinyl Pressing Collection', 'Music', 900, -96, 2, 'photo-1461360228754-6e81c478b882', 'Closed lot: 40 first-pressing records in near-mint condition.']
];

const run = async () => {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

  if (args.has('--reset')) {
    await Promise.all([User, AuctionItem, Bid, Commission, Review].map((M) => M.deleteMany({})));
    console.log('Collections wiped.');
  }

  // Users (password hashed by the model's pre-save hook)
  const users = [];
  for (const u of USERS) {
    let doc = await User.findOne({ email: u.email });
    if (!doc) doc = await User.create({ ...u, password: PASSWORD });
    users.push(doc);
  }
  const [, seller1, seller2, bidder1, bidder2, bidder3] = users;
  const sellers = [seller1, seller2];
  const bidders = [bidder1, bidder2, bidder3];

  // Items + bids
  let createdItems = 0;
  for (let i = 0; i < ITEMS.length; i += 1) {
    const [title, category, startingPrice, endsInHours, sellerIdx, photo, description] = ITEMS[i];
    if (await AuctionItem.findOne({ title })) continue;

    const ended = endsInHours < 0;
    const item = await AuctionItem.create({
      title, category, startingPrice, description,
      image: img(photo),
      createdBy: sellers[sellerIdx - 1]._id,
      endDate: new Date(Date.now() + endsInHours * HOUR),
      status: ended ? 'closed' : 'active',
      createdAt: new Date(Date.now() - (3 + i) * DAY)
    });

    // 0–3 bids, strictly increasing, one per bidder (matches the unique index).
    const bidCount = i % 4 === 3 ? 0 : 2 + (i % 2);
    let amount = startingPrice;
    for (let b = 0; b < bidCount; b += 1) {
      amount = Math.round(amount * (1.08 + b * 0.05));
      await Bid.collection.insertOne({
        user: bidders[(i + b) % bidders.length]._id,
        item: item._id,
        amount,
        createdAt: new Date(Date.now() - (bidCount - b) * 5 * HOUR),
        updatedAt: new Date(Date.now() - (bidCount - b) * 5 * HOUR)
      });
    }
    if (bidCount) await AuctionItem.updateOne({ _id: item._id }, { $set: { currentBid: amount } });
    createdItems += 1;
  }

  // Settle closed lots exactly like the live server does.
  const closed = await AuctionItem.find({ status: 'closed' }).select('_id');
  await AuctionItem.settleItems(closed.map((c) => c._id));

  // One review on a closed lot with a participant, so the review flow has data.
  const closedWithBid = await Bid.findOne({ item: { $in: closed.map((c) => c._id) } });
  if (closedWithBid) {
    const lot = await AuctionItem.findById(closedWithBid.item);
    await Review.updateOne(
      { reviewerId: closedWithBid.user, auctionId: lot._id },
      { $setOnInsert: { rating: 5, feedback: 'Smooth auction and exactly as described.', auctioneerId: lot.createdBy } },
      { upsert: true }
    );
  }

  console.log(`Seed complete: ${users.length} users, ${createdItems} new auctions.`);
  console.log('Demo password for all accounts is in the header of scripts/seed.js');
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
