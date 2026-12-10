import { Link } from 'react-router-dom';
import { Github, Linkedin, Instagram } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

const columns = [
  {
    title: 'Bid',
    links: [
      { label: 'Live auctions', to: '/' },
      { label: 'Categories', to: '/categories' },
      { label: 'Leaderboard', to: '/leaderboard' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { label: 'How it works', to: '/how-it-works' },
      { label: 'About BidVerse', to: '/about' },
    ],
  },
];

const accountLinks = (user) =>
  user
    ? [
        { label: 'Your profile', to: '/profile' },
        { label: 'Settings', to: '/edit-profile' },
      ]
    : [
        { label: 'Sign in', to: '/login' },
        { label: 'Create an account', to: '/signup' },
      ];

const socialLinks = [
  { icon: Github, href: 'https://github.com/ManasSaxena14', label: 'GitHub' },
  { icon: Linkedin, href: 'https://www.linkedin.com/in/manas-saxena-1b3b27324', label: 'LinkedIn' },
  { icon: Instagram, href: 'https://www.instagram.com/_manas_14_', label: 'Instagram' },
];

const Footer = () => {
  const { user } = useAuth();
  const cols = [...columns, { title: 'Account', links: accountLinks(user) }];
  return (
  <footer className="border-t border-line" id="main-footer">
    <div className="wrap grid grid-cols-2 gap-10 py-14 md:grid-cols-[1.6fr_repeat(3,1fr)]">
      <div className="col-span-2 md:col-span-1">
        <Link to="/" aria-label="BidVerse home" className="inline-flex rounded">
          <Logo />
        </Link>
        <p className="mt-4 max-w-xs text-sm leading-relaxed text-bone-3">
          An online auction house for watches, jewelry, art, collectibles and property. Every bid is public and every lot closes on time.
        </p>
      </div>
      {cols.map((col) => (
        <div key={col.title}>
          <h2 className="text-xs font-medium text-bone-3">{col.title}</h2>
          <ul className="mt-4 space-y-2.5">
            {col.links.map((link) => (
              <li key={link.label}>
                <Link to={link.to} className="text-sm text-bone-2 transition-colors hover:text-bone">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <div className="wrap">
    <div className="flex flex-col-reverse items-start gap-4 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-bone-4">&copy; {new Date().getFullYear()} BidVerse. Every bid public, every lot on time.</p>
      <div className="flex items-center gap-1">
        {socialLinks.map(({ icon: Icon, href, label }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="btn btn-ghost btn-icon text-bone-3">
            <Icon className="h-4 w-4" strokeWidth={1.8} />
          </a>
        ))}
      </div>
    </div>
    </div>
    <div aria-hidden="true" className="relative overflow-hidden">
      <p
        className="display select-none whitespace-nowrap text-center leading-[0.8] tracking-[0.12em] text-transparent"
        style={{
          fontSize: 'clamp(64px, 17vw, 260px)',
          backgroundImage: 'linear-gradient(180deg, rgba(201,168,106,0.32) 0%, rgba(201,168,106,0.04) 85%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          marginBottom: '-0.12em',
        }}
      >
        BIDVERSE
      </p>
    </div>
  </footer>
  );
};

export default Footer;
