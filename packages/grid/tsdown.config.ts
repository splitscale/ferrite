import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  dts: true,
  clean: true,
  outputOptions: { banner: '"use client";' },
  external: ['react', 'react-dom', 'react/jsx-runtime', /^@tanstack\//],
});
