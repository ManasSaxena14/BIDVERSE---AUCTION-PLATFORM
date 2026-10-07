import { useEffect, useState } from 'react';

// Image hosts that no longer exist (the backend used to default to one).
const DEAD_HOSTS = ['via.placeholder.com', 'placehold.it'];

const hashHue = (text = '') => {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) % 360;
  return h;
};

/** Deterministic branded placeholder so a missing photo never shows a broken-image icon. */
const placeholderFor = (seed) => {
  const hue = hashHue(seed);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="hsl(${hue},45%,18%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360},40%,6%)"/></linearGradient></defs>
<rect width="800" height="600" fill="url(#g)"/>
<circle cx="610" cy="170" r="140" fill="rgba(250,204,21,0.08)"/>
<g transform="translate(400 300)" fill="none" stroke="rgba(250,204,21,0.55)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
<path d="M-70 40 L20 -50"/><rect x="-10" y="-110" width="90" height="48" rx="8" transform="rotate(45 35 -86)"/><path d="M-90 80 h120"/></g></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const isUsable = (src) => Boolean(src) && !DEAD_HOSTS.some((host) => src.includes(host));

const SafeImage = ({ src, alt = '', seed, className = '', ...rest }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const url = !failed && isUsable(src) ? src : placeholderFor(seed || alt);
  return <img src={url} alt={alt} className={className} onError={() => setFailed(true)} {...rest} />;
};

export default SafeImage;
