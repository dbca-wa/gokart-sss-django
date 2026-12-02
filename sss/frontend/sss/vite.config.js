import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import path from 'path';

const applicationNameShort = 'sss';

export default defineConfig({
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
    jsxFactory: 'h',
    jsxFragment: 'Fragment',
    include: /\.js$/,
  },
  build: {
    manifest: 'manifest.json',
    commonjsOptions: { transformMixedEsModules: true },
    root: path.resolve(import.meta.dirname, './src'),
    outDir: path.resolve(
      import.meta.dirname,
      `../../static/${applicationNameShort}_vue`,
    ),
    sourcemap: false,
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, 'src/main.js'),
      },
      external: ['moment'],
    },
    emptyOutDir: true,
  },
});
