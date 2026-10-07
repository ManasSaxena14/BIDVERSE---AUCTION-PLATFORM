import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Tag, Eye, ArrowUpRight } from 'lucide-react';
import AuctionTimer from './AuctionTimer';
import TiltCard from './fx/TiltCard';
import { EASE_OUT_EXPO } from '../lib/env';
import { categoryMeta } from '../lib/categories';
import SafeImage from './SafeImage';

const ItemCard = ({ item, index = 0 }) => {
  if (!item) return null;

  const isActive = item.status === 'active' && new Date(item.endDate) > new Date();
  const isEnding = isActive && new Date(item.endDate) - Date.now() < 3600000;
  const badgeClass = categoryMeta(item.category).badge;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay: Math.min(index, 8) * 0.06, ease: EASE_OUT_EXPO }}
      className="group h-full"
    >
      <TiltCard className="rounded-2xl h-full">
        <Link to={`/items/${item._id}`} className="block h-full" id={`item-card-${item._id}`}>
          <div className="glass-card overflow-hidden h-full transition-[border-color,box-shadow] duration-500 group-hover:border-gold/25 group-hover:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8),0_0_40px_-8px_rgba(250,204,21,0.18)]">
            {/* Image */}
            <div className="relative h-72 overflow-hidden border-b border-glass-border">
              <SafeImage
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg-deep/90 via-transparent to-transparent" />

              <div className="absolute top-3 left-3">
                {isActive ? (
                  <span className={`badge-green font-black uppercase tracking-widest ${isEnding ? '!bg-red-500/12 !text-red-400 !border-red-500/20' : ''}`}>
                    <span className="relative flex w-1.5 h-1.5">
                      <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${isEnding ? 'bg-red-400' : 'bg-neon-green'}`} />
                      <span className={`relative inline-flex w-1.5 h-1.5 rounded-full ${isEnding ? 'bg-red-400' : 'bg-neon-green'}`} />
                    </span>
                    {isEnding ? 'ENDING SOON' : 'LIVE'}
                  </span>
                ) : (
                  <span className="badge-danger font-black uppercase tracking-widest">ENDED</span>
                )}
              </div>

              <div className="absolute top-3 right-3">
                <span className={badgeClass}>
                  <Tag className="w-3 h-3" />
                  {item.category}
                </span>
              </div>

              {isActive && (
                <div className="absolute bottom-3 left-3">
                  <AuctionTimer endDate={item.endDate} size="sm" />
                </div>
              )}

              {/* Hover CTA */}
              <div className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-gold text-bg-deep flex items-center justify-center translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out-expo shadow-glow-gold">
                <ArrowUpRight className="w-5 h-5" />
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <h3 className="text-xl font-bold text-text-primary truncate group-hover:text-gold transition-colors duration-300 font-display tracking-tight">
                {item.title}
              </h3>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-widest font-semibold mb-1">Current Bid</p>
                  <p className="text-3xl font-black gradient-text-gold font-display tabular-nums">
                    ${(item.currentBid || item.startingPrice || 0).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-text-secondary bg-[#1A1A1A]/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-[#1F1F1F]">
                  <Eye className="w-4 h-4 text-neon-purple" />
                  <span className="text-sm font-bold">{item.bids?.length || item.totalBids || 0} bids</span>
                </div>
              </div>

              {item.createdBy && (
                <div className="flex items-center gap-3 pt-4 mt-2 border-t border-[#1F1F1F]">
                  <div className="w-8 h-8 rounded-full bg-gradient-gold flex items-center justify-center shadow-glow-gold-sm">
                    <span className="text-xs font-black text-bg-deep font-display">
                      {item.createdBy.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] text-text-muted uppercase tracking-widest font-bold">Curator</span>
                    <span className="text-sm font-bold text-text-primary truncate">{item.createdBy.name}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Link>
      </TiltCard>
    </motion.div>
  );
};

export default React.memo(ItemCard);
