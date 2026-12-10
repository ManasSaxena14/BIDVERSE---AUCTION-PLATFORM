import { Reveal, Stagger, StaggerItem } from '../components/fx/Reveal';
import CountIn from '../components/fx/CountIn';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { itemService } from '../services';
import { money, count } from '../lib/format';

const principles = [
  { title: 'Bids are public', body: 'Every bid shows the bidder, the amount and the time. Nobody bids against a number they cannot see.' },
  { title: 'Lots close on time', body: 'The closing time is set when a lot is listed and shown to the second. When the clock reaches zero, the highest bid wins.' },
  { title: 'Sales are settled', body: 'A closed lot with bids creates a settlement record: hammer price, commission and the seller’s payout.' },
  { title: 'Feedback is earned', body: 'Only bidders who took part in an auction can review it, once it has closed.' },
];

const About = () => {
  const [figures, setFigures] = useState(null);

  useEffect(() => {
    let cancelled = false;
    itemService
      .getCategories()
      .then((res) => {
        if (cancelled) return;
        const cats = res.categories || [];
        setFigures({
          lots: cats.reduce((s, c) => s + (c.count || 0), 0),
          live: cats.reduce((s, c) => s + (c.active || 0), 0),
          value: cats.reduce((s, c) => s + (c.totalValue || 0), 0),
          categories: cats.length,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page" id="about-page">
      <div className="wrap">
        <PageHeader title="About BidVerse" />

        <section className="mt-12 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div className="space-y-5 text-[17px] leading-[1.75] text-bone-2">
            <p>
              BidVerse is an online auction house. Sellers list lots — watches, jewelry, art, collectibles, electronics, fashion, cars and property — with an opening price and a closing time. Bidders compete in the open until the clock runs out.
            </p>
            <p>
              We built it around the parts of a saleroom that make it fair: you can see every bid, the hammer falls when it says it will, and each sale leaves a record. The rest is the objects themselves.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-lg border border-line bg-line">
            {[
              ['Lots listed', figures && <CountIn value={figures.lots} />],
              ['Live now', figures && <CountIn value={figures.live} />],
              ['Value listed', figures && <CountIn value={figures.value} format={(n) => money(n, { compact: true })} />],
              ['Categories', figures && <CountIn value={figures.categories} />],
            ].map(([label, value]) => (
              <div key={label} className="bg-ink-950 p-6">
                <dt className="stat-label">{label}</dt>
                <dd className="num mt-2 text-[28px] leading-none text-bone">
                  {value ?? <span className="skeleton inline-block h-7 w-16 align-middle" />}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <Reveal as="section" className="mt-24">
          <h2 className="display text-4xl">How we run the floor</h2>
          <Stagger gap={0.1} className="mt-10 grid gap-x-12 gap-y-10 border-t border-line pt-10 sm:grid-cols-2">
            {principles.map((p) => (
              <StaggerItem key={p.title} className="group">
                <span aria-hidden="true" className="mb-4 block h-px w-10 bg-champagne transition-all duration-500 group-hover:w-24" />
                <h3 className="text-base font-semibold text-bone">{p.title}</h3>
                <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-bone-2">{p.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Reveal>

        <div className="mt-24 flex flex-wrap gap-3 border-t border-line pt-10">
          <Link to="/" className="btn btn-primary btn-lg">See live auctions</Link>
          <Link to="/how-it-works" className="btn btn-secondary btn-lg">How it works</Link>
        </div>
      </div>
    </div>
  );
};

export default About;
