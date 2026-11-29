// MongoDB connection settings and a connect-with-retry shared by the servers.

// The scanner database URL, from MONGO_HOST / MONGO_PORT / MONGO_USER /
// MONGO_PASSWORD. MONGO_NODE_DRIVER_HOST / _PORT are still honoured (the upload
// path and the frontend server used those names); both default to mongo:27017.
function mongoUrl(env = process.env, { log = true } = {}) {
  const host = env.MONGO_HOST || env.MONGO_NODE_DRIVER_HOST || "mongo";
  const port = env.MONGO_PORT || env.MONGO_NODE_DRIVER_PORT || 27017;
  const user = env.MONGO_USER;
  const password = env.MONGO_PASSWORD;
  if (user && password) {
    if (log) console.log("Using authentication for MongoDB - user: " + user);
    return `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/scanner`;
  }
  return `mongodb://${host}:${port}/scanner`;
}

// Session cookie signing secret. SESSION_SECRET overrides the historical
// default; changing it signs everyone out once.
function sessionSecret(env = process.env) {
  return env.SESSION_SECRET || "letthisbeyoursecret";
}

const DEFAULT_OPTIONS = {
  // Indexes are created by mongo/db.sh, not by Mongoose at startup (an index
  // added to a model would otherwise start a build on 80M+ calls at deploy).
  autoIndex: false,
};

// Open a mongoose Connection, retrying until the first connect succeeds. The
// servers log and keep running on an unhandled rejection, so without this a
// failed first connect would leave them up with no database.
//
// Only the first connect is retried. After that the MongoDB driver reconnects
// by itself when Mongo comes back (Mongoose logs "reconnected"). Calling
// openUri() again after a disconnect starts a second MongoClient without
// closing the first, and both keep reconnecting: every Mongo restart used to
// double the clients, until the backend ran out of local ports and memory.
//
// `open(url, opts)` makes one attempt; listeners are registered once per connection.
function openWithRetry(connection, open, url, options = {}, { retryMs = 5000, name = "mongo" } = {}) {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  if (!connection.__openmhzRetry) {
    connection.__openmhzRetry = true;
    connection.on("connecting", () => console.log(`[${name}] Mongoose is connecting`));
    connection.on("connected", () => console.log(`[${name}] Mongoose is connected`));
    connection.on("reconnected", () => console.log(`[${name}] Mongoose reconnected`));
    connection.on("disconnecting", () => console.log(`[${name}] Mongoose is disconnecting`));
    connection.on("disconnected", () => console.log(`[${name}] Mongoose disconnected; the driver will reconnect`));
    connection.on("error", (err) => console.error(`[${name}] Mongoose error: ${err}`));
  }

  let attempting = false;
  const attempt = async () => {
    if (attempting || connection.readyState === 1 || connection.readyState === 2) return;
    attempting = true;
    try {
      await open(url, opts);
    } catch (err) {
      console.error(`[${name}] Mongo connect failed, retrying in ${retryMs / 1000}s: ${(err && err.message) || err}`);
      // Drop the failed client so the next attempt doesn't leave it behind.
      try { await connection.close(true); } catch (closeErr) { /* nothing to close */ }
      setTimeout(attempt, retryMs);
    } finally {
      attempting = false;
    }
  };

  attempt();
  return attempt;
}

// mongoose's default connection (mongoose.connect), as the three servers use it.
function connectWithRetry(mongoose, url, options = {}, settings = {}) {
  return openWithRetry(mongoose.connection, (u, o) => mongoose.connect(u, o), url, options, settings);
}

// A separate connection (mongoose.createConnection()), e.g. the backend's upload pools.
function createConnectionWithRetry(mongoose, url, options = {}, settings = {}) {
  const connection = mongoose.createConnection();
  openWithRetry(connection, (u, o) => connection.openUri(u, o), url, options, settings);
  return connection;
}

module.exports = { mongoUrl, sessionSecret, connectWithRetry, createConnectionWithRetry, DEFAULT_OPTIONS };
