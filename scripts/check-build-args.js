// CI check: every REACT_APP_* variable a React client uses must reach its image
// build, i.e. be an ARG in its Dockerfile and a build arg in compose.yaml.
// CRA inlines these at build time; a missing one silently becomes "undefined"
// in the bundle (the frontend's signup link once pointed at "undefined/register").
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const compose = fs.readFileSync(path.join(root, "compose.yaml"), "utf8");

function files(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "node_modules" ? [] : files(p);
    return /\.(jsx?|html)$/.test(e.name) ? [p] : [];
  });
}

function composeBuildArgs(service) {
  const start = compose.indexOf(`\n  ${service}:\n`);
  const rest = compose.slice(start + 1);
  const next = rest.slice(3).search(/\n  [a-z][a-z-]*:\n/);
  const block = next === -1 ? rest : rest.slice(0, next + 3);
  const args = block.match(/\n      args:\n((?:        - .*\n)+)/);
  return new Set(args ? [...args[1].matchAll(/- (REACT_APP_[A-Z_]+)/g)].map((m) => m[1]) : []);
}

let failed = false;
for (const app of ["frontend", "account", "admin"]) {
  const used = new Set();
  for (const f of [...files(path.join(root, app, "src")), ...files(path.join(root, app, "public"))]) {
    for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:process\.env\.|%)(REACT_APP_[A-Z_]+)/g)) used.add(m[1]);
  }
  const dockerfile = fs.readFileSync(path.join(root, app, "Dockerfile"), "utf8");
  const declared = new Set([...dockerfile.matchAll(/^ARG (REACT_APP_[A-Z_]+)/gm)].map((m) => m[1]));
  const passed = composeBuildArgs(app);
  let appOk = true;
  for (const v of [...used].sort()) {
    const problems = [];
    if (!declared.has(v)) problems.push(`no "ARG ${v}" in ${app}/Dockerfile`);
    if (!passed.has(v)) problems.push(`not in ${app}'s build args in compose.yaml`);
    if (problems.length) {
      failed = true;
      appOk = false;
      console.error(`${app}: uses ${v} but ${problems.join(" and ")}`);
    }
  }
  if (appOk) console.log(`${app}: all ${used.size} REACT_APP_* variables reach the image build`);
}
process.exit(failed ? 1 : 0);
