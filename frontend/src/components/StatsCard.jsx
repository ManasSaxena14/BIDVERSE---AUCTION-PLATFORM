import { motion } from 'framer-motion';
import CountUp from './fx/CountUp';
import { EASE_OUT_EXPO } from '../lib/env';

const colorMap = {
  gold: { icon: 'text-gold', glow: 'shadow-glow-gold-sm', bg: 'bg-gold-100', border: 'border-gold/10', hover: 'hover:border-gold/30' },
  green: { icon: 'text-neon-green', glow: 'shadow-glow-green-sm', bg: 'bg-neon-green-dim', border: 'border-neon-green/10', hover: 'hover:border-neon-green/30' },
  purple: { icon: 'text-neon-purple', glow: 'shadow-glow-purple-sm', bg: 'bg-neon-purple-dim', border: 'border-neon-purple/10', hover: 'hover:border-neon-purple/30' },
  cyan: { icon: 'text-neon-cyan', glow: 'shadow-glow-cyan', bg: 'bg-neon-cyan-dim', border: 'border-neon-cyan/10', hover: 'hover:border-neon-cyan/30' },
};

const StatsCard = ({ icon: Icon, label, value, prefix = '', suffix = '', color = 'gold', delay = 0 }) => {
  const c = colorMap[color] || colorMap.gold;
  const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.7, delay: delay / 1000, ease: EASE_OUT_EXPO }}
      className={`glass-card p-6 border ${c.border} ${c.hover} transition-colors duration-500`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${c.bg} flex items-center justify-center ${c.glow}`}>
          {Icon && <Icon className={`w-6 h-6 ${c.icon}`} />}
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-text-secondary text-sm">{label}</p>
        <p className="text-2xl font-bold font-display text-text-primary">
          <CountUp value={numValue} prefix={prefix} suffix={suffix} />
        </p>
      </div>
    </motion.div>
  );
};

export default StatsCard;
