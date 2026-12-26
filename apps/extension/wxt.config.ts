import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],

  manifest: {
    name: 'DEVRON',
    description: 'Intelligence Beyond Browsing.',
    version: '0.1.0',
    permissions: ['sidePanel'],
    action: {},
  },
});
