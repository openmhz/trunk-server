// Pure helpers for the playback queue, kept free of React so they can be unit tested.

// Extra time, on top of a call's length, allowed before an unresponsive call is treated as failed.
export const WATCHDOG_GRACE_MS = 10000;

const isPlayable = (call) => call && !call.played && !call.failed;

// The call list is ordered newest first, so the "next" call to play is the next
// newer one: the closest lower index that has not already been played or failed.
// Returns the id, or null when there is nothing left to play.
export function getNextPlayableId(ids, entities, currentId) {
  if (!ids || !entities) return null;
  const currentIndex = ids.indexOf(currentId);
  if (currentIndex <= 0) return null;
  for (let i = currentIndex - 1; i >= 0; i--) {
    if (isPlayable(entities[ids[i]])) return ids[i];
  }
  return null;
}

// True when a call that arrived live started before the call that is playing. Calls are
// uploaded when they end, so a long call can show up after shorter, newer ones have
// already played; walking newer from the current call would never reach it.
export function isLateArrival(call, currentCall) {
  if (!call || !currentCall || call._id === currentCall._id) return false;
  return call.time.localeCompare(currentCall.time) < 0;
}

// The late call to play first: the one that started earliest, among those not yet played.
export function getNextLateId(lateIds, entities) {
  if (!lateIds || !entities) return null;
  let best = null;
  for (const id of lateIds) {
    const call = entities[id];
    if (!isPlayable(call)) continue;
    if (!best || call.time.localeCompare(entities[best].time) < 0) best = id;
  }
  return best;
}

// The late calls that are still waiting to be played.
export function pendingLateIds(lateIds, entities) {
  if (!lateIds || !entities) return [];
  return lateIds.filter((id) => isPlayable(entities[id]));
}

// What to play after `currentId` ends or fails: queued late calls first, then the next newer call.
export function getNextCallId({ ids, entities, currentId, lateIds }) {
  return getNextLateId(lateIds, entities) || getNextPlayableId(ids, entities, currentId);
}

// True when a call that should be playing has made no progress for longer than its
// length plus the grace period. `startedAt` is when it was started, `lastProgressAt`
// the last time audio advanced (0 when it never did); both are epoch milliseconds.
export function isPlaybackStalled({ isPlaying, startedAt, lastProgressAt, now, lengthSec }) {
  if (!isPlaying) return false;
  const since = Math.max(startedAt || 0, lastProgressAt || 0);
  if (!since) return false;
  const allowedMs = (Number(lengthSec) || 0) * 1000 + WATCHDOG_GRACE_MS;
  return (now - since) > allowedMs;
}

// What to do when a call has failed or finished: play the next call, or stop.
export function nextAfterFailure({ autoPlay, ids, entities, failedId, lateIds }) {
  if (!autoPlay) return null;
  return getNextCallId({ ids, entities, currentId: failedId, lateIds });
}
