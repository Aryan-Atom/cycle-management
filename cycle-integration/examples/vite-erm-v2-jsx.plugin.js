/**
 * Add to vite.config.js — erm-v2 uses JSX inside .js files (office convention).
 */

import { transformWithOxc } from 'vite';

export function ermV2JsxPlugin() {
  return {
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
}

// usage in vite.config.js:
// import react from '@vitejs/plugin-react';
// import { ermV2JsxPlugin } from './cycle-integration/examples/vite-erm-v2-jsx.plugin.js';
//
// export default defineConfig({
//   plugins: [ermV2JsxPlugin(), react({ include: /\.(jsx|js)$/ })],
// });
