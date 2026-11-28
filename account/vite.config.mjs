// Vite build for the account client (replaces Create React App).
//
// The REACT_APP_* settings are still read from the environment at build time
// (the Dockerfile's build args), and the code still refers to them as
// process.env.REACT_APP_*, so nothing else had to change. index.html can use
// %REACT_APP_*% too.
//
// `npm run build` sets NODE_ENV=production (package.json), as Create React App
// always did: Vite otherwise takes NODE_ENV from the environment, and the test
// stack's "test" would produce a development build.
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), "REACT_APP_"), ...pick(process.env) };
  return {
    plugins: [react()],
    envPrefix: ["VITE_", "REACT_APP_"],
    define: Object.fromEntries(
      Object.entries(env).map(([k, v]) => [`process.env.${k}`, JSON.stringify(v)])
    ),
    build: {
      // Where the Dockerfile copies the client from.
      outDir: "build",
      // Semantic UI's stylesheet has a selector the CSS minifier rejects
      // (":after .header"). It ships minified already, and our own CSS is tiny.
      cssMinify: false,
    },
    server: {
      // The port `npm start` used with Create React App.
      port: 3000,
      host: true,
    },
  };
});

function pick(source) {
  return Object.fromEntries(Object.entries(source).filter(([k]) => k.startsWith("REACT_APP_")));
}
