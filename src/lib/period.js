import { ext } from '../shared/extension.js';

// Selected period: { from, to } as YYYY-MM-DD, or null for "no limit".
export const PERIOD_KEY = 'period';
export const ALL_TIME = Object.freeze({ from: null, to: null });

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const DAY_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC'
});

function dayOrNull(value) {
  return typeof value === 'string' && DAY.test(value) && !Number.isNaN(Date.parse(value)) ? value : null;
}

export function normalizePeriod(value) {
  const from = dayOrNull(value?.from);
  const to = dayOrNull(value?.to);
  return from && to && from > to ? { from: to, to: from } : { from, to };
}

export async function getPeriod() {
  const { [PERIOD_KEY]: stored } = await ext().storage.local.get(PERIOD_KEY);
  return normalizePeriod(stored);
}

export async function setPeriod(period) {
  await ext().storage.local.set({ [PERIOD_KEY]: normalizePeriod(period) });
}

export function yearPeriod(year) {
  return { from: `${year}-01-01`, to: `${year}-12-31` };
}

export function inPeriod(event, { from, to }) {
  return (!from || event.date >= from) && (!to || event.date <= to);
}

// Returns "2026" when the period is exactly one calendar year.
export function wholeYear({ from, to }) {
  const year = from?.slice(0, 4);
  return year && from === `${year}-01-01` && to === `${year}-12-31` ? year : null;
}

export function formatDay(day) {
  return DAY_FORMAT.format(Date.parse(`${day}T00:00:00Z`));
}

export function periodLabel(period) {
  const { from, to } = period;
  const year = wholeYear(period);
  if (year) return year;
  if (from && to) return from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`;
  if (from) return `Since ${formatDay(from)}`;
  if (to) return `Until ${formatDay(to)}`;
  return 'All time';
}

export function periodTitle(period) {
  const year = wholeYear(period);
  return year ? `Your ${year} recap` : `Your recap · ${periodLabel(period)}`;
}

export function periodSlug(period) {
  const { from, to } = period;
  return wholeYear(period) ?? (from || to ? `${from ?? 'start'}_${to ?? 'today'}` : 'all-time');
}
