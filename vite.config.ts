import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    port: 3016,
    strictPort: true,
    proxy: {
      '/clip': {
        target: 'https://192.168.188.2',
        changeOrigin: true,
        secure: false,
      },
    }
  }
})
