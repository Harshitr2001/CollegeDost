const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const fullDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });

export const timeAgo = date => {
  if (!date) return '';
  const seconds = (new Date(date) - Date.now()) / 1000;
  const age = Math.abs(seconds);
  if (age < MINUTE) return 'just now';
  if (age < HOUR)
    return relative.format(Math.round(seconds / MINUTE), 'minute');
  if (age < DAY) return relative.format(Math.round(seconds / HOUR), 'hour');
  if (age < 7 * DAY) return relative.format(Math.round(seconds / DAY), 'day');
  return fullDate.format(new Date(date));
};

export const fileSize = bytes =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export const plural = (count, word) =>
  `${count} ${word}${count === 1 ? '' : 's'}`;
