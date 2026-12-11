/**
 * Adds the "Dr Doom" seller and a premium collection of 24 lots (three per
 * category), every one closing on 31 December 2030.
 *
 *   npm run seed:doom
 *
 * Additive and idempotent: the seller is created only if missing, and lots
 * whose title already exists are skipped. Nothing is modified or deleted.
 * Dr Doom is a fictional demo seller; the account uses the same demo password
 * as the other seed accounts (see the header of scripts/seed.js).
 */
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const User = require('../models/User');
const AuctionItem = require('../models/AuctionItem');

const SELLER = { name: 'Dr Doom', email: 'dr.doom@latveria.example', role: 'auctioneer' };
const demoPassword = () => {
  const src = fs.readFileSync(path.join(__dirname, 'seed.js'), 'utf8');
  const m = src.match(/const PASSWORD = ['"]([^'"]+)/);
  if (!m) throw new Error('Could not find the demo password in scripts/seed.js');
  return m[1];
};

const img = (id) => `https://images.unsplash.com/photo-${id}?w=1800&q=85&auto=format&fit=crop`;
// Closes on the last day of 2030 (UTC), staggered through the day.
const close = (hh, mm = 0) => new Date(Date.UTC(2030, 11, 31, hh, mm));

// [title, category, startingPrice, closeHour, unsplashId, description]
const LOTS = [
  ['Bugatti Chiron Sport — Two-Tone Silver', 'Automotive', 3150000, 18, '1544636331-e26879cd4d9b',
    'Quad-turbo W16 with 1,500 hp, in polished silver over black carbon. Under 1,200 km, full factory service record and the original fitted luggage.'],
  ['Lamborghini Aventador S — Arancio Argos', 'Automotive', 465000, 19, '1525609004556-c46c7d6cf023',
    'Naturally aspirated V12 in Arancio Argos pearl orange, with four-wheel steering and carbon ceramic brakes. Two owners, documented history.'],
  ['Electric Performance Motorcycle — Launch Edition', 'Automotive', 38000, 17, '1558981403-c5f9899a28bc',
    'Launch-edition electric superbike, numbered and unridden since delivery. Instant torque, fast charging and the complete owner kit.'],

  ['Sapphire & Diamond Cluster Earrings', 'Jewelry', 46000, 20, '1599643478518-a784e5dc4c8f',
    'A pair of oval Ceylon sapphires, 6.4 ct together, each framed by old-cut diamonds in platinum. Accompanied by an independent gem report.'],
  ['Rose Gold Diamond Line Bracelet', 'Jewelry', 21500, 16, '1611591437281-460bfbe1220a',
    'Forty-four round brilliant diamonds, 7.1 ct in all, set in 18k rose gold with a concealed box clasp. Hand-finished, pristine condition.'],
  ['Emerald Drop Pendant on Gold Chain', 'Jewelry', 17800, 15, '1535632066927-ab7c9ab60908',
    'A vivid Colombian emerald of 4.2 ct suspended from a fine 18k yellow-gold chain. Minor oil only, with laboratory certificate.'],

  ['First-Appearance Comic Archive, Graded', 'Collectibles', 182000, 21, '1612036782180-6f0b6cd846fe',
    'A run of key Silver Age issues including major first appearances, every book professionally graded and sealed. Assembled over forty years.'],
  ['Investment Gold Bar Set, 10 × 1 kg', 'Collectibles', 640000, 14, '1610375461246-83df859d849d',
    'Ten serial-numbered 999.9 fine gold bars from an accredited refinery, with assay certificates and insured vault storage until collection.'],
  ['Black Dial Steel Diver, Box & Papers', 'Collectibles', 24500, 13, '1587836374828-4dbafa94cf0e',
    'A collector-grade steel diving watch with black ceramic bezel and Oyster-style bracelet. Full set with box, papers and recent service.'],

  ['Abstract Impasto Triptych — Molten Spring', 'Art', 34000, 22, '1541961017774-22349e4a1262',
    'Three large canvases of layered palette-knife impasto in cadmium red, yellow and turquoise. Signed and dated on the reverse.'],
  ['Street Portrait in Oil — The Watcher', 'Art', 18900, 12, '1547891654-e66ed7ebb968',
    'A monumental portrait study in loose, saturated oil, from a sought-after contemporary muralist. Exhibited, with gallery provenance.'],
  ['Fluid Acrylic on Panel — Ultraviolet', 'Art', 9600, 11, '1549490349-8643362247b5',
    'A poured-acrylic work in magenta, violet and silver resin on cradled birch panel. One of a series of five, signed and titled.'],

  ['Pastoral Landscape, Oil on Canvas, c. 1840', 'Antiques', 58000, 23, '1578301978693-85fa9c0320b9',
    'A wooded pastoral scene with grazing cattle and distant church tower, in the manner of the English Romantic school. Period gilt frame.'],
  ['Victorian Cabinet Card Archive, 1860–1900', 'Antiques', 7400, 10, '1461360370896-922624d12aa1',
    'Over 1,200 original albumen cabinet cards and cartes de visite, sorted by studio. An exceptional record of nineteenth-century portraiture.'],
  ['Original 1977 Instant Camera, Boxed', 'Antiques', 2800, 9, '1526170375885-4d8ecf77b99f',
    'A first-production instant camera from 1977 in working order, with its original box, manual and a sealed film pack. Collector condition.'],

  ['Pro Laptop, Fully Specified — Sealed', 'Electronics', 6900, 21, '1517336714731-489689fd1ca8',
    'Top-specification professional laptop with maximum memory and storage, factory sealed with full warranty. A flagship for creative studios.'],
  ['Limited-Edition Games Console Bundle', 'Electronics', 3400, 20, '1606813907291-d86efa9b94db',
    'Numbered launch-edition console with two controllers and the complete first-party library, sealed and stored in climate control.'],
  ['Studio Reference Headphones, Signed', 'Electronics', 4200, 18, '1505740420928-5e560c06d30e',
    'Closed-back reference headphones signed by a Grammy-winning engineer, with the case, spare pads and a certificate of authenticity.'],

  ['Couture Stiletto Pumps — Runway Pair', 'Fashion', 8800, 17, '1543163521-1bf539c55dd2',
    'Hand-painted silk stiletto pumps worn once on the runway. Size 38, with original dust bags, box and show documentation.'],
  ['Blush Calfskin Shoulder Bag', 'Fashion', 12600, 16, '1566150905458-1bf1fc113f0d',
    'A structured blush-pink calfskin bag with chevron flap and gilt chain strap. Unused, complete with authenticity card and dust bag.'],
  ['Acetate Sunglasses, Atelier Edition', 'Fashion', 1900, 15, '1572635196237-14b3f281503f',
    'Hand-polished black acetate frames with mineral glass lenses, from a numbered atelier run of 200. Boxed with leather case.'],

  ['Cliffside Glass Villa with Lap Pool', 'Real Estate', 6750000, 23, '1613490493576-7fde63acd811',
    'A six-bedroom modernist villa of glass and white render, with a 25 m lap pool, home cinema and terraces on three levels.'],
  ['Mediterranean Estate with Garden Pool', 'Real Estate', 4900000, 22, '1564013799919-ab600027ffc6',
    'A restored white-stucco estate on two hectares of olive groves, with a resort pool, guest house and sea views from every bedroom.'],
  ['Penthouse Collection, Garden Terraces', 'Real Estate', 8200000, 19, '1527030280862-64139fba04ca',
    'Three adjoining penthouses atop a new residential landmark, sold together, with planted roof terraces and private lift access.'],
];

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set.');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  console.log(`Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

  let seller = await User.findOne({ email: SELLER.email });
  if (seller) console.log(`Seller exists: ${seller.name}`);
  else {
    seller = await User.create({ ...SELLER, password: demoPassword(), status: 'active' });
    console.log(`Seller created: ${seller.name} <${seller.email}>`);
  }

  let added = 0;
  for (const [title, category, startingPrice, hour, photo, description] of LOTS) {
    if (await AuctionItem.exists({ title })) {
      console.log(`  skip (exists)  ${title}`);
      continue;
    }
    await AuctionItem.create({
      title, category, startingPrice, description,
      image: img(photo),
      createdBy: seller._id,
      endDate: close(hour, (added * 7) % 60),
      status: 'active',
    });
    added += 1;
    console.log(`  added          [${category}] ${title}`);
  }

  console.log(`\nDone: ${added} new lots listed by "${seller.name}", closing 31 Dec 2030.`);
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
