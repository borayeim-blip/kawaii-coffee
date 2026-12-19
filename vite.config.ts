import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ""); // reads PORT from .env so the proxy follows the server port
  return {
    plugins: [react()],
    server: { proxy: { "/api": `http://localhost:${env.PORT || 3001}` } },
  };
});
