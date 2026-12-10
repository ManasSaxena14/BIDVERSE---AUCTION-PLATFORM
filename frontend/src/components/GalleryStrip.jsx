import { Link } from 'react-router-dom';
import SafeImage from './SafeImage';
import { money, priceOf } from '../lib/format';
import { Reveal } from './fx/Reveal';

/** One tile of the strip: the photograph, with name and bid rising on hover. */
const Tile = ({ item, hidden }) => (
  <Link
    to={`/items/${item._id}`}
    tabIndex={hidden ? -1 : undefined}
    aria-hidden={hidden || undefined}
    className="group relative block h-56 w-[19rem] shrink-0 overflow-hidden rounded-xl border border-line sm:h-64 sm:w-[22rem]"
  >
    <SafeImage src={item.image} alt={hidden ? '' : item.title} sharp sharpWidth={900} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100" />
    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 transition-transform duration-300 ease-out group-hover:-translate-y-1">
      <p className="display line-clamp-1 text-lg text-bone">{item.title}</p>
      <p className="price shrink-0 text-sm">{money(priceOf(item), { compact: true })}</p>
    </div>
  </Link>
);

/** A row that drifts sideways forever; the list is doubled so the loop is seamless. */
const Row = ({ items, reverse, duration }) => (
  <div className="marquee-row group/row flex w-max gap-4" style={{ animationDuration: `${duration}s`, animationDirection: reverse ? 'reverse' : 'normal' }}>
    {items.map((item) => <Tile key={item._id} item={item} />)}
    {items.map((item) => <Tile key={`${item._id}-copy`} item={item} hidden />)}
  </div>
);

/**
 * "On the floor": two rows of lot photographs gliding in opposite directions.
 * Hovering a row pauses it so a lot can be picked out.
 */
const GalleryStrip = ({ items = [] }) => {
  const withPhotos = items.filter((i) => i.image);
  if (withPhotos.length < 8) return null;
  const half = Math.ceil(withPhotos.length / 2);
  const a = withPhotos.slice(0, Math.min(half, 12));
  const b = withPhotos.slice(half, half + 12);

  return (
    <section className="overflow-hidden py-20 lg:py-28" aria-labelledby="gallery-title">
      <Reveal className="wrap mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-3 text-[13px] text-champagne">
            <span className="h-px w-8 bg-champagne/60" aria-hidden="true" />
            On the floor
          </p>
          <h2 id="gallery-title" className="display mt-4 text-4xl sm:text-6xl">A walk through the rooms</h2>
        </div>
        <p className="max-w-sm text-sm text-bone-3">Every lot open for bidding right now. Hover a row to stop it and pick one out.</p>
      </Reveal>
      <div className="marquee-mask space-y-4">
        <Row items={a} duration={a.length * 7} />
        <Row items={b.length >= 4 ? b : a} duration={(b.length || a.length) * 8} reverse />
      </div>
    </section>
  );
};

export default GalleryStrip;
