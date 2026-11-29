// Config for the level-design dev tools in this folder (not part of the regular test run).
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { environment: 'node', testTimeout: 1800000, include: ['scripts/**/*.test.ts'], root: '.' } });
