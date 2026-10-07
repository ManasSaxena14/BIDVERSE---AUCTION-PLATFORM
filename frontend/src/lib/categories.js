import { Hourglass, Palette, Car, Trophy, Cpu, Shirt, Gem, Landmark, Box } from 'lucide-react';

/**
 * Single source of truth for auction categories — names offered in the
 * create/edit forms and the icon + colour treatment used on every page.
 */
export const CATEGORIES = ['Antiques', 'Art', 'Automotive', 'Collectibles', 'Electronics', 'Fashion', 'Jewelry', 'Real Estate', 'Other'];

const META = {
  Antiques: { icon: Hourglass, badge: 'badge-gold', tint: 'from-amber-500/20 to-orange-700/20', border: 'border-amber-500/30', text: 'text-amber-400' },
  Art: { icon: Palette, badge: 'badge-purple', tint: 'from-purple-500/20 to-pink-600/20', border: 'border-purple-500/30', text: 'text-purple-400' },
  Automotive: { icon: Car, badge: 'badge-green', tint: 'from-green-500/20 to-emerald-600/20', border: 'border-green-500/30', text: 'text-green-400' },
  Collectibles: { icon: Trophy, badge: 'badge-gold', tint: 'from-yellow-500/20 to-amber-600/20', border: 'border-yellow-500/30', text: 'text-yellow-400' },
  Electronics: { icon: Cpu, badge: 'badge-cyan', tint: 'from-cyan-500/20 to-blue-600/20', border: 'border-cyan-500/30', text: 'text-cyan-400' },
  Fashion: { icon: Shirt, badge: 'badge-purple', tint: 'from-rose-500/20 to-pink-600/20', border: 'border-rose-500/30', text: 'text-rose-400' },
  Jewelry: { icon: Gem, badge: 'badge-gold', tint: 'from-gold/20 to-amber-600/20', border: 'border-gold/40', text: 'text-gold' },
  'Real Estate': { icon: Landmark, badge: 'badge-cyan', tint: 'from-blue-400/20 to-indigo-600/20', border: 'border-blue-500/30', text: 'text-blue-400' },
};

const FALLBACK = { icon: Box, badge: 'badge-gold', tint: 'from-[#1A1A1A] to-[#111111]', border: 'border-[#1F1F1F]', text: 'text-text-muted' };

export const categoryMeta = (name) => META[name] || FALLBACK;
