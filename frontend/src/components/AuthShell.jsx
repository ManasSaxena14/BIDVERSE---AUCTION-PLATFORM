import { motion } from 'framer-motion';
import { Gavel, Shield, Zap, Trophy } from 'lucide-react';
import ParticleBackground from './ParticleBackground';
import Scene3D from './fx/Scene3D';
import useMediaQuery from '../hooks/useMediaQuery';
import { EASE_OUT_EXPO } from '../lib/env';

const perks = [
  { icon: Zap, text: 'Real-time bidding with live countdowns' },
  { icon: Shield, text: 'Secure, verified auctions' },
  { icon: Trophy, text: 'Earn badges and climb the leaderboard' },
];

/**
 * Shared split-screen layout for Login / Signup: a cinematic 3D showcase on
 * large screens and a focused glass form card everywhere.
 */
const AuthShell = ({ id, icon: Icon = Gavel, title, subtitle, footer, children }) => {
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  return (
    <div className="min-h-screen grid lg:grid-cols-2 relative" id={id}>
      {isDesktop && (
        <aside className="relative overflow-hidden border-r border-white/[0.06] flex items-end">
          <div className="absolute inset-0 bg-gradient-hero" />
          <div className="absolute inset-0 bg-grid opacity-60" />
          <div className="absolute inset-0 [mask-image:linear-gradient(to_right,black_78%,transparent)]">
            <Scene3D variant="orbit" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent pointer-events-none" />

          <div className="relative z-10 p-14 pb-16 max-w-xl">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: EASE_OUT_EXPO }}
              className="text-5xl font-black font-display tracking-tight leading-[1.05] mb-8"
            >
              Where every bid <span className="gradient-text-shine">makes history.</span>
            </motion.h2>
            <ul className="space-y-4">
              {perks.map(({ icon: PerkIcon, text }, i) => (
                <motion.li
                  key={text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.6 + i * 0.12, ease: EASE_OUT_EXPO }}
                  className="flex items-center gap-3 text-text-secondary"
                >
                  <span className="w-9 h-9 rounded-xl bg-gold-100 border border-gold/20 flex items-center justify-center shrink-0">
                    <PerkIcon className="w-4 h-4 text-gold" />
                  </span>
                  {text}
                </motion.li>
              ))}
            </ul>
          </div>
        </aside>
      )}

      <main className="relative flex items-center justify-center px-4 py-28 overflow-hidden">
        {!isDesktop && (
          <>
            <ParticleBackground particleCount={30} />
            <div className="absolute inset-0 bg-gradient-hero" />
          </>
        )}

        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
          className="w-full max-w-md relative z-10"
        >
          <div className="glass-card border-beam p-8 sm:p-10 relative overflow-hidden rounded-3xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
                className="w-14 h-14 rounded-2xl bg-gradient-gold flex items-center justify-center mx-auto mb-4 shadow-glow-gold"
              >
                <Icon className="w-7 h-7 text-bg-deep" />
              </motion.div>
              <h1 className="text-3xl font-bold text-text-primary font-display">{title}</h1>
              <p className="text-sm text-text-secondary mt-2">{subtitle}</p>
            </div>

            {children}

            {footer && (
              <>
                <div className="flex items-center gap-4 my-6">
                  <div className="flex-1 divider-glow" />
                  <span className="text-xs text-text-muted">OR</span>
                  <div className="flex-1 divider-glow" />
                </div>
                <p className="text-center text-sm text-text-secondary">{footer}</p>
              </>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default AuthShell;
