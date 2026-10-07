import { motion } from 'framer-motion';
import SplitReveal from './fx/SplitReveal';
import Reveal from './fx/Reveal';

const tones = {
  gold: { text: 'text-gold', border: 'border-gold/20', dot: 'bg-gold', glow: 'shadow-glow-gold-sm' },
  purple: { text: 'text-neon-purple', border: 'border-neon-purple/25', dot: 'bg-neon-purple', glow: 'shadow-glow-purple-sm' },
  green: { text: 'text-neon-green', border: 'border-neon-green/25', dot: 'bg-neon-green', glow: 'shadow-glow-green-sm' },
  cyan: { text: 'text-neon-cyan', border: 'border-neon-cyan/25', dot: 'bg-neon-cyan', glow: 'shadow-glow-cyan' },
};

/**
 * Shared page / section heading: pill eyebrow, masked word-by-word title with
 * an optional gold accent phrase, and a subtitle. `as="h1"` for page titles
 * (animates on mount), `as="h2"` for in-page sections (animates on scroll).
 */
const PageHeader = ({
  eyebrow,
  icon: Icon,
  tone = 'gold',
  title,
  accent,
  subtitle,
  align = 'center',
  as = 'h1',
  size = 'lg',
  flush = false,
  className = '',
  children,
}) => {
  const t = tones[tone] || tones.gold;
  const trigger = as === 'h1' ? 'mount' : 'view';
  const sizeClass =
    size === 'xl'
      ? 'text-6xl md:text-8xl'
      : size === 'lg'
        ? 'text-5xl md:text-7xl'
        : 'text-4xl md:text-5xl';
  const alignClass = align === 'center' ? 'items-center text-center' : 'items-start text-left';
  const Heading = motion[as];

  return (
    <header className={`flex flex-col ${alignClass} ${className}`}>
      {eyebrow && (
        <Reveal y={16} duration={0.7} className={`inline-flex items-center gap-3 px-5 py-2 rounded-full bg-[#0d0d0d] border ${t.border} ${t.glow} mb-6`}>
          {Icon ? <Icon className={`w-4 h-4 ${t.text}`} /> : <span className={`w-2 h-2 rounded-full ${t.dot} animate-pulse`} />}
          <span className={`text-xs ${t.text} uppercase tracking-[0.25em] font-bold`}>{eyebrow}</span>
        </Reveal>
      )}

      <Heading className={`${sizeClass} font-black text-text-primary font-display tracking-tight leading-[1.05] ${flush ? '' : 'mb-6'}`}>
        <SplitReveal text={title} trigger={trigger} delay={0.1} />
        {accent && (
          <>
            {' '}
            <SplitReveal text={accent} trigger={trigger} delay={0.25} wordClassName="gradient-text-shine" />
          </>
        )}
      </Heading>

      {subtitle && (
        <Reveal
          as="p"
          y={20}
          duration={0.9}
          delay={0.35}
          className={`text-lg text-text-secondary max-w-2xl leading-relaxed font-light ${align === 'center' ? 'mx-auto' : ''}`}
        >
          {subtitle}
        </Reveal>
      )}
      {children}
    </header>
  );
};

export default PageHeader;
