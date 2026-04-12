/**
 * Native alternative to date-fns/formatDistanceToNow using Intl
 */
export function formatRelativeTime(date: Date | string | number) {
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  if (isNaN(d.getTime())) return "Invalid date";
  
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);
  
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  if (Math.abs(diffInSeconds) < 60) return "just now";
  
  const minutes = Math.floor(diffInSeconds / 60);
  if (Math.abs(minutes) < 60) return rtf.format(-minutes, 'minute');
  
  const hours = Math.floor(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
  
  const days = Math.floor(hours / 24);
  if (Math.abs(days) < 30) return rtf.format(-days, 'day');
  
  const months = Math.floor(days / 30);
  if (Math.abs(months) < 12) return rtf.format(-months, 'month');
  
  const years = Math.floor(months / 12);
  return rtf.format(-years, 'year');
}

/**
 * Native alternative to date-fns/format
 */
export function formatDate(date: Date | string | number) {
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  if (isNaN(d.getTime())) return "Invalid date";
  
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(d);
}
