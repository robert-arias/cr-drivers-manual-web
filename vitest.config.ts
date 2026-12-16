import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// Plain Vitest config. Tests cover framework-agnostic logic in src/lib and the
// question/content coupling; they deliberately avoid `astro:content` so no Astro
// runtime is needed. The `@/*` alias mirrors tsconfig for imports under src.
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
});
