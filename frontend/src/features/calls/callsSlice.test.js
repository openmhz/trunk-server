import {
  callsReducer, addCall, playedCall, addStar, removeStar, getCalls, getOlderCalls, MAX_LIVE_CALLS,
  MAX_BROWSE_CALLS,
  dismissRecentStar,
} from './callsSlice';

const mkCall = (n, extra = {}) => ({
  _id: 'c' + String(n).padStart(5, '0'),
  // later n => newer time
  time: new Date(Date.UTC(2024, 0, 1) + n * 1000).toISOString(),
  len: 5,
  star: 0,
  ...extra,
});

const run = (state, ...actions) => actions.reduce((s, a) => callsReducer(s, a), state);

describe('callsSlice live cap', () => {
  it('caps live addCall at 500, keeping the newest', () => {
    let state = callsReducer(undefined, { type: '@@init' });
    for (let i = 1; i <= MAX_LIVE_CALLS + 20; i++) state = callsReducer(state, addCall(mkCall(i)));
    expect(state.data.ids).toHaveLength(MAX_LIVE_CALLS);
    expect(state.data.ids[0]).toBe(mkCall(MAX_LIVE_CALLS + 20)._id);
    expect(state.data.entities[mkCall(1)._id]).toBeUndefined();
    expect(state.data.entities[mkCall(21)._id]).toBeDefined();
  });

  it('never evicts a protected (selected/playing) call', () => {
    let state = callsReducer(undefined, { type: '@@init' });
    const protectedId = mkCall(1)._id;
    for (let i = 1; i <= MAX_LIVE_CALLS + 20; i++) state = callsReducer(state, addCall(mkCall(i), [protectedId]));
    expect(state.data.ids).toHaveLength(MAX_LIVE_CALLS);
    expect(state.data.entities[protectedId]).toBeDefined();
    // the oldest unprotected ones were dropped instead
    expect(state.data.entities[mkCall(2)._id]).toBeUndefined();
  });

  it('does not trim when older calls are paged in', () => {
    let state = callsReducer(undefined, { type: '@@init' });
    const calls = [];
    for (let i = 1; i <= MAX_LIVE_CALLS + 50; i++) calls.push(mkCall(i));
    state = run(state, getOlderCalls.fulfilled({ calls }, 'r', undefined));
    expect(state.data.ids).toHaveLength(MAX_LIVE_CALLS + 50);
  });

  // Listening live, then scrolling back: the next live calls must not drop what was loaded.
  const liveThenPagedBack = () => {
    let state = callsReducer(undefined, { type: '@@init' });
    for (let i = 1001; i <= 1000 + MAX_LIVE_CALLS; i++) state = callsReducer(state, addCall(mkCall(i)));
    const older = [];
    for (let i = 1; i <= 100; i++) older.push(mkCall(i));
    return callsReducer(state, getOlderCalls.fulfilled({ calls: older }, 'r', undefined));
  };

  it('keeps calls paged in from scrolling back when live calls arrive', () => {
    let state = liveThenPagedBack();
    for (let i = 2001; i <= 2010; i++) state = callsReducer(state, addCall(mkCall(i), [mkCall(50)._id]));
    expect(state.data.ids).toHaveLength(MAX_LIVE_CALLS + 100 + 10);
    expect(state.data.entities[mkCall(1)._id]).toBeDefined();
    expect(state.data.entities[mkCall(51)._id]).toBeDefined(); // the call after the playing one
  });

  it('still caps a list that was paged back, at the larger ceiling', () => {
    let state = liveThenPagedBack();
    // page back until the list is exactly at the ceiling, then a few live calls arrive
    const more = [];
    for (let i = 0; i < MAX_BROWSE_CALLS - (MAX_LIVE_CALLS + 100); i++) more.push(mkCall(10000 + i));
    state = callsReducer(state, getOlderCalls.fulfilled({ calls: more }, 'r', undefined));
    expect(state.data.ids).toHaveLength(MAX_BROWSE_CALLS);
    for (let i = 0; i < 5; i++) state = callsReducer(state, addCall(mkCall(20000 + i)));
    expect(state.data.ids).toHaveLength(MAX_BROWSE_CALLS);
    expect(state.data.entities[mkCall(1)._id]).toBeUndefined();
    expect(state.data.entities[mkCall(20004)._id]).toBeDefined();
  });

  it('goes back to the live cap after a full reload', () => {
    let state = liveThenPagedBack();
    const fresh = [];
    for (let i = 1; i <= MAX_LIVE_CALLS; i++) fresh.push(mkCall(5000 + i));
    state = run(state, getCalls.pending('r2', {}), getCalls.fulfilled({ calls: fresh }, 'r2', {}));
    state = callsReducer(state, addCall(mkCall(9000)));
    expect(state.data.ids).toHaveLength(MAX_LIVE_CALLS);
  });
});

describe('callsSlice stars', () => {
  it('merges the server star count without dropping client fields', () => {
    let state = callsReducer(undefined, { type: '@@init' });
    const call = mkCall(1, { star: 1 });
    state = run(state, addCall(call), playedCall(call._id));
    expect(state.data.entities[call._id].played).toBe(true);

    state = callsReducer(state, addStar.fulfilled({ call: { ...call, star: 2 } }, 'r', call._id));
    expect(state.data.entities[call._id].star).toBe(2);
    expect(state.data.entities[call._id].played).toBe(true);
    expect(state.starredByMe[call._id]).toBe(true);

    state = callsReducer(state, removeStar.fulfilled({ call: { ...call, star: 1 } }, 'r', call._id));
    expect(state.data.entities[call._id].star).toBe(1);
    expect(state.data.entities[call._id].played).toBe(true);
    expect(state.starredByMe[call._id]).toBeUndefined();
  });
});

describe('callsSlice failed fetch', () => {
  it('keeps the existing list and records an error', () => {
    let state = callsReducer(undefined, { type: '@@init' });
    state = run(state, addCall(mkCall(1)), addCall(mkCall(2)));
    state = callsReducer(state, getCalls.pending('req1', {}));
    expect(state.loading).toBe(true);
    state = callsReducer(state, getCalls.rejected(new Error('Server error 500 while loading calls'), 'req1', {}));
    expect(state.loading).toBe(false);
    expect(state.data.ids).toHaveLength(2);
    expect(state.error.message).toMatch(/500/);
    expect(state.error.source).toBe('getCalls');
  });

  it('clears the error after a successful fetch', () => {
    let state = callsReducer(undefined, { type: '@@init' });
    state = run(state,
      getCalls.pending('r1', {}),
      getCalls.rejected(new Error('boom'), 'r1', {}),
      getCalls.pending('r2', {}),
      getCalls.fulfilled({ calls: [mkCall(1)] }, 'r2', {}));
    expect(state.error).toBeNull();
    expect(state.data.ids).toHaveLength(1);
  });

  it('records the HTTP status and counts consecutive failures until a success', () => {
    const notFound = Object.assign(new Error('Server error 404 while loading calls'), { code: '404' });
    let state = callsReducer(undefined, { type: '@@init' });
    state = run(state, getCalls.pending('r1', {}), getCalls.rejected(notFound, 'r1', {}));
    expect(state.error.status).toBe(404);
    expect(state.failedLoads).toBe(1);
    state = run(state, getCalls.pending('r2', {}), getCalls.rejected(new Error('Network error'), 'r2', {}));
    expect(state.error.status).toBeNull();
    expect(state.failedLoads).toBe(2);
    state = run(state, getCalls.pending('r3', {}), getCalls.fulfilled({ calls: [] }, 'r3', {}));
    expect(state.failedLoads).toBe(0);
  });

  it('ignores a superseded getCalls response', () => {
    let state = callsReducer(undefined, { type: '@@init' });
    state = run(state,
      getCalls.pending('r1', {}),
      getCalls.pending('r2', {}),
      getCalls.fulfilled({ calls: [mkCall(1)] }, 'r1', {}));
    expect(state.data.ids).toHaveLength(0);
    expect(state.loading).toBe(true);
  });
});

describe('getCalls thunk response validation', () => {
  const origFetch = global.fetch;
  afterEach(() => { global.fetch = origFetch; });

  const dispatchWith = async (response) => {
    global.fetch = vi.fn().mockResolvedValue(response);
    const getState = () => ({
      callPlayer: { shortName: 'x', filterType: 0, filterTalkgroups: [] },
      calls: { oldestCallTime: 0, newestCallTime: 0 },
    });
    return getCalls({})(vi.fn(), getState, undefined);
  };

  it('rejects a 500 instead of throwing in the reducer', async () => {
    const result = await dispatchWith({ ok: false, status: 500, json: async () => ({ error: 'x' }) });
    expect(result.type).toBe(getCalls.rejected.type);
    expect(result.error.message).toMatch(/500/);
    expect(result.error.code).toBe('500');
  });

  it('rejects a 200 without a calls array', async () => {
    const result = await dispatchWith({ ok: true, status: 200, json: async () => ({}) });
    expect(result.type).toBe(getCalls.rejected.type);
  });

  it('fulfils a good response', async () => {
    const result = await dispatchWith({ ok: true, status: 200, json: async () => ({ calls: [] }) });
    expect(result.type).toBe(getCalls.fulfilled.type);
  });
});

describe('callsSlice recent star (undo)', () => {
  const call = mkCall(1, { talkgroupNum: 42 });
  const starred = (star) => addStar.fulfilled({ call: { ...call, star } }, 'r', call._id);
  const unstarred = (star) => removeStar.fulfilled({ call: { ...call, star } }, 'r', call._id);

  it('remembers the last call starred, with a new seq each time', () => {
    let state = run(callsReducer(undefined, { type: '@@init' }), addCall(call), starred(1));
    expect(state.recentStar).toMatchObject({ id: call._id, talkgroupNum: 42, time: call.time, seq: 1 });
    state = run(state, unstarred(0), starred(1));
    expect(state.recentStar.seq).toBe(1); // cleared by the unstar, so it starts again
    state = callsReducer(state, starred(2));
    expect(state.recentStar.seq).toBe(2);
  });

  it('is cleared by dismissing or by unstarring that call', () => {
    let state = run(callsReducer(undefined, { type: '@@init' }), addCall(call), starred(1));
    expect(callsReducer(state, dismissRecentStar()).recentStar).toBeNull();
    state = callsReducer(state, unstarred(0));
    expect(state.recentStar).toBeNull();
    expect(state.starredByMe[call._id]).toBeUndefined();
  });
});
