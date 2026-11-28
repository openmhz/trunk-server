// Vite build for the frontend client. The settings it shares with the other two
// React clients are in packages/shared/vite.mjs.
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { reactAppConfig } from "@openmhz/shared/vite.mjs";

export default defineConfig(({ mode }) => ({
  ...reactAppConfig({ react, loadEnv, mode }),
  // The Jest-style unit tests (src/**/*.test.js) run under Vitest.
  test: {
    globals: true,
    environment: "jsdom",
  },
}));
