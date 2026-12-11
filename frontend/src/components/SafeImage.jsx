import { useEffect, useState } from 'react';
import { sharpSrc, srcSetFor } from '../lib/image';

// Image hosts that no longer exist (the backend used to default to one).
const DEAD_HOSTS = ['via.placeholder.com', 'placehold.it'];

/** Quiet branded placeholder so a missing photo never shows a broken-image icon. */
const PLACEHOLDER = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#1A1917"/><g transform="translate(368 268) scale(2)" fill="#34302A"><path d="M9.4 4h5.5v24H9.4Z"/><path d="M16.65 4a5.25 5.25 0 0 1 0 10.5Z"/><path d="M16.65 16a6 6 0 0 1 0 12Z"/></g></svg>`,
)}`;

const isUsable = (src) => Boolean(src) && !DEAD_HOSTS.some((host) => src.includes(host));

/**
 * <img> that never shows a broken icon. With `sharp`, it asks the image's CDN
 * for a rendition sized to the screen (srcset + `sizes`), up to `sharpWidth`,
 * and falls back to the stored URL, then to a placeholder.
 */
const SafeImage = ({ src, alt = '', className = '', onError, sharp = false, sharpWidth = 1600, sizes = '100vw', ...rest }) => {
  const [stage, setStage] = useState(0); // 0: best, 1: original, 2: placeholder
  useEffect(() => setStage(0), [src]);
  const hi = sharp ? sharpSrc(src, sharpWidth) : src;
  const srcSet = sharp && stage === 0 ? srcSetFor(src, sharpWidth) : '';
  const url = !isUsable(src) || stage === 2 ? PLACEHOLDER : stage === 0 ? hi : src;
  const handleError = (e) => {
    setStage((s) => (s === 0 && hi !== src ? 1 : 2));
    onError?.(e);
  };
  return (
    // eslint-disable-next-line jsx-a11y/alt-text
    <img
      src={url}
      srcSet={srcSet || undefined}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      className={className}
      decoding="async"
      onError={handleError}
      {...rest}
    />
  );
};

export default SafeImage;
