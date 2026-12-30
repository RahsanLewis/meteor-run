import { defineConfig } from 'vite';

export default defineConfig({
  // Phaser alone is over the default warning size, so the warning is just noise here.
  build: { chunkSizeWarningLimit: 2000 },
});
