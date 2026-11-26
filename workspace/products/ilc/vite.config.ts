// @ts-nocheck
import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';
import path from 'path';

export default defineConfig({
  plugins: [tsconfigPaths()],
  resolve: {
    alias: {
      '@capabilities': path.resolve(__dirname, '../../capabilities'),
      '@products': path.resolve(__dirname, '../'),
      '@core': path.resolve(__dirname, '../../packages/core'),
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});