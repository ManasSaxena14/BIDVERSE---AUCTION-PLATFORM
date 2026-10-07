/**
 * <input type="datetime-local"> works in the viewer's *local* time with no
 * offset ("2026-10-08T14:30"). These helpers convert to/from real instants so
 * an auction ends when the seller meant, wherever the server runs.
 */
export const toLocalInputValue = (date) => {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

// `new Date('YYYY-MM-DDTHH:mm')` is parsed as local time by the spec.
export const fromLocalInputValue = (value) => (value ? new Date(value).toISOString() : value);
