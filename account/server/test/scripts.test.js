require("./helpers");

const test = require("node:test");
const assert = require("node:assert");
const { start } = require("./helpers");
const { resendConfirmations } = require("../scripts/resend-confirmations");
const { cleanContacts } = require("../scripts/clean-contacts");
const { parseArgs } = require("../scripts/args");

const log = () => {};
let t;
test.before(async () => { t = await start(); });
test.after(async () => { await t.stop(); });
test.beforeEach(async () => { await t.User.deleteMany({}); t.mailer.sent.length = 0; t.mailer.fail = false; });

const makeUser = (n, over = {}) => t.User.create({
  firstName: "Al", lastName: "Jones", screenName: "al" + n, location: "Ohio",
  email: `al${n}@x.com`, password: "password1", ...over,
});
const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
const resend = (over) => resendConfirmations({ since, delayMs: 0, log, ...over });
const recipients = () => t.mailer.sent.map((m) => m.Messages[0].To[0].Email);

test("resend: dry run sends nothing", async () => {
  await makeUser(1);
  assert.strictEqual((await resend()).waiting, 1);
  assert.strictEqual(t.mailer.sent.length, 0);
});

test("resend: skips confirmed, already-sent and older accounts", async () => {
  await makeUser(1);
  await makeUser(2, { confirmEmail: true });
  await makeUser(3, { confirmEmailTTL: new Date() });
  const { Types } = require("mongoose");
  await makeUser(4, { _id: Types.ObjectId.createFromTime(since.getTime() / 1000 - 60) });
  await resend({ apply: true });
  assert.deepStrictEqual(recipients(), ["al1@x.com"]);
});

test("resend: batches continue without repeating anyone", async () => {
  for (const n of [1, 2, 3]) await makeUser(n);
  await resend({ apply: true, limit: 2 });
  await resend({ apply: true, limit: 2 });
  await resend({ apply: true, limit: 2 });
  assert.deepStrictEqual(recipients().sort(), ["al1@x.com", "al2@x.com", "al3@x.com"]);
});

test("resend: stops after 3 straight failures and leaves everyone waiting", async () => {
  for (const n of [1, 2, 3, 4, 5]) await makeUser(n);
  t.mailer.fail = true;
  const orig = console.error; console.error = () => {};
  let r;
  try { r = await resend({ apply: true }); } finally { console.error = orig; }
  assert.strictEqual(r.failed, 3);
  assert.strictEqual(r.stopped, true);
  assert.strictEqual((await resend()).waiting, 5);
});

// Fake Mailjet API: serves contacts and lists, and records deletions.
const fakeMailjet = ({ contacts, lists = [], members = {}, deleteStatus = 200 }) => {
  const deleted = [];
  const fetch = async (url, { method }) => {
    const { pathname, searchParams: q } = new URL(url);
    if (method === "DELETE") {
      deleted.push(Number(pathname.split("/").pop()));
      return new Response("", { status: deleteStatus });
    }
    const rows = {
      "/v3/REST/contact": contacts,
      "/v3/REST/contactslist": lists,
      "/v3/REST/listrecipient": members[q.get("ContactsList")],
    }[pathname];
    if (!rows) return new Response("", { status: 500 });
    const offset = Number(q.get("Offset"));
    return Response.json({ Data: rows.slice(offset, offset + Number(q.get("Limit"))) });
  };
  return { fetch, deleted };
};
const contact = (ID, over = {}) => ({
  ID, CreatedAt: "2026-01-01T00:00:00Z", UnsubscribedAt: "", IsSpamComplaining: false, IsExcludedFromCampaigns: false, ...over,
});
const clean = (fetch, over) => cleanContacts({ key: "k", secret: "s", fetch, delayMs: 0, retryMs: 0, now: Date.parse("2026-12-31T00:00:00Z"), log, ...over });
const list = { ID: 9, Name: "Contributors", SubscriberCount: 1, IsDeleted: false };

test("clean: deletes only old contacts that nothing protects", async () => {
  const m = fakeMailjet({
    contacts: [
      contact(1), contact(2), contact(3, { CreatedAt: "2026-12-30T00:00:00Z" }),
      contact(4, { UnsubscribedAt: "2026-02-01T00:00:00Z" }), contact(5, { IsSpamComplaining: true }),
      contact(6, { IsExcludedFromCampaigns: true }),
    ],
    lists: [list], members: { 9: [{ ContactID: 2 }] },
  });
  assert.strictEqual((await clean(m.fetch)).targets, 1);
  assert.deepStrictEqual(m.deleted, []);
  assert.strictEqual((await clean(m.fetch, { apply: true })).deleted, 1);
  assert.deepStrictEqual(m.deleted, [1]);
});

test("clean: reads every page", async () => {
  const m = fakeMailjet({ contacts: Array.from({ length: 1003 }, (_, i) => contact(i + 1)) });
  assert.strictEqual((await clean(m.fetch)).targets, 1003);
});

test("clean: deletes nothing if a list can't be read in full", async () => {
  for (const members of [{}, { 9: [] }]) {
    const m = fakeMailjet({ contacts: [contact(1)], lists: [list], members });
    await assert.rejects(clean(m.fetch, { apply: true }));
    assert.deepStrictEqual(m.deleted, []);
  }
});

test("clean: stops after 5 straight failures", async () => {
  const m = fakeMailjet({ contacts: Array.from({ length: 9 }, (_, i) => contact(i + 1)), deleteStatus: 500 });
  assert.strictEqual((await clean(m.fetch, { apply: true })).failed, 5);
});

test("arguments are checked", () => {
  const spec = { since: "date", limit: "number", apply: "flag" };
  assert.deepStrictEqual(parseArgs(["--since", "2026-12-11", "--limit", "5", "--apply"], spec),
    { since: new Date("2026-12-11T00:00:00Z"), limit: 5, apply: true });
  for (const bad of [["--aply"], ["--limit", "0"], ["--limit"], ["--since", "2026-02-31"], ["apply"]]) {
    assert.throws(() => parseArgs(bad, spec));
  }
});
