import { useEffect, useState } from 'react';

// Image hosts that no longer exist (the backend used to default to one).
const DEAD_HOSTS = ['via.placeholder.com', 'placehold.it'];

/** Quiet branded placeholder so a missing photo never shows a broken-image icon. */
const PLACEHOLDER = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#1A1917"/><g transform="translate(372 272) scale(2.4)" fill="none"><rect x="5.2" y="3.2" width="10" height="5.2" rx="1.2" transform="rotate(-38 10.2 5.8)" fill="#3A352D"/><path d="M12.4 9.6 18.6 17.2" stroke="#3A352D" stroke-width="2" stroke-linecap="round"/><path d="M3.5 20.5h10" stroke="#3A352D" stroke-width="1.6" stroke-linecap="round"/></g></svg>`,
)}`;

const isUsable = (src) => Boolean(src) && !DEAD_HOSTS.some((host) => src.includes(host));

const SafeImage = ({ src, alt = '', className = '', onError, ...rest }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const url = !failed && isUsable(src) ? src : PLACEHOLDER;
  // eslint-disable-next-line jsx-a11y/alt-text
  return <img src={url} alt={alt} className={className} decoding="async" onError={(e) => { setFailed(true); onError?.(e); }} {...rest} />;
};

export default SafeImage;
