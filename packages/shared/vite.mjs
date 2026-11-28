// Vite settings shared by the three React clients (frontend, account, admin),
// which moved from Create React App. Each app's vite.config.mjs calls this.
//
// It keeps what CRA gave them, so the code, the Dockerfiles and compose didn't
// have to change:
//   - process.env.REACT_APP_* is substituted at build time from the
//     environment (the Dockerfile's build args) or a .env file;
//   - %REACT_APP_*% in index.html is replaced too, with "" when unset (Vite
//     would leave an unset one in the page as literal text);
//   - the build goes to build/ and the dev server runs on port 3000.
// `npm run build` sets NODE_ENV=production in each app's package.json, as CRA
// always did; otherwise Vite takes NODE_ENV from the environment, and the test
// stack's "test" produces a development build.
//
// minifyCss: apps still on Semantic UI leave it off (see below); an app that
// has moved to Mantine turns it on.
//
// vite and @vitejs/plugin-react are passed in: they are each app's own
// devDependencies, and this package has no dependencies of its own.

const PREFIX = "REACT_APP_";

export function reactAppConfig({ react, loadEnv, mode, root = process.cwd(), minifyCss = false }) {
  const env = { ...loadEnv(mode, root, PREFIX) };
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith(PREFIX)) env[key] = value;
  }

  return {
    plugins: [react(), reactAppHtml(env)],
    envPrefix: ["VITE_", PREFIX],
    define: Object.fromEntries(
      Object.entries(env).map(([key, value]) => [`process.env.${key}`, JSON.stringify(value)])
    ),
    build: {
      // Where each Dockerfile copies the client from.
      outDir: "build",
      // Semantic UI's stylesheet has a selector the CSS minifier rejects
      // (":after .header"). It ships minified already, and our own CSS is small.
      cssMinify: minifyCss,
    },
    server: {
      // The port `npm start` used with Create React App.
      port: 3000,
      host: true,
    },
  };
}

// Replaces %REACT_APP_*% in index.html, using "" for unset values like CRA.
function reactAppHtml(env) {
  return {
    name: "openmhz-react-app-html",
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.replace(/%(REACT_APP_[A-Z0-9_]+)%/g, (_, key) => env[key] ?? ""),
    },
  };
}
