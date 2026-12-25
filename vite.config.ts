import { defineConfig, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import crypto from 'crypto'
import { viteStaticCopy, type Target } from 'vite-plugin-static-copy'
import path from 'path'
import fs from 'fs'

const copyTargets: Target[] = [
  {
    src: normalizePath(path.resolve(__dirname, 'node_modules/@trikomi/core/dist/emscripten-module.wasm')),
    dest: ''
  }
];

const assetsSourcePath = path.resolve(__dirname, 'node_modules/@trikomi/core/dist/assets');
if (fs.existsSync(assetsSourcePath)) {
  copyTargets.push({
    src: normalizePath(path.join(assetsSourcePath, '*')),
    dest: 'assets' // explicitly copy to /assets/
  });
}

// Helper to extract SECURITY_CODE from local core monorepo source (remains private and un-published)
function getSecurityCode() {
  try {
    const securityTxtPath = path.resolve(__dirname, '../../3dviewer/packages/core/dist/security.txt');
    if (fs.existsSync(securityTxtPath)) {
      return JSON.stringify(fs.readFileSync(securityTxtPath, 'utf8'));
    }
  } catch (err) {
    console.error("Vite Config: Failed to read SECURITY_CODE from core monorepo:", err);
  }
  return '""';
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    https: {},
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      }
    }
  },
  plugins: [
    react(),
    basicSsl(),
    viteStaticCopy({
      targets: copyTargets
    }),
    {
      name: 'v3d-integrity-plugin',
      enforce: 'post',
      writeBundle() {
        // Validation logging
      }
    },
    {
      name: 'v3d-integrity-fix',
      enforce: 'post',
      async closeBundle() {
        const fs = await import('fs');
        const path = await import('path');
        const distDir = path.resolve('dist/assets');
        if (!fs.existsSync(distDir)) return;

        const files = fs.readdirSync(distDir);
        for (const file of files) {
          if (file.endsWith('.js')) {
            const filePath = path.join(distDir, file);
            const code = fs.readFileSync(filePath, 'utf8');

            // 1. Calculate hash of existing code
            const hash = crypto.createHash('sha256').update(code).digest('hex');

            // 2. Append the hash as a final line
            fs.appendFileSync(filePath, `\n/*V3D_SIG:${hash}*/`);
            console.log(`🛡️  Final Integrity Signature applied to ${file}`);
          }
        }
      }
    }
  ],
  define: {
    __VICTORSHELL_BUILD_ID__: mode === 'production'
      ? JSON.stringify(`v3d_release_${Date.now()}`)
      : JSON.stringify('DEVELOPMENT_MODE'),
    // We no longer need the integrity hash in define as we read it from EOF
    __V3D_INTEGRITY_HASH__: JSON.stringify('READ_FROM_EOF'),
    'globalThis.__V3D_SECURITY_CODE__': getSecurityCode(),
    'process.env.SECURITY_CODE': getSecurityCode(),
    'import.meta.env.SECURITY_CODE': getSecurityCode()
  }
}))
