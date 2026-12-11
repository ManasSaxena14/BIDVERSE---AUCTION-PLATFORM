/**
 * Adds a curated set of premium auctions (two to three per category) so every
 * category has several top-tier live lots.
 *
 *   npm run seed:premium
 *
 * Additive and idempotent: lots whose title already exists are skipped, nothing
 * is modified or deleted. Lots are listed under the first superadmin account
 * (falling back to the first auctioneer). Images are verified Unsplash photos.
 */
const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const User = require('../models/User');
const AuctionItem = require('../models/AuctionItem');

const DAY = 24 * 60 * 60 * 1000;
const img = (id) => `https://images.unsplash.com/photo-${id}?w=1200&h=900&fit=crop&auto=format&q=80`;

// [title, category, startingPrice, endsInDays, unsplashId, description]
const LOTS = [
  ['Gold Repeater Pocket Watch, circa 1890', 'Antiques', 18500, 9, '1509048191080-d2984bad6ae5',
    'An 18k gold open-face pocket watch with enamel dial and Breguet-style hands. Movement serviced; keeps excellent time. Presented in a period fitted case.'],
  ['Classical Marble Figure — Grand Tour Era', 'Antiques', 42000, 14, '1551913902-c92207136625',
    'A hand-carved Carrara marble figure in the Neoclassical manner, acquired on the 19th-century Grand Tour. Exceptional surface and detail.'],
  ['Victorian Oil Portrait — Mother & Children, c. 1860', 'Antiques', 26000, 11, '1578926288207-a90a5366759d',
    'Oil on canvas in a period giltwood frame. A tender domestic scene with fine glazing and original stretcher. Professionally cleaned.'],

  ['Akoya Pearl Strand with Diamond Clasp', 'Jewelry', 12800, 6, '1515562141207-7a88fb7ce338',
    'A single strand of matched 8.5mm Akoya pearls with high lustre, finished with a pavé-diamond white-gold clasp. Includes gemological report.'],
  ['Platinum Diamond Tennis Bracelet, 15 ct', 'Jewelry', 38000, 12, '1573408301185-9146fe634ad0',
    'Fifty-two round brilliant diamonds, F–G colour, VS clarity, set in a hand-finished platinum line bracelet with double safety clasp.'],
  ['Halo Diamond Engagement Ring, 3.2 ct', 'Jewelry', 54000, 17, '1605100804763-247f67b3557e',
    'A 3.2 ct cushion-cut centre stone within a micro-pavé halo on a platinum band. GIA certified, E colour, VVS2 clarity.'],

  ['Sony Alpha Collector Kit with G Master Lenses', 'Electronics', 9800, 8, '1516035069371-29a1b244cc32',
    'Full-frame mirrorless body with three G Master primes, low shutter count, all original boxes and accessories. Ready for professional work.'],
  ['Factory-Sealed Flagship Smartphone — Collector Grade', 'Electronics', 4200, 13, '1511707171634-5f897ff02aa9',
    'Unopened first-production flagship smartphone, graded and sealed in an archival display case. A rare time-capsule piece for tech collectors.'],

  ['Hermès Kelly 28 — Rouge Epsom Leather', 'Fashion', 31000, 10, '1584917865442-de89df76afd3',
    'A structured Kelly 28 in vivid rouge Epsom calfskin with palladium hardware. Excellent condition, complete with dust bag and box.'],
  ['Gucci GG Marmont Matelassé — Runway Edition', 'Fashion', 6400, 7, '1548036328-c9fa89d128fa',
    'Chevron-quilted black leather shoulder bag with antique-gold Double G hardware. Runway-season edition in pristine condition.'],

  ['Contemporary Cliffside Villa with Infinity Pool', 'Real Estate', 4850000, 21, '1512917774080-9991f1c4c750',
    'Five-bedroom contemporary villa with floor-to-ceiling glazing, a 20m infinity pool and uninterrupted sea views. Private gated access.'],
  ['Architect-Designed Glass Residence & Private Garden', 'Real Estate', 3200000, 19, '1600585154340-be6161a56a0c',
    'An award-winning modernist residence wrapped around mature gardens, with open-plan living, a chef\'s kitchen and a separate studio pavilion.'],

  ['Vintage 1977 Stormtrooper Figure Set', 'Collectibles', 5500, 9, '1608889825103-eb5ed706fc64',
    'A complete set of original-run 3.75" figures in near-mint condition, professionally graded. A cornerstone for any sci-fi collection.'],
  ['Luxury Chronograph Trio — Box & Papers', 'Collectibles', 96000, 16, '1609587312208-cea54be969e7',
    'Three steel and ceramic sports chronographs, each with full set: box, papers and service records. Sold as a single collector lot.'],

  ['Dutch Golden Age Floral Still Life (School of)', 'Art', 68000, 18, '1579783902614-a3fb3927b6a5',
    'Oil on panel in the manner of the Dutch masters: an abundant arrangement of tulips, peonies and roses against a deep chiaroscuro ground.'],
  ['Romantic-Era Battle Scene — Oil on Canvas', 'Art', 14500, 8, '1580136579312-94651dfd596d',
    'A turbulent cavalry battle rendered in the dramatic Romantic manner, with sweeping brushwork, smoke-filled skies and rich earth tones.'],

  ['Ferrari LaFerrari — Rosso Corsa, Delivery Miles', 'Automotive', 3400000, 20, '1583121274602-3e2820c69888',
    'The hybrid hypercar in Rosso Corsa with under 500 km from new. Full Ferrari service history and Classiche-ready documentation.'],
  ['Porsche Panamera Turbo S — Carbon Package', 'Automotive', 185000, 12, '1503376780353-7e6692767b70',
    'Jet Black Panamera Turbo S with carbon interior package, ceramic brakes and rear-axle steering. One owner, fully serviced.'],
];

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set.');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  console.log(`Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

  const owner =
    (await User.findOne({ role: 'superadmin' }).sort({ createdAt: 1 })) ||
    (await User.findOne({ role: 'auctioneer' }).sort({ createdAt: 1 }));
  if (!owner) throw new Error('No superadmin or auctioneer account exists to list the lots under.');

  let added = 0;
  for (const [title, category, startingPrice, endsInDays, photo, description] of LOTS) {
    if (await AuctionItem.exists({ title })) {
      console.log(`  skip (exists)  ${title}`);
      continue;
    }
    await AuctionItem.create({
      title,
      category,
      startingPrice,
      description,
      image: img(photo),
      createdBy: owner._id,
      endDate: new Date(Date.now() + endsInDays * DAY),
      status: 'active',
    });
    added += 1;
    console.log(`  added          [${category}] ${title}`);
  }

  console.log(`\nDone: ${added} new premium auctions listed by "${owner.name}".`);
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
