import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolveBasePath } from "./basePath";

export default defineConfig({
  base: resolveBasePath(),
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.js",
  },
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
  },
});
