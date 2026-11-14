import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: { '/download': 'http://127.0.0.1:8787' },
    watch: { ignored: ['**/.wrangler/**', '**/artifacts/**'] },
  },
  build: { target: 'baseline-widely-available' },
})
