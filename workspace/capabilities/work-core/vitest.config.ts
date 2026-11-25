// @ts-nocheck
import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: [
      { find: '@repo/core-kernel', replacement: path.resolve(__dirname, '../../packages/core/kernel/src') },
      { find: '@repo/core-runtime', replacement: path.resolve(__dirname, '../../packages/core/runtime/src') },
      { find: '@repo/contracts-core', replacement: path.resolve(__dirname, '../../packages/contracts-core/src') },
      { find: '@capabilities/identity', replacement: path.resolve(__dirname, '../../capabilities/identity/implementation') },
      { find: '@repo', replacement: path.resolve(__dirname, '../../packages') },
      { find: /^(.*)\.js$/, replacement: (importPath: string) => importPath.includes('/dist/') || importPath.includes('/packages/') ? importPath : importPath.replace('.js', '') },
    ],
  },
  plugins: [tsconfigPaths({
    projects: [
      './tsconfig.json',
      '../../packages/core/kernel/tsconfig.json',
      '../../packages/core/runtime/tsconfig.json',
      '../../capabilities/identity/tsconfig.json'
    ]
  })],
  test: {
    include: ['test/**/*.test.ts'],
    environment: 'node',
    server: {
      deps: {
        inline: ['@capabilities/identity', '@repo/contracts-core', '@repo/core-kernel']
      }
    }
  },
});