import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { build as viteBuild, defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const extensionRoot = path.resolve(__dirname, 'extension');
const extensionDist = path.resolve(extensionRoot, 'dist');

function oswaldExtensionAssetsPlugin(): Plugin {
  return {
    name: 'oswald-extension-assets',
    async closeBundle() {
      // 1. Copy manifest.json
      const manifestSrc = path.join(extensionRoot, 'manifest.json');
      const manifestDst = path.join(extensionDist, 'manifest.json');
      fs.copyFileSync(manifestSrc, manifestDst);

      // 2. Copy generated icons/
      const iconsSrcDir = path.join(extensionRoot, 'icons');
      const iconsDstDir = path.join(extensionDist, 'icons');
      fs.mkdirSync(iconsDstDir, { recursive: true });
      for (const file of fs.readdirSync(iconsSrcDir)) {
        if (file.endsWith('.png')) {
          fs.copyFileSync(
            path.join(iconsSrcDir, file),
            path.join(iconsDstDir, file),
          );
        }
      }

      // 3. Compile standalone MV3 background service worker (no dynamic imports, no inline code)
      await viteBuild({
        configFile: false,
        publicDir: false,
        logLevel: 'warn',
        build: {
          outDir: extensionDist,
          emptyOutDir: false,
          sourcemap: false,
          target: 'es2020',
          minify: true,
          lib: {
            entry: path.join(extensionRoot, 'src', 'background.ts'),
            name: 'OswaldBackground',
            formats: ['iife'],
            fileName: () => 'background.js',
          },
          rollupOptions: {
            output: {
              inlineDynamicImports: true,
            },
          },
        },
      });
    },
  };
}

export default defineConfig({
  root: extensionRoot,
  base: './',
  publicDir: false,
  plugins: [react(), oswaldExtensionAssetsPlugin()],
  build: {
    outDir: extensionDist,
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: path.join(extensionRoot, 'index.html'),
    },
  },
});
