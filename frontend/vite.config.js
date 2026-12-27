import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { readFileSync } from "node:fs";
import { visualizer } from "rollup-plugin-visualizer";

const appVersionMeta = JSON.parse(
  readFileSync(new URL("./version.json", import.meta.url), "utf8"),
);

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return {
    define: {
      "import.meta.env.VITE_APP_VERSION": JSON.stringify(
        `${appVersionMeta.major}.${appVersionMeta.medium}.${appVersionMeta.minor}`,
      ),
      "import.meta.env.VITE_APP_BUILD": JSON.stringify(
        String(appVersionMeta.build),
      ),
      "import.meta.env.VITE_APP_BUILT_AT": JSON.stringify(
        appVersionMeta.builtAt || "dev",
      ),
    },
    resolve: {
      alias: [
        {
          // "@": path.resolve(__dirname, "./src"),
          find: "@",
          replacement: path.resolve(__dirname, "./src"),
        },
      ],
    },

    plugins: [
      react(),
      {
        name: "app-version-manifest",
        generateBundle() {
          this.emitFile({
            type: "asset",
            fileName: "version.json",
            source: JSON.stringify(appVersionMeta),
          });
        },
      },
      ...(mode === "analyze"
        ? [
            visualizer({
              filename: "stats.html",
              gzipSize: true,
              brotliSize: true,
              open: false,
            }),
          ]
        : []),
    ],
    test: {
      environment: "jsdom",
      setupFiles: "./src/test/setup.js",
    },
    server: {
      proxy: {
        "/api": "http://localhost:5000/", // the address that u serve in the backend
      },
    },
  };
});
