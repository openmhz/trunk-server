import {
  getNextPlayableId, getNextLateId, planNext, isLateArrival, pendingLateIds,
  isPlaybackStalled, WATCHDOG_GRACE_MS
} from './playback';

// newest first, as in the call list
const ids = ['c4', 'c3', 'c2', 'c1'];
const entities = {
  c4: { _id: 'c4', time: '2026-01-01T10:04:00.000Z' },
  c3: { _id: 'c3', time: '2026-01-01T10:03:00.000Z' },
  c2: { _id: 'c2', time: '2026-01-01T10:02:00.000Z' },
  c1: { _id: 'c1', time: '2026-01-01T10:01:00.000Z' },
};
const played = (e, ...keys) => {
  const out = { ...e };
  keys.forEach((k) => { out[k] = { ...out[k], played: true }; });
  return out;
};

describe('getNextPlayableId', () => {
  it('returns the next newer call', () => {
    expect(getNextPlayableId(ids, entities, 'c2')).toBe('c3');
  });

  it('skips calls that already failed', () => {
    const e = { ...entities, c3: { ...entities.c3, failed: true } };
    expect(getNextPlayableId(ids, e, 'c2')).toBe('c4');
  });

  it('plays calls again when going back over ones already heard', () => {
    expect(getNextPlayableId(ids, played(entities, 'c2', 'c3', 'c4'), 'c1')).toBe('c2');
  });

  it('returns null at the newest call, when everything newer failed, or for an unknown call', () => {
    expect(getNextPlayableId(ids, entities, 'c4')).toBeNull();
    const e = { ...entities, c3: { ...entities.c3, failed: true }, c4: { ...entities.c4, failed: true } };
    expect(getNextPlayableId(ids, e, 'c2')).toBeNull();
    expect(getNextPlayableId(ids, entities, 'nope')).toBeNull();
  });
});

describe('isLateArrival', () => {
  it('is true only for a call that started before the reference call', () => {
    expect(isLateArrival(entities.c1, entities.c3)).toBe(true);
    expect(isLateArrival(entities.c4, entities.c3)).toBe(false);
    expect(isLateArrival(entities.c3, entities.c3)).toBe(false);
    expect(isLateArrival(entities.c1, false)).toBe(false);
  });
});

describe('getNextLateId', () => {
  it('picks the earliest-starting late call that has not played', () => {
    expect(getNextLateId(['c2', 'c1'], entities)).toBe('c1');
    expect(getNextLateId(['c2', 'c1'], played(entities, 'c1'))).toBe('c2');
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
    expect(pendingLateIds(['c1', 'c2', 'gone'], played(entities, 'c1'))).toEqual(['c2']);
  });
});

describe('planNext', () => {
  it('without late calls, plays the next newer call', () => {
    expect(planNext({ ids, entities, currentId: 'c2', lateIds: [], resumeId: null }))
      .toEqual({ nextId: 'c3', resumeId: null });
  });

  it('plays a late call first and remembers where to resume', () => {
    // c1 started first but arrived while c3 was playing
    const e = played(entities, 'c2', 'c3');
    expect(planNext({ ids, entities: e, currentId: 'c3', lateIds: ['c1'], resumeId: null }))
      .toEqual({ nextId: 'c1', resumeId: 'c3' });
  });

  it('after the late call, resumes after the call that was cut into, not after the late call', () => {
    const e = played(entities, 'c1', 'c2', 'c3');
    expect(planNext({ ids, entities: e, currentId: 'c1', lateIds: ['c1'], resumeId: 'c3' }))
      .toEqual({ nextId: 'c4', resumeId: null });
  });

  it('keeps the first resume point across several late calls', () => {
    const ids5 = ['c4', 'c3', 'c2', 'c1', 'c0'];
    const e = { ...played(entities, 'c3', 'c0'), c0: { _id: 'c0', time: '2026-01-01T10:00:00.000Z', played: true } };
    expect(planNext({ ids: ids5, entities: e, currentId: 'c0', lateIds: ['c0', 'c2'], resumeId: 'c3' }))
      .toEqual({ nextId: 'c2', resumeId: 'c3' });
  });

  it('falls back to the current call when the resume point has left the list', () => {
    expect(planNext({ ids, entities, currentId: 'c1', lateIds: [], resumeId: 'gone' }))
      .toEqual({ nextId: 'c2', resumeId: null });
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
