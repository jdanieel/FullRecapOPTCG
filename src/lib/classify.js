export const ONE_PIECE_GAME_ID = '4';

const EXTRA_GRAND_BATTLE = /Extra (?:Regulation )?Grand Battle/i;

// Checked before the main types: a "Store Treasure Cup" is not a Treasure Cup.
const SMALLER_EVENTS = [
  [/Side Event/i, 'side_event'],
  [/Online/i, 'online'],
  [/Pre-Regional/i, 'pre_regional'],
  [/Store Championship/i, 'store_championship'],
  [/Store (?:Regional|Treasure|Extra (?:Regulation )?Grand Battle)|\bfor Stores?\b/i, 'store_event'],
  [/\b(?:Pre-?)?Release\b/i, 'release']
];

export function classifyText(seriesTitle, title) {
  const text = `${seriesTitle ?? ''} ${title ?? ''}`;
  const smaller = SMALLER_EVENTS.find(([pattern]) => pattern.test(text));
  if (smaller) return smaller[1];
  if (/\b(?:LCQ|Last[\s-]+Chance[\s-]+Qualifiers?)\b/i.test(text)) return 'lcq';
  if (/\bFlame[\s‐‑–-]+Flame\s+Fruit\s+Coliseum\b/i.test(text)) return 'flame_flame';
  if (EXTRA_GRAND_BATTLE.test(text)) return 'extra_grand_battle';
  if (/Championship/i.test(text) && /Finals/i.test(text)) return 'championship_finals';
  if (/Regional/i.test(text)) return 'regional';
  if (/Treasure Cup/i.test(text)) return 'treasure_cup';
  return 'other';
}

export function isCanceled(event) {
  return event.is_canceled === true || event.is_canceled === 1 || event.is_canceled === '1';
}

export function classifyEvent(event) {
  if (String(event.game_title_id) !== ONE_PIECE_GAME_ID) return null;
  if (isCanceled(event)) return null;
  return classifyText(event.event_series_title, event.title);
}

export function eventDate(event) {
  const start = typeof event.start_datetime === 'string' ? event.start_datetime : '';
  return /^\d{4}-\d{2}-\d{2}/.test(start) ? start.slice(0, 10) : null;
}

export function eventName(event) {
  const title = (event.title ?? '').trim();
  const series = (event.event_series_title ?? '').trim();
  if (!series || classifyText('', title) !== 'other') return title || series;
  return title ? `${series} ${title}` : series;
}

const STREET_PREFIX =
  /^\d+[\w\s.'-]*?\b(?:Rd|Road|St|Street|Ave|Avenue|Blvd|Boulevard|Dr|Drive|Way|Pkwy|Parkway|Ln|Lane|Hwy|Highway|Ct|Court|Pl|Place)\.?,?\s+/i;

export function cityOf(cityCode) {
  if (typeof cityCode !== 'string') return null;
  const city = cityCode.replace(STREET_PREFIX, '').trim();
  return city || cityCode.trim() || null;
}

function regionOf(prefCode) {
  if (typeof prefCode !== 'string') return null;
  const dash = prefCode.indexOf('-');
  return (dash >= 0 ? prefCode.slice(dash + 1) : prefCode) || null;
}

export function recapCandidate(event) {
  const type = classifyEvent(event);
  const date = eventDate(event);
  if (!type || !date) return null;
  return {
    id: event.id,
    date,
    name: eventName(event),
    type,
    city: cityOf(event.city_code),
    region: regionOf(event.pref_code),
    country: event.country_code || null,
    organizer: event.organizer_name || null
  };
}
