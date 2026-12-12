export const num = (n) => Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
export const ICONS = { Food: '🍔', Transport: '🏍️', Housing: '🏠', Health: '💊', Leisure: '🎬', Other: '🛒' };
export const dayLabel = (d) => new Date(d).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});