import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
  },
  server: {
    port: process.env.PORT || 5173,
    host: true,
    allowedHosts: ['ai-tool-frontend.onrender.com'],
    
    // ✅ ADD THIS 👇
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // Your Express backend
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
