// Send the confirmation email to accounts that never got one (for example,
// because Mailjet was down when they signed up). Run it with ops/mail.sh.
//
// A successful send sets confirmEmailTTL and a failed one clears it, so
// "unconfirmed with no confirmEmailTTL" means no email ever went out. Accounts
// drop out of that set as they are sent to, so re-running never mails anyone
// twice and each run carries on where the last one stopped.
const mongoose = require("mongoose");
const { mongoUrl, DEFAULT_OPTIONS } = require("@openmhz/shared");
const User = require("../models/user");
const { handleSendConfirmEmail } = require("../controllers/users");
const { parseArgs, sleep } = require("./args");

const MAX_CONSECUTIVE_FAILURES = 3;

async function resendConfirmations({ since, limit = 25, delayMs = 2000, apply = false, log = console.log }) {
  const query = {
    _id: { $gte: mongoose.Types.ObjectId.createFromTime(since.getTime() / 1000) },
    confirmEmail: { $ne: true },
    confirmEmailTTL: null,
  };
  const waiting = await User.countDocuments(query);
  const batch = await User.find(query).sort({ _id: 1 }).limit(limit).select("_id");
  log(`${waiting} accounts created since ${since.toISOString().slice(0, 10)} were never sent a confirmation email; this batch: ${batch.length}`);
  const result = { waiting, sent: 0, failed: 0, stopped: false };
  if (!apply) {
    log("Dry run: nothing sent. Add --apply to send this batch.");
    return result;
  }

  let consecutive = 0;
  for (const [i, { _id }] of batch.entries()) {
    if (i > 0) await sleep(delayMs);
    // Look again: they may have used the resend button since the batch was read.
    const user = await User.findOne({ ...query, _id });
    if (!user) continue;
    try {
      await handleSendConfirmEmail(user);
      result.sent++;
      consecutive = 0;
    } catch (err) {
      result.failed++;
      if (++consecutive >= MAX_CONSECUTIVE_FAILURES) {
        result.stopped = true;
        log(`Stopping: ${consecutive} sends in a row failed. Check that this server can reach Mailjet.`);
        break;
      }
    }
  }
  log(`Sent ${result.sent}, failed ${result.failed}, still waiting ${await User.countDocuments(query)}`);
  return result;
}

async function main() {
  const args = parseArgs(process.argv.slice(2), { since: "date", limit: "number", apply: "flag" });
  if (!args.since) throw new Error("--since YYYY-MM-DD is required");
  await mongoose.connect(mongoUrl(), DEFAULT_OPTIONS);
  try {
    const result = await resendConfirmations(args);
    if (result.failed) process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  main().catch((err) => { console.error(err.message); process.exit(1); });
}

module.exports = { resendConfirmations };
