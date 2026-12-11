import { useEffect, useState } from 'react';
import { isResizable, sharpSrc, measureImage } from '../lib/image';

/**
 * Picks the lots whose photographs are sharp enough to fill a hero, keeping
 * the order they were given in (highest price first).
 *
 * Lots are taken in order. Photos on hosts that resize on request are sharp
 * at any size, so they are picked without downloading anything; other photos
 * are measured, and only until the slots are filled, so the page never
 * downloads a pile of full-size images it will not show.
 */
const cache = new Map();
const widthOf = (url) => {
  if (!cache.has(url)) {
    const hi = sharpSrc(url, 1800);
    cache.set(url, measureImage(hi).then(async (w) => (w ? { src: hi, w } : { src: url, w: await measureImage(url) })));
  }
  return cache.get(url);
};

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
    (async () => {
      const picked = [];
      const fallback = [];
      for (const item of candidates) {
        if (picked.length >= count) break;
        if (isResizable(item.image)) {
          picked.push({ item, src: item.image, resizable: true });
          continue;
        }
        const m = await widthOf(item.image);
        if (cancelled) return;
        if (m.w >= minWidth) picked.push({ item, src: m.src });
        else fallback.push({ item, src: m.src, w: m.w });
      }
      if (cancelled) return;
      setLots(picked.length ? picked : fallback.sort((a, b) => b.w - a.w).slice(0, count));
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, count, minWidth]);

  return lots;
};

export default useSharpLots;
