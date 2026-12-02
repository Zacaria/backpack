import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./web/src", import.meta.url)) } },
  build: { outDir: "dist" },
  server: {
    proxy: Object.fromEntries(
      ["/api", "/mcp", "/oauth", "/.well-known"].map((path) => [path, "http://localhost:8787"]),
    ),
  },
});
