import { useState } from 'react';
import { Quote } from 'lucide-react';
import Marquee from './fx/Marquee';
import PageHeader from './PageHeader';

const testimonials = [
  {
    name: 'Elon Musk',
    title: 'Technology Magnate',
    image: 'https://upload.wikimedia.org/wikipedia/commons/9/99/Elon_Musk_Colorado_2022_%28cropped2%29.jpg',
    quote: "The premier platform for acquiring true rarities. BidVerse is fundamentally changing how high-value assets are exchanged globally.",
  },
  {
    name: 'Bruce Wayne',
    title: 'Billionaire Industrialist',
    image: 'https://sites.rutgers.edu/demo-project/wp-content/uploads/sites/16/2017/12/3859882-6269102771-Bruce.jpg',
    quote: "Securing exclusive items has never felt more like a thrilling game. Absolute masterclass in luxury user experience.",
  },
  {
    name: 'Rohit Sharma',
    title: 'Sports Icon',
    image: 'https://onecricketnews.akamaized.net/parth-editor/oc-dashboard/news-images-prod/1775302068386_RohitSharma.jpg?type=hq',
    quote: "BidVerse provides a trusted, elite environment. Taking part in these auctions is as exhilarating as playing in a final.",
  },
  {
    name: 'Lionel Messi',
    title: 'Global Athlete',
    image: 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Lionel-Messi-Argentina-2022-FIFA-World-Cup_%28cropped%29.jpg',
    quote: "For collecting the finest sporting memorabilia, there is no place I trust more than BidVerse. Exceptional service.",
  },
  {
    name: 'Roman Reigns',
    title: 'Professional Wrestler',
    image: 'https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcTGMhfv9hHbU-3UiS2cYHglupbEAGdScyIGzjHO08XnRRF9c63Rnoilus9aH_RLwoOB0dCxjjs_PvGacyk',
    quote: "When you want to operate at the top of the food chain, you come here. Acknowledge the greatest auction platform online.",
  },
  {
    name: 'Hrithik Roshan',
    title: 'Superstar',
    image: 'https://i.pinimg.com/736x/5b/e0/55/5be0551ff581b1e4c73aa94879f20c66.jpg',
    quote: "The sophistication and security of BidVerse is unmatched. Every piece curated here is an absolute masterpiece.",
  },
];

const initials = (name) => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

const TestimonialCard = ({ t }) => {
  // Remote portraits are hot-linked and can disappear; fall back to a monogram.
  const [imageFailed, setImageFailed] = useState(false);
  return (
  <div className="w-[300px] md:w-[360px] shrink-0 mx-4 glass-card p-8 flex flex-col relative group hover:border-gold/25 transition-colors duration-500">
    <Quote className="absolute top-6 right-6 w-8 h-8 text-gold/20 group-hover:text-gold/40 transition-colors duration-500" />
    <p className="text-text-secondary font-light leading-relaxed mb-8 flex-1 italic text-sm md:text-base whitespace-normal">
      &ldquo;{t.quote}&rdquo;
    </p>
    <div className="flex items-center gap-4 mt-auto">
      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gold/50 shadow-glow-gold-sm shrink-0">
        {imageFailed ? (
          <span className="w-full h-full flex items-center justify-center bg-gradient-gold text-bg-deep font-display font-black text-sm">
            {initials(t.name)}
          </span>
        ) : (
          <img
            src={t.image}
            alt={t.name}
            className="w-full h-full object-cover object-top"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        )}
      </div>
      <div>
        <h4 className="font-bold text-text-primary font-display text-sm uppercase tracking-wide">{t.name}</h4>
        <span className="text-xs text-text-muted">{t.title}</span>
      </div>
    </div>
  </div>
  );
};

const Testimonials = () => (
  <section className="py-32 bg-[#050505] border-y border-[#1F1F1F] overflow-hidden" id="testimonials">
    <div className="section-container relative z-10 mb-16">
      <PageHeader
        as="h2"
        size="md"
        title="Endorsed by"
        accent="Elites"
        subtitle="The world's most influential personalities choose BidVerse for their most exclusive acquisitions."
      />
    </div>

    <Marquee duration={60} className="py-4">
      {testimonials.map((t) => (
        <TestimonialCard key={t.name} t={t} />
      ))}
    </Marquee>
  </section>
);

export default Testimonials;
