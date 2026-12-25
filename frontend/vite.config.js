
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8001',
        changeOrigin: true
      }
    }
  },

  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules\/(react|react-dom|scheduler)\//
            },
            {
              name: 'three-vendor',
              test: /node_modules\/(three|@react-three)\//
            },
            {
              name: 'markdown-vendor',
              test: /node_modules\/(react-markdown|remark-gfm|remark-parse|unified)\//
            }
          ]
        }
      }
    }
  }
})
