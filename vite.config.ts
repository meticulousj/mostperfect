import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// Lovable serves /__l5e assets from its own host; mirror that in the dev server
// so CDN-hosted media (e.g. the explainer video) plays in local preview too.
const previewHost = process.env.LOVABLE_PREVIEW_HOST;

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    proxy: previewHost
      ? {
          "/__l5e": {
            target: `https://${previewHost}`,
            changeOrigin: true,
            secure: true,
          },
        }
      : undefined,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));
