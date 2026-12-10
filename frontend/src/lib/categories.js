import { Hourglass, Palette, Car, Trophy, Cpu, Shirt, Gem, Landmark, Box } from 'lucide-react';

/**
 * Single source of truth for auction categories: the names offered in the
 * create/edit forms and the icon each one uses. Colour is not per-category —
 * the palette stays one warm neutral plus champagne.
 */
export const CATEGORIES = ['Antiques', 'Art', 'Automotive', 'Collectibles', 'Electronics', 'Fashion', 'Jewelry', 'Real Estate', 'Other'];

const ICONS = {
  Antiques: Hourglass,
  Art: Palette,
  Automotive: Car,
  Collectibles: Trophy,
  Electronics: Cpu,
  Fashion: Shirt,
  Jewelry: Gem,
  'Real Estate': Landmark,
};

export const categoryMeta = (name) => ({ icon: ICONS[name] || Box });
