// Flat ESLint config (ESLint 9). Lints TS/TSX React islands and .astro files.
// Prettier owns formatting, so eslint-config-prettier is applied last to switch
// off every stylistic rule that would otherwise fight the formatter.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['dist/', '.astro/', 'node_modules/', 'public/', '.content-src/'] },

  // Base JS + TypeScript (non-type-aware; fast, no project service needed).
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // Astro components (frontmatter + template). Includes its own a11y rules.
  ...astro.configs['flat/recommended'],

  // React islands: hooks correctness + JSX accessibility.
  {
    files: ['**/*.tsx'],
    ...jsxA11y.flatConfigs.recommended,
  },
  {
    files: ['**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    // The two long-stable hooks rules. We deliberately skip the newer
    // React-Compiler rules bundled in `recommended-latest`, which flag
    // intentional mount-time patterns (e.g. applying persisted prefs on mount).
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },

  // Generated/hand-written ambient type files legitimately use triple-slash refs.
  {
    files: ['**/*.d.ts'],
    rules: { '@typescript-eslint/triple-slash-reference': 'off' },
  },

  // Browser globals for client code; Node globals for config/build scripts.
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['*.{js,mjs}', 'src/**/*.mjs', 'scripts/**/*.mjs'],
    languageOptions: { globals: globals.node },
  },

  // Turn off all formatting-related rules — Prettier handles them.
  prettier,
);
