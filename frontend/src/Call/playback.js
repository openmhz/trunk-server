// Pure helpers for the playback queue, kept free of React so they can be unit tested.

// Extra time, on top of a call's length, allowed before an unresponsive call is treated as failed.
export const WATCHDOG_GRACE_MS = 10000;

// The call list is ordered newest first, so the "next" call to play is the next
// newer one: the closest lower index that has not already failed. Calls that were
// already played are played again, so going back to re-listen to a stretch works.
// Returns the id, or null when there is nothing left to play.
export function getNextPlayableId(ids, entities, currentId) {
  if (!ids || !entities) return null;
  const currentIndex = ids.indexOf(currentId);
  if (currentIndex <= 0) return null;
  for (let i = currentIndex - 1; i >= 0; i--) {
    const call = entities[ids[i]];
    if (call && !call.failed) return ids[i];
  }
  return null;
}

// True when a call that arrived live started before `refCall` (the call being listened
// to). Calls are uploaded when they end, so a long call can show up after shorter,
// newer ones have already played; walking newer from the current call would skip it.
export function isLateArrival(call, refCall) {
  if (!call || !refCall || call._id === refCall._id) return false;
  return call.time.localeCompare(refCall.time) < 0;
}

const isWaiting = (call) => call && !call.played && !call.failed;

// The late call to play first: the one that started earliest, among those not yet played.
export function getNextLateId(lateIds, entities) {
  if (!lateIds || !entities) return null;
  let best = null;
  for (const id of lateIds) {
    const call = entities[id];
    if (!isWaiting(call)) continue;
    if (!best || call.time.localeCompare(entities[best].time) < 0) best = id;
  }
  return best;
}

// The late calls that are still waiting to be played.
export function pendingLateIds(lateIds, entities) {
  if (!lateIds || !entities) return [];
  return lateIds.filter((id) => isWaiting(entities[id]));
}

// What autoplay plays after `currentId` ends or fails.
// Late calls come first, earliest first. `resumeId` remembers the call that was being
// listened to when the first late call cut in, so once the late calls are done
// autoplay carries on from there rather than replaying what came after the late call.
// Returns { nextId, resumeId }: the call to play (or null) and the resume point to keep.
export function planNext({ ids, entities, currentId, lateIds, resumeId }) {
  const lateId = getNextLateId(lateIds, entities);
  if (lateId) return { nextId: lateId, resumeId: resumeId || currentId };
  const from = (resumeId && ids && ids.includes(resumeId)) ? resumeId : currentId;
  return { nextId: getNextPlayableId(ids, entities, from), resumeId: null };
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
