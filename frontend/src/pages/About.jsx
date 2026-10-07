import { Link } from 'react-router-dom';
import { Shield, Zap, Globe, Award, Users, TrendingUp, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/fx/Reveal';
import TiltCard from '../components/fx/TiltCard';
import Magnetic from '../components/fx/Magnetic';
import CountUp from '../components/fx/CountUp';

const features = [
  { icon: Zap, title: 'Real-Time Bidding', desc: 'Live updates and countdown timers', color: 'text-gold bg-gold-100' },
  { icon: Shield, title: 'Secure Platform', desc: 'Enterprise-grade security', color: 'text-neon-green bg-neon-green-dim' },
  { icon: Globe, title: 'Global Reach', desc: 'Connect worldwide', color: 'text-neon-purple bg-neon-purple-dim' },
  { icon: Award, title: 'Gamification', desc: 'Badges, ranks, leaderboard', color: 'text-neon-cyan bg-neon-cyan-dim' },
  { icon: Users, title: 'Community', desc: 'Thriving auction community', color: 'text-gold bg-gold-100' },
  { icon: TrendingUp, title: 'Analytics', desc: 'Detailed bidding insights', color: 'text-neon-green bg-neon-green-dim' },
];

const stats = [
  { value: 10, suffix: 'K+', label: 'Magnates' },
  { value: 50, suffix: 'K+', label: 'Sold' },
  { value: 99.9, suffix: '%', label: 'Uptime', decimals: 1 },
  { value: 4.9, suffix: '★', label: 'Tier', decimals: 1 },
];

const About = () => (
  <div className="page-container relative overflow-hidden" id="about-page">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gold/5 rounded-[100%] blur-[150px] pointer-events-none" />
    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-neon-purple/5 rounded-full blur-[120px] pointer-events-none" />
    <div className="absolute inset-x-0 top-0 h-[700px] bg-grid pointer-events-none" />

    <section className="py-24 relative z-10">
      <div className="section-container">
        <PageHeader
          icon={Zap}
          eyebrow="The Institution"
          title="About"
          accent="BidVerse"
          size="xl"
          subtitle="The premier online destination where absolute exclusivity meets technical innovation. Forging the future of luxury acquisitions."
        />
      </div>
    </section>

    <section className="py-24 relative z-10">
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <Reveal x={-50} y={0} duration={1} className="space-y-8">
            <div className="flex flex-col gap-2">
              <span className="text-sm text-gold font-black uppercase tracking-[0.4em] mb-2">Our Mission</span>
              <div className="h-1 w-20 bg-gradient-gold rounded-full" />
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-text-primary font-display tracking-tight leading-tight">
              Revolutionizing <br />Acquisitions.
            </h2>
            <p className="text-lg text-text-secondary leading-relaxed font-light">
              We believe every masterpiece has a legacy. BidVerse architecture combines high-frequency
              bidding technology with a curated aesthetic to deliver a thrilling and elite marketplace encounter.
            </p>
            <div className="flex items-center gap-6 pt-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-bg-deep bg-[#111111] flex items-center justify-center">
                    <Users className="w-4 h-4 text-text-muted" />
                  </div>
                ))}
              </div>
              <p className="text-sm text-text-muted font-bold tracking-widest uppercase">+10K POWER BIDDERS</p>
            </div>
          </Reveal>

          <Reveal x={50} y={0} scale={0.92} duration={1}>
            <div className="glass-card border-beam p-12 relative overflow-hidden rounded-3xl">
              <div className="absolute inset-0 bg-gold/[0.02] pointer-events-none" />
              <div className="grid grid-cols-2 gap-10 relative z-10 text-center">
                {stats.map((s) => (
                  <div key={s.label}>
                    <p className="text-4xl lg:text-5xl font-black gradient-text-gold font-display tracking-tighter">
                      <CountUp value={s.value} suffix={s.suffix} decimals={s.decimals || 0} />
                    </p>
                    <p className="text-[10px] text-text-muted mt-2 uppercase tracking-[0.3em] font-black">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>

    <section className="py-32 relative z-10 border-t border-white/5">
      <div className="section-container">
        <PageHeader
          as="h2"
          size="md"
          title="The BidVerse"
          accent="Protocol"
          subtitle="Technically superior. Visually unparalleled."
          className="mb-24"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <Reveal key={f.title} y={40} delay={(i % 3) * 0.1} duration={0.9}>
                <TiltCard className="rounded-2xl h-full">
                  <div className="glass-card group p-10 h-full hover:border-gold/30 transition-colors duration-500 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className={`w-16 h-16 rounded-2xl ${f.color} flex items-center justify-center mb-8 shadow-2xl relative z-10 transition-transform duration-500 ease-out-expo group-hover:scale-110 group-hover:-rotate-6`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-black text-text-primary mb-3 relative z-10 font-display tracking-tight">{f.title}</h3>
                    <p className="text-text-secondary relative z-10 leading-relaxed font-light">{f.desc}</p>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>

    <section className="pb-40 relative z-10">
      <div className="section-container">
        <Reveal y={60} duration={1.1}>
          <div className="glass-card border-beam p-12 sm:p-24 text-center relative overflow-hidden rounded-[3rem]">
            <div className="absolute inset-0 bg-gradient-hero opacity-30 animate-pulse-glow" />
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-5xl sm:text-6xl font-black text-text-primary mb-10 font-display tracking-tight">
                Initiate Your <br /><span className="gradient-text-shine">Heritage.</span>
              </h2>
              <Magnetic>
                <Link to="/signup" className="btn-gold px-12 py-5 text-lg inline-flex items-center gap-3 rounded-2xl group">
                  Get Started Now <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Magnetic>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  </div>
);

export default About;
