export const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const DAY_LABELS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MANILA_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Manila',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function manilaParts(date = new Date()) {
  const parts = Object.fromEntries(
    MANILA_FORMATTER.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    day: DAYS.indexOf(parts.weekday.toLowerCase()),
    minute: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

export function minutes(time) {
  if (!/^\d{2}:\d{2}$/.test(time || '')) return null;
  const [h, m] = time.split(':').map(Number);
  return h < 24 && m < 60 ? h * 60 + m : null;
}

export function timeLabel(time) {
  const value = minutes(time);
  if (value === null) return '';
  const h = Math.floor(value / 60);
  return `${h % 12 || 12}:${String(value % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

export function validIntervals(day) {
  if (day === null || day === undefined) return null;
  if (day === '24h') return [[0, 1440]];
  if (!Array.isArray(day)) return null;
  const intervals = day
    .map((interval) => {
      const a = minutes(interval?.open);
      const b = minutes(interval?.close);
      return a === null || b === null || a === b ? null : [a, b <= a ? b + 1440 : b];
    })
    .sort((a, b) => (a?.[0] || 0) - (b?.[0] || 0));
  return intervals.includes(null) ? null : intervals;
}

export function formatHours(day) {
  const intervals = validIntervals(day);
  if (intervals === null) return 'Hours unconfirmed';
  if (day === '24h') return 'Open 24 hours';
  if (!intervals.length) return 'Closed';
  return day
    .map(
      ({ open, close }) =>
        `${timeLabel(open)} – ${timeLabel(close)}${minutes(close) < minutes(open) ? ' (next day)' : ''}`,
    )
    .join(', ');
}

export function getOpenStatus(hours, date = new Date()) {
  const { day, minute } = manilaParts(date);
  const today = validIntervals(hours?.[DAYS[day]]);
  const yesterday = validIntervals(hours?.[DAYS[(day + 6) % 7]]);
  const active = [
    ...(yesterday || []).map(([a, b]) => [a - 1440, b - 1440]),
    ...(today || []),
  ].find(([a, b]) => minute >= a && minute < b);
  const label = (n) =>
    timeLabel(
      `${String(Math.floor((n % 1440) / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`,
    );
  if (active) {
    return {
      isOpen: true,
      state: 'open',
      label: hours[DAYS[day]] === '24h' ? 'Open 24 hours' : `Open · until ${label(active[1])}`,
      closesAt: label(active[1]),
    };
  }
  if (today === null) {
    return { isOpen: false, state: 'unknown', label: 'Hours unconfirmed' };
  }
  for (let offset = 0; offset <= 7; offset++) {
    const intervals = validIntervals(hours?.[DAYS[(day + offset) % 7]]);
    if (intervals === null) break;
    const next = intervals.find(([a]) => offset > 0 || a > minute);
    if (next) {
      return {
        isOpen: false,
        state: 'closed',
        label: `Closed · opens ${offset === 0 ? '' : offset === 1 ? 'tomorrow ' : `${DAY_LABELS[(day + offset) % 7]} `}${label(next[0])}`,
      };
    }
  }
  return { isOpen: false, state: 'closed', label: 'Closed' };
}
