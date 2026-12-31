// Command-line helpers for the scripts in this folder.
function parseArgs(argv, spec) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i].replace(/^--/, "");
    const type = argv[i].startsWith("--") && Object.hasOwn(spec, name) ? spec[name] : null;
    if (!type) throw new Error("Unknown argument: " + argv[i]);
    if (type === "flag") { out[name] = true; continue; }
    const value = argv[++i];
    if (type === "number") {
      if (!/^[1-9]\d*$/.test(value || "")) throw new Error(`--${name} needs a whole number above 0`);
      out[name] = Number(value);
    } else {
      const date = new Date(value + "T00:00:00Z");
      if (!/^\d{4}-\d\d-\d\d$/.test(value || "") || isNaN(date) || date.toISOString().slice(0, 10) !== value) {
        throw new Error(`--${name} needs a date like 2026-12-11`);
      }
      out[name] = date;
    }
  }
  return out;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

module.exports = { parseArgs, sleep };
