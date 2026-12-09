import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Vendored dev-standards infrastructure is canonical upstream content:
    '.standards/**',
    'scripts/**',
    'orchestrators/**',
    '.agents/**',
    '.devin/**',
    '.husky/**',
    'lint-staged.config.mjs',
    'commitlint.config.mjs',
    'standards.config.json',
    'coverage/**',
  ]),
  {
    // Apply max-lines rule to TypeScript/JavaScript files only (exclude Markdown)
    files: ['**/*.{ts,tsx,js,jsx}'],
    rules: {
      // Limit non-test files to 200 lines (excluding comments and newlines)
      'max-lines': [
        'error',
        {
          max: 200,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
    },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx'],
    rules: {
      // Limit test files to 400 lines (excluding comments and newlines)
      'max-lines': [
        'error',
        {
          max: 400,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
    },
  },
]);

export default eslintConfig;
