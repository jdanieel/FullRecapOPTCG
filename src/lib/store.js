import { ext } from '../shared/extension.js';
export const RECAP_KEY = 'recap';
export const SESSION_KEY = 'tcgplusSession';

export function defaultRecap() {
  return {
    version: 1,
    playerName: null,
    syncedAt: null,
    events: [],
    emptyIds: [],
    sync: { state: 'idle', done: 0, total: 0, error: null, lastSuccessAt: null, keptCount: 0, skipped: 0 }
  };
}

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

export const DEFAULT_RECAP = deepFreeze(defaultRecap());

function withDefaults(stored) {
  const fallback = defaultRecap();
  if (!stored || typeof stored !== 'object') return fallback;
  return { ...fallback, ...stored, sync: { ...fallback.sync, ...stored.sync } };
}

export async function getRecap() {
  const { [RECAP_KEY]: stored } = await ext().storage.local.get(RECAP_KEY);
  return withDefaults(stored);
}

let writes = Promise.resolve();

export function setRecap(patch) {
  const write = writes.then(async () => {
    const current = await getRecap();
    const next = { ...current, ...patch, sync: { ...current.sync, ...patch?.sync } };
    await ext().storage.local.set({ [RECAP_KEY]: next });
    return next;
  });
  writes = write.catch(() => {});
  return write;
}

export function hasRecapData(recap) {
  return (recap?.events?.length ?? 0) > 0 || Boolean(recap?.sync?.lastSuccessAt);
}

export function onRecapChange(callback) {
  const listener = (changes, areaName) => {
    if (areaName === 'local' && RECAP_KEY in changes)
      callback(withDefaults(changes[RECAP_KEY].newValue));
  };
  ext().storage.onChanged.addListener(listener);
  return () => ext().storage.onChanged.removeListener(listener);
}

export async function getSession() {
  const { [SESSION_KEY]: session } = await ext().storage.session.get(SESSION_KEY);
  return session ?? null;
}

export async function setSession(session) {
  await ext().storage.session.set({ [SESSION_KEY]: session });
}
