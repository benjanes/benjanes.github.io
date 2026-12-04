import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  css: {
    modules: {
      // The stylesheets were written for css-loader's old default: class names
      // are global unless wrapped in :local(), as each component's root
      // `:local(.styles)` is. Keep that so nested selectors stay global.
      scopeBehaviour: 'global',
    },
  },
});
