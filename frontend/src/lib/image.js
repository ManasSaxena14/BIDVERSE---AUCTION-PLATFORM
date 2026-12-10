/**
 * Ask image CDNs for a larger rendition when the stored URL points at a
 * thumbnail. Unknown hosts are returned unchanged.
 */
export const sharpSrc = (url, width = 1800) => {
  if (!url || typeof url !== 'string') return url;
  try {
    const u = new URL(url);
    const host = u.hostname;
    if (host.includes('images.unsplash.com') || host.includes('img.freepik.com') || host.includes('images.pexels.com')) {
      if (u.searchParams.has('w')) u.searchParams.set('w', String(width));
      if (host.includes('pexels')) u.searchParams.set('w', String(width));
      if (u.searchParams.has('q')) u.searchParams.set('q', '85');
      return u.toString();
    }
    if (host.includes('pinimg.com')) return url.replace(/\/(\d{3,4}x|236x|474x|564x|736x)\//, '/originals/');
    if (host.includes('toiimg.com')) return url.replace(/width-\d+,height-\d+/, 'width-1920,height-1080');
    return url;
  } catch {
    return url;
  }
};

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
