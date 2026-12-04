import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

interface VercelHeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}

// `vite preview` serves the same security headers as production (vercel.json),
// so CSP problems show up locally before they reach a deploy.
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as {
  headers: VercelHeaderRule[];
};
const productionHeaders = Object.fromEntries(
  vercel.headers.find((rule) => rule.source === '/(.*)')?.headers.map((h) => [h.key, h.value]) ?? [],
);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2022',
    // three.js is split into the lazily loaded 3D chunk; it is large by nature.
    chunkSizeWarningLimit: 1200,
  },
  server: { port: 8080 },
  preview: { port: 4173, headers: productionHeaders },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
