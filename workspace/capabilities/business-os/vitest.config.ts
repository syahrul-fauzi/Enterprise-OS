import { defineConfig } from 'vitest/config';
import path from 'path';

const coreKernelPath = path.resolve(__dirname, '../../packages/core/kernel/src');

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    exclude: ['node_modules', 'dist'],
  },
  resolve: {
    alias: {
      '#core/kernel/timing/time-provider.js': path.join(coreKernelPath, 'time/time.provider.ts'),
      '@repo/core-kernel/time/time.provider.js': path.join(coreKernelPath, 'time/time.provider.ts'),
      '@repo/core-kernel/registry/capability-command-registry': path.join(coreKernelPath, 'registry/capability-command-registry.ts'),
      '@repo/core-kernel/registry/capability-command-registry.js': path.join(coreKernelPath, 'registry/capability-command-registry.ts'),
      '@repo/core-kernel': coreKernelPath,
      '@repo/contracts-core': path.resolve(__dirname, '../../packages/contracts-core/dist/index.js'),
    },
  },
});