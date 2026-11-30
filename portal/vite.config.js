import { fileURLToPath } from 'node:url';

const portalRoot = fileURLToPath(new URL('.', import.meta.url));
const loopback = '127.0.0.1';

export default {
  root: portalRoot,
  publicDir: false,
  appType: 'mpa',
  server: {
    host: loopback,
    fs: { allow: [portalRoot] },
  },
  preview: { host: loopback },
  build: { outDir: 'dist' },
};
