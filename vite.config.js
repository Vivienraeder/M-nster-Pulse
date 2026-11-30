import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps all asset paths relative, so the build works on GitHub Pages
// under any repository name (https://<user>.github.io/<repo>/).
// Rollup runs as WebAssembly (see "overrides" in package.json) because Windows app control
// can block its native .node module on some machines; the build works the same in CI.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 }
});
