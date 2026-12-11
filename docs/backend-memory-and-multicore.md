# OpenMHz backend: memory findings and multi-core proposal

As of 2026-11-28.

The backend's memory growth came from a Mongo reconnect leak, now fixed (PR #214). Two-thirds of its CPU goes to sending calls to listeners. The proposal is to make that cheaper with socket.io rooms (step 1), then spread it across cores with a Node cluster (step 2).

## Memory: what was found and fixed

PR #214 fixes the two leaks below and makes three related changes.

| Problem | Effect | Fix (PR #214) | Evidence |
| --- | --- | --- | --- |
| Every Mongo disconnect started a new MongoClient without closing the old one. The backend's two upload pools called `openUri()` again; the shared `connectWithRetry` (backend, account, admin) called `mongoose.connect()` again. | Each Mongo restart doubled the clients. Long-running backends ran out of local ports (`EADDRNOTAVAIL`) and then memory. | Retry only the first connect; after that the MongoDB driver reconnects by itself. | Test stack, 3 Mongo restarts: connections 66 → 79 → 137 → 247 before, 15 throughout after. Production held 100 connections after one restart. |
| The call player shared one wavesurfer `RegionsPlugin` across calls. wavesurfer's plugins never empty their subscription list. | A call page left open kept every call it played, with its decoded audio, alive in the listener's browser. | One plugin per call's WaveSurfer. PR #215 then replaced the player with one WaveSurfer for the page's lifetime and no plugins. | Chrome, 40 calls played: live AudioBuffers 2, 11, 20, 30, 40 before; 1 throughout after. After #215, 60 calls: 1 throughout, page heap 7–8 MB. |
| multer 1.4 (upload parsing) | Known leak from unclosed streams on aborted uploads, and crashes on malformed requests (CVE-2025-47935, CVE-2025-47944). | multer 2.5 in backend and admin. | 50 uploads aborted mid-file: no temp files left, backend stayed up. |

The three related changes:

- **Memory log.** The backend now logs `rss`, `heapUsed`, `external`, `arrayBuffers` and the socket count every 10 minutes. If memory still grows after the deploy, this shows whether it is JS heap (our code keeps objects) or native memory (Buffers, malloc).
- **No more `pid: host`.** It was on the backend since the first commit and nothing used it. It let the container see, and as root signal, every process on the server.
- **Leaked clients cleared.** Deploying the fix restarts the backend, which clears the clients production is carrying now. Before the fix it was at 573 MB and climbing about 55 MB an hour.

The fixed backend shows no other leak. A 45-minute soak on the test stack covered 13,240 uploads (all stored), 27,122 listener connections and 1.65 million calls delivered. Memory stayed between 113 and 128 MB, and Mongo connections between 23 and 24. An audit of account, admin and their session handling found no leaks.

Found in the audit, not changed:

- **Event packaging.** It reads every audio file of an event into memory and zips it on the main thread (adm-zip), up to 1,000 calls. This is a short memory spike and blocks live delivery while it runs. Streaming it, or running `zip` as a separate process, would fix both.
- **`POST /events` has no rate limit.** Worth adding with the planned nginx rate limits.
- **Malloc tuning, only if needed.** If the memory log shows native memory growing with a flat heap, set `MALLOC_ARENA_MAX=2` for the backend.

## Where the backend's CPU goes

Two-thirds of the backend's CPU time goes to sending calls to listeners. Uploads, Mongo and the HTTP API together take less than an eighth.

The profile was taken on the test stack: a 2-minute CPU profile of the backend under 1,000 listeners and 5 uploads a second, about 5,000 call deliveries a second. Each sample is charged to the work that caused it.

| Work | Share of busy CPU |
| --- | --- |
| Sending calls to listeners (socket.io, engine.io, ws) | 65% |
| Node internals with no library caller | 14% |
| Uploads (S3, upload parsing, handler) | 7% |
| Mongo driver | 5% |
| Node runtime work (I/O polling, timers) | 4% |
| Garbage collection | 4% |
| HTTP API (express) | under 1% |

Production: 8 cores, load average about 0.5 near the US evening peak. The backend is one Node process using 27–60% of one core, nginx about 10% and Mongo about 7%.

There is headroom today, but everything shares one event loop. A big incident brings more listeners and more uploads at once. Moving uploads to their own service would free only about 7%, so the proposal targets the delivery to listeners instead.

## Step 1: send calls through socket.io rooms

Encode each call once per upload instead of once per listener, without changing what listeners receive.

**Today.** `client_registry.js` keeps the listeners for each system. For every upload, `notify()` loops over that system's listeners, checks each one's filter and calls `socket.emit()` for it. socket.io then builds the packet again for every socket.

**Proposed.**

1. When a listener sends `start`, it joins rooms that match its filter:
   - **"all" filter:** `all:<system>`.
   - **Talkgroup or group filter:** `tg:<system>:<num>` for each talkgroup.
   - **Firehose:** `firehose`.
   - **Unit filter:** stays on the current per-listener path. It is rare.

   A new `start` or a `stop` leaves the old rooms first.
2. An upload sends once: `io.to(["all:<sys>", "tg:<sys>:<num>", "firehose"]).emit("new message", message)`. socket.io sends to each socket once even when it is in several of those rooms, and encodes the packet once.
3. The message and event names stay the same, so the web app and the iOS app need no change.
4. The registry stays for the listener counts (`/systems`, `/clients`).

**Testing.**

- Extend `client_registry.test.js`, which already compares the registry against the old matching rules, so the rooms version must deliver exactly the same calls to the same listeners. That includes talkgroup numbers sent as strings and as numbers; today's matching uses `==`.
- Then re-run the same CPU profile and soak.

**Ship only if** the profile shows a clear drop in the delivery share. Even if it doesn't, step 1 is still needed: rooms are what step 2's cluster adapter routes on.

## Step 2: run the backend as a Node cluster

Run several backend workers in the one backend container, one per core, using socket.io's own cluster support. This needs no new services and no nginx change.

```mermaid
flowchart LR
  L[Listeners<br/>web + iOS] --> N[nginx]
  R[Recorders<br/>uploads] --> N
  N --> P[Primary process<br/>port 3005<br/>@socket.io/sticky]
  P -- "same listener,<br/>same worker" --> W1[Worker 1<br/>owns stats + jobs]
  P --> W2[Worker 2]
  P --> W3[Worker 3]
  P --> W4[Worker 4]
  W1 <-. "cluster adapter<br/>(IPC)" .-> W2
  W2 <-.-> W3
  W3 <-.-> W4
  W1 & W2 & W3 & W4 --> M[(Mongo)]
  W1 & W2 & W3 & W4 --> S[(S3)]
```

**How it works.**

1. **Primary process.** It forks `BACKEND_WORKERS` workers and owns port 3005. With `@socket.io/sticky` it sends every request of one socket.io session to the same worker. This is needed because browsers start over HTTP polling before upgrading to a websocket. Other requests (uploads, API) are spread across workers.
2. **Workers.** Each runs today's backend. With `@socket.io/cluster-adapter`, an upload received by any worker calls `io.to(rooms).emit(...)`, and the adapter passes it over IPC to the other workers, which deliver it to their listeners. This uses the rooms from step 1.
3. **Single-owner duties move to worker 1.**
   - **Activity stats.** The per-talkgroup counts, uploads per minute and active systems are in memory and today see every upload. Other workers forward each call's stats to worker 1 (`io.serverSideEmit`). Worker 1 shares a snapshot every minute, so any worker can answer `/stats` and `/<system>/stats`.
   - **Listener counts.** Each worker shares its counts every ~10 s, so `/systems` and `/stats` add them up.
   - **Scheduled jobs.** The nightly cleanups, the stats shift and the system list reload run on worker 1 only.
4. **Mongo pools.** Each worker opens three pools (50 + 150 + 150 maximum today). Divide those by the worker count so the total stays where it is.

**What it costs.**

- **Dependencies.** Two small dependencies maintained by the socket.io project.
- **Memory.** About 120 MB per worker.
- **Worker crashes.** The primary starts a replacement, and that worker's listeners reconnect by themselves (the socket.io client does).
- **Deploys.** A container restart restarts all workers, as today.

**Considered and not chosen.** Several backend containers with the Redis adapter and nginx `hash` on `CF-Connecting-IP`. It does the same job, but adds a Redis service, an nginx change and a Cloudflare dependency for stickiness.

## Rollout, risks and decisions

1. **Deploy PR #214.** Then watch the backend memory log line and Mongo's connection count for a day. Both should stay flat, including after any Mongo restart.
2. **Step 1 on its own PR.**
   - Rooms, plus equivalence tests against the current matching rules.
   - Profile and soak results in the PR.
   - Deploy alone, in the quiet window (09:00–11:00 UTC).
3. **Step 2 behind `BACKEND_WORKERS`.**
   - The default of 1 runs exactly today's single process.
   - Deploy with 1, then set 2, then 4, one quiet window at a time.
   - Rollback is setting it back to 1.
4. **Watch after each change.**
   - Per-worker memory log lines.
   - CPU per core (`top`).
   - Listener counts on the home page.
   - Uploads arriving.

**Risks.**

- **Step 1:** a filter that matches differently from today, so a listener misses or gets extra calls. The equivalence tests are there for this.
- **Step 2:** stats or listener counts that only cover one worker, if a single-owner duty is missed. The mobile app's long-polling sessions also depend on stickiness, which `@socket.io/sticky` handles.

**Decisions needed.**

- Go ahead with step 1 now?
- For step 2, how many workers? 4 of the 8 cores leaves room for Mongo and nginx.
- Is adding `@socket.io/sticky` and `@socket.io/cluster-adapter` acceptable?
