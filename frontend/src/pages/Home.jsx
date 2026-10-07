import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useItems } from '../context/ItemContext';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import ParticleBackground from '../components/ParticleBackground';
import Testimonials from '../components/Testimonials';
import PageHeader from '../components/PageHeader';
import Scene3D from '../components/fx/Scene3D';
import SplitReveal from '../components/fx/SplitReveal';
import Reveal from '../components/fx/Reveal';
import Magnetic from '../components/fx/Magnetic';
import TiltCard from '../components/fx/TiltCard';
import CountUp from '../components/fx/CountUp';
import Marquee from '../components/fx/Marquee';
import useIntroDone from '../hooks/useIntroDone';
import { scrollToTarget } from '../lib/scroll';
import { EASE_OUT_EXPO, prefersReducedMotion } from '../lib/env';
import Pagination from '../components/Pagination';
import { categoryMeta } from '../lib/categories';
import {
  ArrowRight, TrendingUp, Users, Gavel, Zap, Sparkles, LayoutGrid, Crown, Search, X,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const ITEMS_PER_PAGE = 12; // 4 rows of 3 on desktop

const howItWorks = [
  { icon: Users, title: 'Exclusive Access', desc: 'Secure your membership to the most prestigious auction house online', color: 'purple' },
  { icon: Gavel, title: 'Live Bidding', desc: 'Experience the thrill of real-time combat for the rarest acquisitions', color: 'green' },
  { icon: Crown, title: 'Dominate & Win', desc: 'Outbid rivals, claim your prize, and ascend the absolute global hierarchy', color: 'gold' },
];

const stepColors = {
  gold: 'text-gold bg-gold-50 border border-gold/30 shadow-[0_0_30px_-5px_rgba(250,204,21,0.3)]',
  green: 'text-neon-green bg-neon-green-dim border border-neon-green/30 shadow-[0_0_30px_-5px_rgba(34,197,94,0.3)]',
  purple: 'text-neon-purple bg-neon-purple-dim border border-neon-purple/30 shadow-[0_0_30px_-5px_rgba(139,92,246,0.3)]',
};

const isLive = (item) => item.status === 'active' && new Date(item.endDate) > new Date();

const Home = () => {
  const { items, fetchItems, loading } = useItems();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search');
  const introDone = useIntroDone();

  const heroRef = useRef(null);
  const heroContentRef = useRef(null);
  const heroSceneRef = useRef(null);
  const stepsRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    setCurrentPage(1);
    setCategoryFilter('All');
    fetchItems(search ? { search, limit: 100, status: 'active' } : { limit: 100, status: 'active' }).catch(() => {});
  }, [search, fetchItems]);

  // Scroll-linked hero: content drifts up & dims while the 3D scene scales away.
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.to(heroContentRef.current, {
        yPercent: -14,
        opacity: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(heroSceneRef.current, {
        yPercent: 10,
        scale: 0.9,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // "Paradigm" connector line draws itself as the section scrolls through.
  useEffect(() => {
    if (prefersReducedMotion() || !stepsRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.step-line',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          transformOrigin: 'left center',
          scrollTrigger: { trigger: stepsRef.current, start: 'top 75%', end: 'bottom 55%', scrub: true },
        },
      );
    }, stepsRef);
    return () => ctx.revert();
  }, []);

  // The live floor is ordered like an auction house: lots closing soonest first.
  const activeItems = useMemo(
    () => (items || []).filter(isLive).sort((a, b) => new Date(a.endDate) - new Date(b.endDate)),
    [items],
  );
  // Category pills with live counts, busiest first.
  const liveCategories = useMemo(() => {
    const counts = activeItems.reduce((acc, i) => ({ ...acc, [i.category]: (acc[i.category] || 0) + 1 }), {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [activeItems]);
  const visibleItems = useMemo(
    () => (categoryFilter === 'All' ? activeItems : activeItems.filter((i) => i.category === categoryFilter)),
    [activeItems, categoryFilter],
  );
  const totalPages = Math.max(1, Math.ceil(visibleItems.length / ITEMS_PER_PAGE));
  const currentActiveItems = visibleItems.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const trendingItems = useMemo(
    () => [...(items || [])].sort((a, b) => (b.currentBid || 0) - (a.currentBid || 0)).slice(0, 3),
    [items],
  );
  const categories = useMemo(() => [...new Set((items || []).map((item) => item.category).filter(Boolean))], [items]);

  const stats = useMemo(() => {
    const list = items || [];
    return {
      live: activeItems.length,
      volume: list.reduce((sum, i) => sum + (i.currentBid || i.startingPrice || 0), 0),
      bids: list.reduce((sum, i) => sum + (i.bids?.length || i.totalBids || 0), 0),
      categories: categories.length,
    };
  }, [items, activeItems, categories]);

  const tickerItems = (activeItems.length ? activeItems : items || []).slice(0, 12);

  const paginate = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    scrollToTarget('#live-auctions', -90);
  };

  const clearSearch = () => setSearchParams({});

  const selectCategory = (cat) => {
    setCategoryFilter(cat);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen">
      {/* ============ HERO ============ */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden" id="hero-section">
        <ParticleBackground particleCount={50} />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute inset-0 bg-grid opacity-70 pointer-events-none" />

        {/* 3D gavel — full-bleed behind copy on mobile, right-hand stage on desktop */}
        <div ref={heroSceneRef} className="absolute inset-0 lg:left-[42%] opacity-50 lg:opacity-100 will-change-transform">
          <Scene3D variant="gavel" />
        </div>
        {/* Legibility scrim for copy over the scene */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent lg:from-black/90 lg:via-black/30 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent pointer-events-none" />

        <div className="section-container relative z-10 w-full pt-28 pb-24">
          <div ref={heroContentRef} className="max-w-3xl will-change-transform">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={introDone ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gold-50 border border-gold/20 mb-8 backdrop-blur-md shadow-glow-gold-sm"
            >
              <Sparkles className="w-4 h-4 text-gold" />
              <span className="text-xs uppercase tracking-[0.2em] text-gold font-bold">The Pinnacle of Auctions</span>
            </motion.div>

            <h1 className="text-6xl sm:text-7xl xl:text-[8.5rem] font-black leading-[0.98] tracking-tight mb-8 font-display uppercase">
              <span className="block"><SplitReveal text="Bid." trigger="mount" delay={0.1} className="text-text-primary" /></span>
              <span className="block"><SplitReveal text="Win." trigger="mount" delay={0.25} className="text-text-primary" /></span>
              <span className="block">
                <SplitReveal text="Dominate." trigger="mount" delay={0.4} wordClassName="gradient-text-shine" />
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={introDone ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, delay: 0.7, ease: EASE_OUT_EXPO }}
              className="text-lg sm:text-xl text-text-secondary max-w-xl mb-10 leading-relaxed font-light"
            >
              Command the ultimate auction arena. Where legends bid, fortunes shift, and only the bold claim victory.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={introDone ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, delay: 0.9, ease: EASE_OUT_EXPO }}
              className="flex flex-col sm:flex-row sm:items-center gap-5"
            >
              <Magnetic>
                <Link to={user ? '/categories' : '/signup'} className="btn-gold px-9 py-4 text-lg group/btn">
                  <Zap className="w-5 h-5" />
                  {user ? 'Enter Marketplace' : 'Start Bidding Now'}
                  <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                </Link>
              </Magnetic>
              <Magnetic strength={0.25}>
                <Link
                  to="/how-it-works"
                  className="btn-ghost text-lg py-4 px-8 border border-white/10 rounded-xl bg-white/[0.03] backdrop-blur-md hover:bg-white/[0.07] hover:border-gold/30 group/discover"
                >
                  Discover How
                  <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover/discover:translate-x-1" />
                </Link>
              </Magnetic>
            </motion.div>

            {/* Live platform stats */}
            {stats.live > 0 && (
              <motion.dl
                initial={{ opacity: 0, y: 30 }}
                animate={introDone ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1.1, ease: EASE_OUT_EXPO }}
                className="mt-14 flex flex-wrap gap-x-12 gap-y-6"
              >
                {[
                  { label: 'Live auctions', node: <CountUp value={stats.live} /> },
                  { label: 'Total bids', node: <CountUp value={stats.bids} /> },
                  { label: 'Market value', node: <CountUp value={stats.volume} prefix="$" /> },
                ].map((s) => (
                  <div key={s.label}>
                    <dd className="text-3xl font-black font-display gradient-text-gold">{s.node}</dd>
                    <dt className="text-[11px] text-text-muted uppercase tracking-[0.25em] font-bold mt-1">{s.label}</dt>
                  </div>
                ))}
              </motion.dl>
            )}
          </div>
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={introDone ? { opacity: 1 } : {}}
          transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-3"
          aria-hidden="true"
        >
          <span className="text-[10px] uppercase tracking-[0.4em] text-text-muted">Scroll</span>
          <div className="w-px h-14 bg-white/10 relative overflow-hidden">
            <motion.div
              className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-gold to-transparent"
              animate={{ y: ['-100%', '200%'] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      </section>

      {/* ============ LIVE TICKER ============ */}
      {tickerItems.length > 0 && (
        <div className="relative border-y border-white/[0.06] bg-[#050505] py-5" aria-label="Live auction ticker">
          <Marquee duration={50}>
            {tickerItems.map((item) => (
              <Link
                key={item._id}
                to={`/items/${item._id}`}
                className="group/tick flex items-center gap-4 px-8 text-sm whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neon-green shadow-[0_0_8px_rgba(34,197,94,0.9)]" />
                <span className="text-text-secondary font-bold uppercase tracking-widest group-hover/tick:text-text-primary transition-colors">{item.title}</span>
                <span className="font-display font-black text-gold tabular-nums">${(item.currentBid || item.startingPrice || 0).toLocaleString()}</span>
                <span className="text-white/10">/</span>
              </Link>
            ))}
          </Marquee>
        </div>
      )}

      {/* ============ LIVE AUCTIONS ============ */}
      <section className="py-32 relative" id="live-auctions">
        <div className="section-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-6 border-b border-[#1F1F1F] pb-8">
            <PageHeader
              as="h2"
              align="left"
              tone="green"
              eyebrow="Live Arena"
              title="Active"
              accent="Auctions"
              flush
            />
            {visibleItems.length > 0 && (
              <p className="text-xs text-text-muted font-semibold uppercase tracking-[0.25em] tabular-nums">
                {visibleItems.length} live {visibleItems.length === 1 ? 'lot' : 'lots'}
                {totalPages > 1 && <span className="text-text-dim"> · Page {currentPage} of {totalPages}</span>}
              </p>
            )}
          </div>

          {/* Category filter */}
          {liveCategories.length > 1 && (
            <div className="flex gap-2 overflow-x-auto hide-scrollbar -mx-4 px-4 pb-2 mb-12" role="tablist" aria-label="Filter by category">
              {[['All', activeItems.length], ...liveCategories].map(([cat, count]) => {
                const active = categoryFilter === cat;
                const Icon = cat === 'All' ? LayoutGrid : categoryMeta(cat).icon;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={active}
                    onClick={() => selectCategory(cat)}
                    className={`relative shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold border transition-colors duration-300 ${
                      active ? 'text-bg-deep border-transparent' : 'text-text-secondary border-white/10 hover:text-text-primary hover:border-white/25'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="home-category-pill"
                        className="absolute inset-0 rounded-full bg-gradient-gold shadow-glow-gold-sm"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <Icon className="relative w-4 h-4" />
                    <span className="relative">{cat}</span>
                    <span className={`relative text-[11px] tabular-nums ${active ? 'text-bg-deep/70' : 'text-text-dim'}`}>{count}</span>
                  </button>
                );
              })}
            </div>
          )}

          {search && (
            <div className="flex items-center gap-3 mb-10 px-5 py-3 rounded-xl border border-white/10 bg-white/[0.02] w-fit max-w-full">
              <Search className="w-4 h-4 text-gold shrink-0" />
              <p className="text-sm text-text-secondary truncate">
                {activeItems.length} result{activeItems.length === 1 ? '' : 's'} for <span className="text-text-primary font-semibold">&ldquo;{search}&rdquo;</span>
              </p>
              <button onClick={clearSearch} aria-label="Clear search" className="text-text-muted hover:text-text-primary transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {loading && !items?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="glass-card overflow-hidden">
                  <div className="h-72 shimmer" />
                  <div className="p-6 space-y-4">
                    <div className="h-5 w-3/4 shimmer rounded-lg" />
                    <div className="h-9 w-1/3 shimmer rounded-lg" />
                    <div className="h-8 w-1/2 shimmer rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : activeItems.length === 0 ? (
            <Reveal className="glass-card max-w-lg mx-auto text-center py-20 px-8">
              <Gavel className="w-14 h-14 text-text-muted mx-auto mb-6" strokeWidth={1.2} />
              <h3 className="text-2xl font-black text-text-primary mb-3 font-display">The floor is quiet</h3>
              <p className="text-text-secondary font-light mb-8">
                {search ? 'No live auctions match your search.' : 'No auctions are live right now. Check back soon.'}
              </p>
              {search && (
                <button onClick={clearSearch} className="btn-gold-outline inline-flex">Clear search</button>
              )}
            </Reveal>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
                <AnimatePresence mode="popLayout">
                  {currentActiveItems.map((item, i) => (
                    <motion.div
                      key={item._id}
                      layout
                      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.25 } }}
                    >
                      <ItemCard item={item} index={i} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <Pagination id="home-live" page={currentPage} totalPages={totalPages} onChange={paginate} className="mt-16" />
            </>
          )}
        </div>
      </section>

      {/* ============ TRENDING ============ */}
      {trendingItems.length > 0 && (
        <section className="py-32 bg-[#0A0A0A] border-y border-[#1F1F1F] relative overflow-hidden" id="trending-section">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-gold/5 blur-[150px] pointer-events-none" />

          <div className="section-container relative z-10">
            <PageHeader
              as="h2"
              tone="gold"
              icon={TrendingUp}
              eyebrow="Market Leaders"
              title="Trending"
              accent="Elite"
              subtitle="The most sought-after pieces currently dominating the marketplace. High stakes, immense rewards."
              className="mb-20"
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {trendingItems.map((item, i) => (
                <Reveal key={item._id} y={60} delay={i * 0.15} className="relative group">
                  <div className="absolute -top-6 -left-6 w-16 h-16 rounded-full bg-gradient-gold flex items-center justify-center text-bg-deep font-display font-black text-3xl z-20 shadow-[0_0_40px_-5px_rgba(250,204,21,0.6)] border-4 border-[#0A0A0A] transition-transform duration-500 ease-out-expo group-hover:scale-110 group-hover:rotate-[-8deg]">
                    {i + 1}
                  </div>
                  <ItemCard item={item} index={i} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ HOW IT WORKS ============ */}
      <section className="py-32" id="how-it-works-preview">
        <div className="section-container">
          <PageHeader
            as="h2"
            title="The"
            accent="Paradigm"
            subtitle="Master the art of acquisition in three phases"
            className="mb-24"
          />

          <div ref={stepsRef} className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-[88px] left-[16%] right-[16%] h-px bg-white/[0.06]" />
            <div className="step-line hidden md:block absolute top-[88px] left-[16%] right-[16%] h-px bg-gradient-to-r from-gold/0 via-gold to-gold/0 shadow-glow-gold-sm" />

            {howItWorks.map((step, i) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} y={50} scale={0.95} delay={i * 0.15} duration={0.9} className="relative z-10">
                  <TiltCard className="rounded-2xl h-full">
                    <div className="glass-card p-12 text-center relative overflow-hidden group h-full hover:border-[#333] transition-colors duration-500">
                      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 group-hover:via-gold/50 to-transparent transition-colors duration-500" />
                      <div className="absolute -right-6 -top-8 text-[160px] font-black text-white/[0.02] group-hover:text-gold/[0.05] transition-colors duration-700 select-none pointer-events-none font-display leading-none">
                        0{i + 1}
                      </div>
                      <div className={`w-24 h-24 rounded-2xl ${stepColors[step.color]} flex items-center justify-center mx-auto mb-10 relative transition-transform duration-500 ease-out-expo group-hover:-translate-y-2 group-hover:rotate-3`}>
                        <Icon className="w-10 h-10" strokeWidth={1.5} />
                      </div>
                      <h3 className="text-3xl font-bold text-text-primary mb-4 font-display relative tracking-tight">{step.title}</h3>
                      <p className="text-lg text-text-secondary leading-relaxed relative font-light">{step.desc}</p>
                    </div>
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ CATEGORIES ============ */}
      {categories.length > 0 && (
        <section className="py-32 border-t border-[#1F1F1F] bg-[#0A0A0A]" id="categories-preview">
          <div className="section-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <PageHeader as="h2" align="left" tone="purple" icon={LayoutGrid} eyebrow="Curations" title="Explore" accent="Vaults" />
              <Link
                to="/categories"
                className="group/dir flex items-center pb-3 text-lg uppercase tracking-widest font-bold text-text-secondary border-b-2 border-[#1F1F1F] hover:border-gold hover:text-gold transition-all duration-300"
              >
                View Directory <ArrowRight className="w-5 h-5 ml-3 transition-transform duration-300 group-hover/dir:translate-x-1.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {categories.slice(0, 12).map((cat, i) => {
                const IconComp = categoryMeta(cat).icon;
                return (
                  <Reveal key={cat} y={30} scale={0.92} delay={(i % 6) * 0.06} duration={0.7}>
                    <TiltCard className="rounded-2xl h-full" max={10}>
                      <Link
                        to={`/category/${encodeURIComponent(cat)}`}
                        className="glass-card-hover p-10 flex flex-col items-center justify-center gap-6 text-center group h-full"
                      >
                        <IconComp className="w-12 h-12 text-text-muted group-hover:text-gold group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500 ease-out-expo" strokeWidth={1.2} />
                        <span className="text-sm font-bold text-text-secondary group-hover:text-text-primary transition-colors tracking-[0.1em] uppercase">{cat}</span>
                      </Link>
                    </TiltCard>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============ TESTIMONIALS ============ */}
      <Testimonials />

      {/* ============ CTA ============ */}
      {!user && (
        <section className="py-40 relative overflow-hidden" id="cta-section">
          <div className="absolute inset-0 bg-gradient-to-t from-gold/5 to-transparent pointer-events-none" />

          <div className="section-container">
            <Reveal y={60} duration={1.1}>
              <div className="glass-card border-beam p-10 sm:p-20 text-center relative overflow-hidden rounded-[3rem] shadow-[0_20px_100px_-20px_rgba(250,204,21,0.15)]">
                <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[500px] bg-gradient-hero opacity-50 animate-pulse-glow pointer-events-none" />

                <div className="relative z-10 max-w-3xl mx-auto">
                  <span className="inline-block px-6 py-2 rounded-full border border-gold/20 bg-gold/5 text-sm text-gold font-bold uppercase tracking-[0.3em] mb-8 shadow-glow-gold-sm">The Inner Circle</span>

                  <h2 className="text-5xl sm:text-6xl lg:text-8xl font-black text-text-primary mb-8 font-display tracking-tight leading-[1.1]">
                    Claim Your <br /><span className="gradient-text-shine">Legacy.</span>
                  </h2>

                  <p className="text-xl lg:text-2xl text-text-secondary mb-12 leading-relaxed font-light">
                    Join the elite community of collectors and magnates. Secure your access and start winning exclusive pieces that define absolute status.
                  </p>

                  <Magnetic>
                    <Link to="/signup" className="btn-gold px-12 py-5 text-xl inline-flex rounded-2xl group">
                      <Zap className="w-6 h-6" />
                      Initiate Access
                      <ArrowRight className="w-6 h-6 transition-transform duration-300 group-hover:translate-x-2" />
                    </Link>
                  </Magnetic>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
