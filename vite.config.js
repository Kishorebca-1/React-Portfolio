import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fetchProjectPreviews } from "./api/previews.js";

function localPreviewApi(env) {
  return {
    name: "local-cloudinary-preview-api",
    configureServer(server) {
      server.middlewares.use("/api/previews", async (request, response) => {
        response.setHeader("Cache-Control", "no-store");
        if (request.method !== "GET") {
          response.setHeader("Allow", "GET");
          response.statusCode = 405;
          response.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        try {
          const previews = await fetchProjectPreviews(env);
          response.setHeader("Content-Type", "application/json");
          response.statusCode = 200;
          response.end(JSON.stringify({ previews }));
        } catch (error) {
          response.setHeader("Content-Type", "application/json");
          response.statusCode = error.statusCode || 502;
          response.end(JSON.stringify({
            error: error.statusCode === 503
              ? "Preview service is not configured"
              : "Unable to fetch project previews",
          }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), localPreviewApi(env)],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return;
            if (id.includes("three")) return "vendor-three";
            if (id.includes("framer-motion") || id.includes("/motion/") || id.includes("\\motion\\")) {
              return "vendor-motion";
            }
            if (id.includes("lucide-react")) return "vendor-lucide";
          },
        },
      },
    },
  };
});
