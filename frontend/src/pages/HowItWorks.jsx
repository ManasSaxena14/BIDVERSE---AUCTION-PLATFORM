import { Reveal, Stagger, StaggerItem } from '../components/fx/Reveal';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';

const steps = [
  { title: 'Create an account', body: 'Choose a bidder account to bid on lots, or a seller account to list them. Sign-up takes a name, an email and a password.' },
  { title: 'Find a lot', body: 'Browse live auctions closing soonest first, filter by category, or search by name. Each lot shows its opening price, current bid and time left.' },
  { title: 'Place a bid', body: 'Bid one of the suggested steps or type your own amount above the current bid. Every bid is public and timestamped; you can withdraw while the lot is live.' },
  { title: 'Win and settle', body: 'When the clock reaches zero, the highest bid wins. Winner and seller are notified, and the sale is recorded with the platform commission.' },
];

const roles = [
  { name: 'Bidders', body: 'Bid on any live lot, follow when you lead or are outbid, review sellers after a sale, and climb the leaderboard.' },
  { name: 'Sellers', body: 'List lots with a photo, a starting price and a closing time. Track bids from your listings page and see your payouts.' },
];

const HowItWorks = () => {
  const { user } = useAuth();

  return (
    <div className="page" id="how-it-works-page">
      <div className="wrap">
        <PageHeader title="How BidVerse works" description="Four steps from sign-up to a settled sale. The rules are the same for every lot." />

        <Stagger as="ol" gap={0.12} className="mt-16 border-t border-line">
          {steps.map((step, i) => (
            <StaggerItem as="li" key={step.title} className="group relative grid gap-4 border-b border-line py-10 transition-colors duration-500 hover:bg-white/[0.02] md:grid-cols-[120px_1fr_1.4fr] md:gap-10">
              <span aria-hidden="true" className="absolute bottom-[-1px] left-0 h-px w-0 bg-champagne transition-all duration-700 group-hover:w-full" />
              <span className="display text-6xl text-champagne/70 transition-colors duration-500 group-hover:text-champagne-hi">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="display text-[32px]">{step.title}</h2>
              <p className="max-w-[60ch] text-[15px] leading-relaxed text-bone-2">{step.body}</p>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal as="section" className="mt-24 grid gap-10 md:grid-cols-[0.9fr_2fr]">
          <h2 className="display text-4xl">Two kinds of account</h2>
          <div className="grid gap-8 sm:grid-cols-2">
            {roles.map((r) => (
              <div key={r.name} className="border-t border-line-strong pt-5">
                <h3 className="text-base font-semibold text-bone">{r.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-bone-2">{r.body}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="mt-24 flex flex-wrap gap-3">
          <Link to="/" className="btn btn-primary btn-lg">See live auctions</Link>
          {!user && <Link to="/signup" className="btn btn-secondary btn-lg">Create an account</Link>}
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
