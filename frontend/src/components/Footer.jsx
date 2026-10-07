import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Github, Linkedin, Instagram, ArrowUpRight, ArrowUp } from 'lucide-react';
import Reveal from './fx/Reveal';
import Logo from './Logo';
import { scrollToTop } from '../lib/scroll';

const footerLinks = [
  {
    title: 'Platform',
    links: [
      { label: 'Live Auctions', to: '/#live-auctions' },
      { label: 'Categories', to: '/categories' },
      { label: 'Leaderboard', to: '/leaderboard' },
      { label: 'How It Works', to: '/how-it-works' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Contact', to: '/about' },
      { label: 'Careers', to: '/about' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/about' },
      { label: 'Terms of Service', to: '/about' },
      { label: 'Cookie Policy', to: '/about' },
    ],
  },
];

const socialLinks = [
  { icon: Github, href: 'https://github.com/ManasSaxena14', label: 'GitHub' },
  { icon: Linkedin, href: 'https://www.linkedin.com/in/manas-saxena-1b3b27324', label: 'LinkedIn' },
  { icon: Instagram, href: 'https://www.instagram.com/_manas_14_', label: 'Instagram' },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative mt-20 border-t border-glass-border overflow-hidden" id="main-footer">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-gold/[0.06] blur-[120px] rounded-full pointer-events-none" />

      <div className="section-container pt-20 pb-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          <Reveal className="lg:col-span-2 space-y-5">
            <Link to="/" aria-label="BidVerse home" className="inline-flex">
              <Logo size={44} tagline />
            </Link>
            <p className="text-sm text-text-secondary leading-relaxed max-w-sm">
              The premier destination for premium online auctions. Bid on exclusive items, track live auctions, and compete with collectors worldwide.
            </p>

            <div className="flex items-center gap-3 pt-2">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  className="w-10 h-10 rounded-xl border border-glass-border flex items-center justify-center text-text-muted hover:text-gold hover:border-gold/40 hover:bg-gold-50 hover:shadow-glow-gold-sm transition-colors duration-300"
                >
                  <Icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </Reveal>

          {footerLinks.map((group, i) => (
            <Reveal key={group.title} delay={0.1 + i * 0.08}>
              <h4 className="text-xs font-bold text-text-primary mb-5 uppercase tracking-[0.2em]">{group.title}</h4>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-text-secondary hover:text-gold transition-all duration-300 inline-flex items-center gap-1 group hover:translate-x-1"
                    >
                      {link.label}
                      <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        {/* Oversized wordmark */}
        <Reveal y={60} duration={1.2} className="mt-20 select-none" aria-hidden="true">
          <p className="text-center font-display font-black leading-none tracking-tighter text-[18vw] lg:text-[13rem] text-outline [mask-image:linear-gradient(to_bottom,black_30%,transparent_95%)]">
            BIDVERSE
          </p>
        </Reveal>

        <div className="divider-glow mt-6 mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-muted">&copy; {currentYear} BidVerse. All rights reserved.</p>
          <p className="text-xs text-text-dim">Built with precision. Designed for excellence.</p>
          <button
            onClick={() => scrollToTop(false)}
            className="group flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-text-muted hover:text-gold transition-colors"
            aria-label="Back to top"
          >
            Back to top
            <span className="w-8 h-8 rounded-full border border-glass-border flex items-center justify-center group-hover:border-gold/50 group-hover:-translate-y-1 transition-all duration-300">
              <ArrowUp className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
