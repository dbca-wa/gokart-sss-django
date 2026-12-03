import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import path from 'path';

const applicationNameShort = 'sss';
const port = process.env.PORT ? parseInt(process.env.PORT) : 5173;
const host = process.env.HOST || '0.0.0.0';

export default defineConfig({
  base: `/static/${applicationNameShort}_vue/`,
  server: {
    origin: `http://localhost:${port}`,
    host: host,
    port: port,
    strictPort: true,
    open: false,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers':
        'Origin, X-Requested-With, Content-Type, Accept',
    },
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: port,
    },
  },
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  define: {
    global: 'globalThis',
  },
  esbuild: {
    drop: ['console', 'debugger'],
    minify: true,
  },
  build: {
    manifest: 'manifest.json',
    commonjsOptions: { transformMixedEsModules: true },
    outDir: path.resolve(
      import.meta.dirname,
      `../../static/${applicationNameShort}_vue`,
    ),
    sourcemap: false,
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, 'src/main.js'),
      },
    },
    emptyOutDir: true,
  },
});
