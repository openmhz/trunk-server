// Delete Mailjet contacts we don't need. Mailjet saves everyone the site emails
// as a contact, and blocks all sending when a free account passes 1,000 (this
// stopped every email from 2026-12-11). Run it with ops/mail.sh.
//
// Kept: anyone on a contact list, anyone who unsubscribed, complained or was
// excluded, and anyone added in the last few days. Deleting a contact is
// permanent, but doesn't touch their OpenMHz account or stop us emailing them.
const { parseArgs, sleep } = require("./args");

const API = "https://api.mailjet.com";
const PAGE = 1000;
const CONTACT_LIMIT = 1000;
const MAX_CONSECUTIVE_FAILURES = 5;

function client({ key, secret, fetch, retryMs }) {
  const headers = { Authorization: "Basic " + Buffer.from(`${key}:${secret}`).toString("base64") };
  const call = async (method, path) => {
    for (let attempt = 1; ; attempt++) {
      const res = await fetch(API + path, { method, headers, signal: AbortSignal.timeout(30000) });
      if (res.status === 429 && attempt < 4) { await sleep(retryMs * attempt); continue; }
      if (!res.ok) throw new Error(`Mailjet ${method} ${path} returned ${res.status}`);
      return res;
    }
  };
  return {
    async all(resource, params = {}) {
      const rows = [];
      for (;;) {
        const query = new URLSearchParams({ ...params, Sort: "ID", Limit: PAGE, Offset: rows.length });
        const { Data } = await (await call("GET", `/v3/REST/${resource}?${query}`)).json();
        rows.push(...Data);
        if (Data.length < PAGE) return rows;
      }
    },
    remove: (id) => call("DELETE", `/v4/contacts/${id}`),
  };
}

async function cleanContacts({ key, secret, days = 7, apply = false, delayMs = 100, retryMs = 15000, fetch = globalThis.fetch, now = Date.now(), log = console.log }) {
  if (!key || !secret) throw new Error("MAILJET_KEY and MAILJET_SECRET must be set");
  const mailjet = client({ key, secret, fetch, retryMs });

  // Any failed or short read throws before anything is deleted.
  const listed = new Set();
  for (const list of (await mailjet.all("contactslist")).filter((l) => !l.IsDeleted)) {
    const members = await mailjet.all("listrecipient", { ContactsList: list.ID });
    if (members.length < list.SubscriberCount) {
      throw new Error(`List "${list.Name}" has ${list.SubscriberCount} subscribers but only ${members.length} were returned; nothing deleted`);
    }
    members.forEach((m) => listed.add(m.ContactID));
  }
  const contacts = await mailjet.all("contact");
  const cutoff = now - days * 24 * 60 * 60 * 1000;
  const targets = contacts.filter((c) =>
    !listed.has(c.ID) && !c.UnsubscribedAt && !c.IsSpamComplaining && !c.IsExcludedFromCampaigns &&
    new Date(c.CreatedAt).getTime() < cutoff);

  log(`${new Date(now).toISOString()} Mailjet contacts: ${contacts.length} of ${CONTACT_LIMIT}; on a list: ${listed.size}; to delete: ${targets.length}`);
  const result = { total: contacts.length, targets: targets.length, deleted: 0, failed: 0 };
  if (!apply) {
    log("Dry run: nothing deleted. Add --apply to delete them permanently.");
    return result;
  }

  let consecutive = 0;
  for (const contact of targets) {
    try {
      await mailjet.remove(contact.ID);
      result.deleted++;
      consecutive = 0;
    } catch (err) {
      result.failed++;
      log(err.message);
      if (++consecutive >= MAX_CONSECUTIVE_FAILURES) {
        log(`Stopping: ${consecutive} deletions in a row failed.`);
        break;
      }
    }
    await sleep(delayMs);
  }
  const left = contacts.length - result.deleted;
  log(`Deleted ${result.deleted}, failed ${result.failed}, contacts left: ${left}`);
  if (left > CONTACT_LIMIT * 0.8) log(`WARNING: still close to the ${CONTACT_LIMIT} contact limit`);
  return result;
}

async function main() {
  const args = parseArgs(process.argv.slice(2), { days: "number", apply: "flag" });
  const result = await cleanContacts({ key: process.env.MAILJET_KEY, secret: process.env.MAILJET_SECRET, ...args });
  if (result.failed) process.exitCode = 1;
}

if (require.main === module) {
  main().catch((err) => {
    console.error("clean-contacts failed: " + err.message + (err.cause ? ` (${err.cause.code || err.cause.message})` : ""));
    process.exit(1);
  });
}

module.exports = { cleanContacts };
