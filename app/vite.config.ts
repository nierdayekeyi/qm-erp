import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const BUILD_TIME = Date.now()

// https://vite.dev/config/
export default defineConfig({
  base: './',
  define: {
    __BUILD_TIME__: JSON.stringify(String(BUILD_TIME)),
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://122.51.105.243',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-libs': ['clsx', 'tailwind-merge', 'class-variance-authority', 'lucide-react'],
        },
      },
    },
  },
});
