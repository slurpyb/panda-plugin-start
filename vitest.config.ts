import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{js,ts}'],
    exclude: ['node_modules', 'dist'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/**',
        'dist/**',
        'src/**/*.{test,spec}.{js,ts}',
        '**/*.d.ts',
      ],
    },
    typecheck: {
      enabled: true,
      include: ['src/**/*.{test,spec}.{js,ts}'],
    },
  },
})
