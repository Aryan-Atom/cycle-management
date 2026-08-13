import { defineConfig, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';

/** JSX in .js under erm-v2 (office convention) */
const ermV2JsxPlugin = {
  name: 'erm-v2-jsx-in-js',
  enforce: 'pre',
  async transform(code, id) {
    if (id.includes('/erm-v2/') && id.endsWith('.js')) {
      return transformWithOxc(code, id, {
        lang: 'jsx',
        jsx: { runtime: 'automatic' },
      });
    }
  },
};

export default defineConfig(({ mode }) => {
  const isErmV2 = mode === 'erm-v2';

  return {
    plugins: [
      ermV2JsxPlugin,
      react({ include: /\.(jsx|js)$/ }),
    ],
    optimizeDeps: {
      entries: ['index.html'],
    },
    server: {
      port: isErmV2 ? 5174 : 5173,
      strictPort: false,
      open: true,
    },
    build: {
      chunkSizeWarningLimit: 2000,
      outDir: isErmV2 ? 'dist-erm-v2' : 'dist',
    },
  };
});
