
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        background: 'src/background/service-worker.ts',
        meetDetector: 'src/content/meet-detector.ts',
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === 'background') {
            return 'background.js'
          }

          if (chunk.name === 'meetDetector') {
            return 'meet-detector.js'
          }

          return 'assets/[name]-[hash].js'
        },
      },
    },
  },
})
