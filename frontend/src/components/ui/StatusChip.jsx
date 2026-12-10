import { isLive, endingSoon } from '../../lib/format';

/** Live / Closing soon / Ended, derived from the lot itself. */
const StatusChip = ({ item, onImage = false, className = '' }) => {
  const live = isLive(item);
  const soon = live && endingSoon(item.endDate);

  let tone;
  if (!live) tone = onImage ? 'chip-on-image !text-bone-2' : 'chip-neutral';
  else if (onImage) tone = `chip-on-image ${soon ? '!text-down' : '!text-live'}`;
  else tone = soon ? 'chip-down' : 'chip-live';

  return (
    <span className={`chip ${tone} ${className}`}>
      {live && <span className="dot-live" aria-hidden="true" />}
      {!live ? 'Ended' : soon ? 'Closing soon' : 'Live'}
    </span>
  );
};

export default StatusChip;
