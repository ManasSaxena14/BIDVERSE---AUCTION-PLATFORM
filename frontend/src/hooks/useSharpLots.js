import { useEffect, useState } from 'react';
import { sharpSrc, measureImage } from '../lib/image';

/**
 * Picks the lots whose photographs are actually sharp enough to fill a hero.
 * Each candidate's best available URL is measured once; lots under `minWidth`
 * pixels are skipped, so a 360px thumbnail is never blown up to 700px.
 */
const cache = new Map();

const useSharpLots = (items, { count = 4, minWidth = 1000, pool = 14 } = {}) => {
  const [lots, setLots] = useState(null);
  const key = items.slice(0, pool).map((i) => i._id).join(',');

  useEffect(() => {
    let cancelled = false;
    const candidates = items.filter((i) => i.image).slice(0, pool);
    if (!candidates.length) {
      setLots([]);
      return undefined;
    }
    // Measuring takes a moment: keep showing the current slides, or the
    // skeleton on first run, never a false "nothing live".
    setLots((prev) => (prev && prev.length ? prev : null));
    Promise.all(
      candidates.map(async (item) => {
        const hi = sharpSrc(item.image);
        const k = hi;
        if (!cache.has(k)) {
          cache.set(
            k,
            measureImage(hi).then(async (w) => (w ? { src: hi, w } : { src: item.image, w: await measureImage(item.image) })),
          );
        }
        const best = await cache.get(k);
        return { item, ...best };
      }),
    ).then((measured) => {
      if (cancelled) return;
      const sharp = measured.filter((m) => m.w >= minWidth);
      const pick = (sharp.length ? sharp : [...measured].sort((a, b) => b.w - a.w)).slice(0, count);
      setLots(pick);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, count, minWidth]);

  return lots;
};

export default useSharpLots;
