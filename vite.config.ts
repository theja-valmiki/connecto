import path from "node:path";
import process from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@components": path.resolve(import.meta.dirname, "src/components"),
      "@features": path.resolve(import.meta.dirname, "src/features"),
      "@layouts": path.resolve(import.meta.dirname, "src/layouts"),
      "@hooks": path.resolve(import.meta.dirname, "src/hooks"),
      "@stores": path.resolve(import.meta.dirname, "src/stores"),
      "@services": path.resolve(import.meta.dirname, "src/services"),
      "@types": path.resolve(import.meta.dirname, "src/types"),
      "@themes": path.resolve(import.meta.dirname, "src/themes"),
      "@utils": path.resolve(import.meta.dirname, "src/utils"),
    },
  },
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      ignored: ["**/src-tauri/**", "**/crates/**", "**/target/**"],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/@mui") || id.includes("node_modules/@emotion")) {
            return "vendor-mui";
          }
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/react-router")
          ) {
            return "vendor-react";
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    maxWorkers: 2,
    testTimeout: 15000,
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
  },
});
