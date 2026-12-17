import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { readFile, cp, rm } from "node:fs/promises";
import { privateResourceDirs, validateBasePath } from "./scripts/deployment.mjs";

const base = validateBasePath(process.env.VITE_BASE_PATH || "/");
const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig(({ mode }) => {
  const members = mode === "members";
  const edition = members ? "members" : "public";
  return {
    base,
    publicDir: members ? false : "public",
    build: { outDir: members ? "members-build/dist" : "dist" },
    resolve: { alias: { "#course-edition": fromRoot('./src/editions/' + edition + '.mjs') } },
    plugins: [
      react(),
      {
        name: "deployment-manifest",
        async generateBundle(_, bundle) {
          if (members) {
            for (const chunk of Object.values(bundle)) {
              if (chunk.type === "chunk" && Object.keys(chunk.modules).some(id => /\/data\/(courseData|learningContent)\.mjs$/.test(id)))
                this.error("会员前端引用了完整课程模块。");
            }
            this.emitFile({ type: "asset", fileName: "favicon.svg", source: await readFile(fromRoot("./public/favicon.svg")) });
          }
          this.emitFile({ type: "asset", fileName: "deployment.json", source: JSON.stringify(members ? { version: 1, base, access: "members" } : { version: 1, base }) });
        },
        async writeBundle() {
          if (!members) return;
          const privateDir = fromRoot("./members-build/private-content/");
          await rm(privateDir, { recursive: true, force: true });
          for (const name of privateResourceDirs)
            await cp(fromRoot("./public/" + name), privateDir + name, { recursive: true });
        },
      },
    ],
    test: {
      include: ["src/**/*.test.{js,jsx}"], environment: "jsdom", globals: true,
      setupFiles: "./src/test/setup.js",
    },
    server: { host: "127.0.0.1", port: 5173, strictPort: true },
    preview: { host: "127.0.0.1", port: 4173, strictPort: true },
  };
});
