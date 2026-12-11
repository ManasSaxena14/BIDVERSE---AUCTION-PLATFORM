/**
 * Image CDN helpers. Some hosts resize on request (a `w` query parameter);
 * for those the browser picks a rendition per screen through srcset. Other
 * hosts are only swapped to a larger file when a large one is needed.
 */
const RESIZABLE = ['images.unsplash.com', 'images.pexels.com', 'img.freepik.com'];
export const SRCSET_WIDTHS = [480, 720, 960, 1280, 1800, 2400];

const parse = (url) => {
  try {
    return new URL(url);
  } catch {
    return null;
  }
};

/** True when the host serves any width we ask for, so the photo is never too small. */
export const isResizable = (url) => {
  const u = typeof url === 'string' && parse(url);
  if (!u || !RESIZABLE.some((h) => u.hostname.includes(h))) return false;
  return u.hostname.includes('pexels') || u.searchParams.has('w');
};

/** The URL for a rendition about `width` pixels wide (unchanged for unknown hosts). */
export const sharpSrc = (url, width = 1800) => {
  if (!url || typeof url !== 'string') return url;
  const u = parse(url);
  if (!u) return url;
  const host = u.hostname;
  if (isResizable(url)) {
    u.searchParams.set('w', String(width));
    if (u.searchParams.has('q')) u.searchParams.set('q', '80');
    return u.toString();
  }
  // Pinterest stores fixed sizes: keep the 736px file for cards, use the
  // original only where a big picture is needed.
  if (host.includes('pinimg.com') && width > 736) return url.replace(/\/(236x|474x|564x|736x)\//, '/originals/');
  if (host.includes('toiimg.com')) {
    const w = Math.min(1920, Math.max(640, Math.round(width)));
    return url.replace(/width-\d+,height-\d+/, `width-${w},height-${Math.round((w * 9) / 16)}`);
  }
  return url;
};

/** srcset for resizable hosts, capped at `max` pixels; '' for others. */
export const srcSetFor = (url, max = 2400) =>
  isResizable(url)
    ? SRCSET_WIDTHS.filter((w) => w <= max)
        .map((w) => `${sharpSrc(url, w)} ${w}w`)
        .join(', ')
    : '';

/** Load an image off-screen and report its real pixel width (0 when it fails). */
export const measureImage = (src) =>
  new Promise((resolve) => {
    if (!src) return resolve(0);
    const img = new Image();
    const done = (w) => {
      img.onload = img.onerror = null;
      resolve(w);
    };
    img.onload = () => done(img.naturalWidth || 0);
    img.onerror = () => done(0);
    img.src = src;
    setTimeout(() => done(img.naturalWidth || 0), 6000);
  });
