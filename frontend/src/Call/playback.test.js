import {
  getNextPlayableId, getNextLateId, getNextCallId, isLateArrival, pendingLateIds,
  isPlaybackStalled, nextAfterFailure, WATCHDOG_GRACE_MS
} from './playback';

// newest first, as in the call list
const ids = ['c4', 'c3', 'c2', 'c1'];
const entities = {
  c4: { _id: 'c4', time: '2026-01-01T10:04:00.000Z' },
  c3: { _id: 'c3', time: '2026-01-01T10:03:00.000Z' },
  c2: { _id: 'c2', time: '2026-01-01T10:02:00.000Z' },
  c1: { _id: 'c1', time: '2026-01-01T10:01:00.000Z' },
};

describe('getNextPlayableId', () => {
  it('returns the next newer call', () => {
    expect(getNextPlayableId(ids, entities, 'c2')).toBe('c3');
  });

  it('skips calls that already failed', () => {
    const e = { ...entities, c3: { ...entities.c3, failed: true } };
    expect(getNextPlayableId(ids, e, 'c2')).toBe('c4');
  });

  it('skips calls that were already played', () => {
    const e = { ...entities, c3: { ...entities.c3, played: true } };
    expect(getNextPlayableId(ids, e, 'c2')).toBe('c4');
  });

  it('returns null at the newest call, when everything newer failed, or for an unknown call', () => {
    expect(getNextPlayableId(ids, entities, 'c4')).toBeNull();
    const e = { ...entities, c3: { ...entities.c3, failed: true }, c4: { ...entities.c4, failed: true } };
    expect(getNextPlayableId(ids, e, 'c2')).toBeNull();
    expect(getNextPlayableId(ids, entities, 'nope')).toBeNull();
  });
});

describe('isLateArrival', () => {
  it('is true only for a call that started before the one playing', () => {
    expect(isLateArrival(entities.c1, entities.c3)).toBe(true);
    expect(isLateArrival(entities.c4, entities.c3)).toBe(false);
    expect(isLateArrival(entities.c3, entities.c3)).toBe(false);
    expect(isLateArrival(entities.c1, false)).toBe(false);
  });
});

describe('getNextLateId', () => {
  it('picks the earliest-starting late call that has not played', () => {
    expect(getNextLateId(['c2', 'c1'], entities)).toBe('c1');
    const e = { ...entities, c1: { ...entities.c1, played: true } };
    expect(getNextLateId(['c2', 'c1'], e)).toBe('c2');
  });

  it('ignores failed, missing and empty entries', () => {
    const e = { ...entities, c1: { ...entities.c1, failed: true } };
    expect(getNextLateId(['c1', 'gone'], e)).toBeNull();
    expect(getNextLateId([], entities)).toBeNull();
    expect(getNextLateId(undefined, entities)).toBeNull();
  });
});

describe('pendingLateIds', () => {
  it('drops late calls that played, failed or left the list', () => {
    const e = { ...entities, c1: { ...entities.c1, played: true } };
    expect(pendingLateIds(['c1', 'c2', 'gone'], e)).toEqual(['c2']);
  });
});

describe('getNextCallId', () => {
  // c1 started first but arrived while c3 was playing; c2 and c3 have already played.
  const e = { ...entities, c2: { ...entities.c2, played: true }, c3: { ...entities.c3, played: true } };

  it('plays a late call before moving on to newer calls', () => {
    expect(getNextCallId({ ids, entities: e, currentId: 'c3', lateIds: ['c1'] })).toBe('c1');
  });

  it('after the late call, continues with the next unplayed newer call', () => {
    const after = { ...e, c1: { ...e.c1, played: true } };
    expect(getNextCallId({ ids, entities: after, currentId: 'c1', lateIds: ['c1'] })).toBe('c4');
  });

  it('falls back to the newer call when nothing is late', () => {
    expect(getNextCallId({ ids, entities, currentId: 'c2', lateIds: [] })).toBe('c3');
  });
});

describe('nextAfterFailure', () => {
  it('advances only when autoplay is on', () => {
    expect(nextAfterFailure({ autoPlay: true, ids, entities, failedId: 'c1' })).toBe('c2');
    expect(nextAfterFailure({ autoPlay: false, ids, entities, failedId: 'c1' })).toBeNull();
  });

  it('plays a late call first', () => {
    expect(nextAfterFailure({ autoPlay: true, ids, entities, failedId: 'c3', lateIds: ['c1'] })).toBe('c1');
  });
});

describe('isPlaybackStalled', () => {
  const base = { isPlaying: true, startedAt: 1000, lastProgressAt: 0, lengthSec: 20 };

  it('is not stalled within length + grace', () => {
    expect(isPlaybackStalled({ ...base, now: 1000 + 20000 + WATCHDOG_GRACE_MS })).toBe(false);
  });

  it('is stalled past length + grace with no progress', () => {
    expect(isPlaybackStalled({ ...base, now: 1000 + 20000 + WATCHDOG_GRACE_MS + 1 })).toBe(true);
  });

  it('counts recent progress as life', () => {
    expect(isPlaybackStalled({ ...base, lastProgressAt: 40000, now: 45000 })).toBe(false);
  });

  it('never stalls when not playing', () => {
    expect(isPlaybackStalled({ ...base, isPlaying: false, now: 10 ** 9 })).toBe(false);
  });
});
