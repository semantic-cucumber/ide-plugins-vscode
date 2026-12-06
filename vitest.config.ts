import { defineConfig } from 'vitest/config';

// test/ide-web is a semantic-cucumber project of its own, whose copies of demo-shop hold their own tests.
export default defineConfig({ test: { include: ['test/**/*.test.ts'], exclude: ['test/ide-web/**', '**/node_modules/**'] } });
