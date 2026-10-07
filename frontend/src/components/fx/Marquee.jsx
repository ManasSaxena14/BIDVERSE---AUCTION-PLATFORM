/**
 * Seamless infinite marquee. Content is rendered twice and translated by
 * exactly -50%, so the loop is gap-free at any width (no magic pixel maths).
 */
const Marquee = ({ children, duration = 40, reverse = false, pauseOnHover = true, className = '' }) => (
  <div
    className={`marquee-mask overflow-hidden ${pauseOnHover ? 'group/marquee' : ''} ${className}`}
    style={{ '--marquee-duration': `${duration}s` }}
  >
    <div
      className={`flex w-max animate-marquee ${pauseOnHover ? 'group-hover/marquee:[animation-play-state:paused]' : ''}`}
      style={reverse ? { animationDirection: 'reverse' } : undefined}
    >
      <div className="flex shrink-0 items-center">{children}</div>
      <div className="flex shrink-0 items-center" aria-hidden="true">{children}</div>
    </div>
  </div>
);

export default Marquee;
