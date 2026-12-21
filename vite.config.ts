import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The AnomaPay SDK ships a large native/wasm tree; keeping it out of the
// dependency pre-bundler avoids copying ~90MB into .vite/deps on every build.
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['@anomaorg/anoma-app-sdk', '@anomaorg/arm-bindings'],
  },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 1500,
    assetsDir: '',
  },
})
