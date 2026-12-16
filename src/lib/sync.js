import { listMyEvents, getHistory } from './tcgplus.js';
import { recapCandidate } from './classify.js';

export const RECAP_VERSION = 2;
const SETTLED_AFTER_DAYS = 30;
const MAX_FAILURES_WITHOUT_SUCCESS = 5;

function dayFrom(date, offset) {
  return new Date(date.getTime() + offset * 86400000).toISOString().slice(0, 10);
}

// One unreadable old event must not block the rest of the history. Network loss,
// an expired sign-in and an overloaded server still stop the sync.
function isEventProblem(error) {
  return error?.kind === 'changed' || (error?.kind === 'unknown' && ![429, 503].includes(error.status));
}

function stopReason(signal) {
  return signal.reason instanceof Error ? signal.reason : new DOMException('Sync stopped', 'AbortError');
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(stopReason(signal));
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(stopReason(signal));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function pacer(delayMs, signal) {
  let last = -Infinity;
  return async () => {
    const wait = last + delayMs - Date.now();
    if (wait > 0) await sleep(wait, signal);
    if (signal?.aborted) throw stopReason(signal);
    last = Date.now();
  };
}

function byDate(a, b) {
  return (
    a.date.localeCompare(b.date) || String(a.id).localeCompare(String(b.id), 'en', { numeric: true })
  );
}

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function uniqueById(items) {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}

function newnessCheck(previous) {
  if (!previous?.sync?.lastSuccessAt) return () => false;
  const previousWasComplete = previous.syncedAt === previous.sync.lastSuccessAt;
  const known = new Set(
    (previous.events ?? []).filter((e) => previousWasComplete || !e.isNew).map((e) => e.id)
  );
  return (id) => !known.has(id);
}

export async function runSync({
  token,
  previous = null,
  fetchImpl = globalThis.fetch,
  delayMs = 700,
  onProgress,
  signal,
  playerName,
  now = () => new Date()
}) {
  const previousEvents = previous?.events ?? [];
  const previousById = new Map(previousEvents.map((e) => [e.id, e]));
  const settledBefore = dayFrom(now(), -SETTLED_AFTER_DAYS);
  const lastDay = dayFrom(now(), 1);
  const reusable = new Map(
    previousEvents
      .filter((e) => e.rounds?.length > 0 && (e.rank != null || e.date < settledBefore))
      .map((e) => [e.id, e])
  );
  // Older events with no rounds: keeping their ids avoids requesting them on every sync.
  const emptyIds = new Set(previous?.emptyIds ?? []);
  const isNew = newnessCheck(previous);
  let skipped = 0;
  let succeeded = false;
  const pace = pacer(delayMs, signal);
  const played = [];
  const processed = new Set();
  let candidates = null;

  const report = () => onProgress?.({ done: processed.size, total: candidates?.length ?? 0 });

  const storedRecap = () => ({
    syncedAt: previous?.syncedAt ?? null,
    events: previous?.events ?? []
  });

  const mergedRecap = (at) => {
    const candidateIds = new Set(candidates.map((c) => c.id));
    const kept = previousEvents.filter((e) => candidateIds.has(e.id) && !processed.has(e.id));
    return {
      syncedAt: at,
      events: [...played, ...kept].map((e) => ({ ...e, isNew: isNew(e.id) })).sort(byDate)
    };
  };

  const build = (outcome, error) => {
    const at = now().toISOString();
    const base = {
      version: RECAP_VERSION,
      playerName: playerName ?? previous?.playerName ?? null,
      emptyIds: [...emptyIds]
    };
    const counts = { done: processed.size, total: candidates?.length ?? 0, skipped };
    if (outcome === 'complete') {
      const events = played.map((e) => ({ ...e, isNew: isNew(e.id) })).sort(byDate);
      return {
        ...base,
        syncedAt: at,
        events,
        sync: { state: 'idle', ...counts, error: null, lastSuccessAt: at, keptCount: events.length }
      };
    }
    const merged = processed.size > 0 ? mergedRecap(at) : null;
    const partial = merged?.events.length > 0 ? merged : storedRecap();
    const kind = error?.kind ?? 'unknown';
    const state =
      outcome === 'stopped'
        ? 'idle'
        : kind === 'signed_out' && processed.size === 0
          ? 'signed_out'
          : 'failed';
    return {
      ...base,
      ...partial,
      sync: {
        state,
        ...counts,
        error: outcome === 'stopped' ? null : { kind, at },
        lastSuccessAt: previous?.sync?.lastSuccessAt ?? null,
        keptCount: partial.events.length
      }
    };
  };

  try {
    const listed = await listMyEvents(token, { fetchImpl, signal, beforeRequest: pace });
    candidates = uniqueById(
      listed
        .filter(isObject)
        .map(recapCandidate)
        .filter((e) => e && e.date <= lastDay)
    )
      .sort(byDate)
      .reverse();
    report();
    for (const candidate of candidates) {
      if (signal?.aborted) throw stopReason(signal);
      let history = reusable.get(candidate.id);
      if (history) succeeded = true;
      else if (!emptyIds.has(candidate.id)) {
        await pace();
        try {
          history = await getHistory(token, candidate.id, { fetchImpl, signal });
          succeeded = true;
        } catch (error) {
          if (signal?.aborted || !isEventProblem(error)) throw error;
          skipped += 1;
          if (!succeeded && skipped >= MAX_FAILURES_WITHOUT_SUCCESS) throw error;
          history = previousById.get(candidate.id);
        }
        if (history?.rounds.length === 0 && candidate.date < settledBefore) emptyIds.add(candidate.id);
      }
      if (history?.rounds.length > 0) {
        played.push({ ...candidate, rank: history.rank, rounds: [...history.rounds] });
      }
      processed.add(candidate.id);
      report();
    }
    return build('complete');
  } catch (error) {
    if (signal?.aborted) return build('stopped');
    return build('failed', error);
  }
}
