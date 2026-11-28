// @ts-nocheck
import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: [
      { find: '@repo/core-kernel', replacement: path.resolve(__dirname, '../../packages/core/kernel/src') },
      { find: '@repo/core-runtime', replacement: path.resolve(__dirname, '../../packages/core/runtime/src') },
      { find: '@repo/core-runtime/*', replacement: path.resolve(__dirname, '../../packages/core/runtime/src/$1') },
      { find: '#core/*', replacement: path.resolve(__dirname, '../../packages/core/$1') },
      { find: '@capabilities/identity', replacement: path.resolve(__dirname, '../../capabilities/identity') },
      { find: '@capabilities/identity', replacement: path.resolve(__dirname, '../../capabilities/identity') },
      { find: '@repo', replacement: path.resolve(__dirname, '../../packages') },
      { find: '@repo/contracts-core', replacement: path.resolve(__dirname, '../../packages/contracts-core/dist') },
      { find: /^(.*)\/identity\/implementation\/repositories\/index\.js$/, replacement: '$1/identity/implementation/repositories/index.ts' },
      { find: /^(.*)\/membership\.inmemory\.js$/, replacement: '$1/membership.inmemory.ts' },
      { find: /^(.*)\/implementation\/(.*)\.js$/, replacement: '$1/implementation/$2.ts' },
      { find: /^(.*)\.js$/, replacement: (path: string) => path.includes('/packages/') || path.includes('/implementation/') ? path.replace('.js', '') : path },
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
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    server: {
      deps: {
        inline: ['@capabilities/identity', '#core/*']
      }
    }
  },
});