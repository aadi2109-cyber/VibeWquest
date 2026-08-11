import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // Raise chunk size warning limit slightly (apps are intentionally split)
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Code-split vendor bundles separately
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'vendor-motion';
          }
          if (id.includes('node_modules/zustand')) {
            return 'vendor-zustand';
          }
        }
      }
    }
  },
  // Preload hints for faster navigation
  optimizeDeps: {
    include: ['react', 'react-dom', 'framer-motion', 'zustand', 'lucide-react']
  }
})
