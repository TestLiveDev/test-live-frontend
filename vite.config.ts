import { defineConfig, loadEnv } from "vite"
import vue from "@vitejs/plugin-vue"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")

  return {
    plugins: [vue()],
    server: {
      host: "0.0.0.0",
      port: 5173,
      strictPort: true,
      hmr: {
        clientPort: 80,
      },
      proxy: {
        "/api": {
          target: env.VITE_BACKEND_PROXY_TARGET || "http://localhost:8000",
          changeOrigin: true,
        },
      },
    },
  }
})
