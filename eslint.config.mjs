import cassiossPlugin from '@cassioss/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...cassiossPlugin.configs.recommended,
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
    // Sudoku domain names legitimately end in digits: rotate90 is
    // rotation BY 90 degrees, button1/3/5 are digit-pad buttons,
    // row1/cols1 are solver row/col pairs. allowRegex is the rule's
    // documented exemption mechanism for exactly these cases.
    rules: {
      '@cassioss/no-number-suffix': [
        'error',
        {
          allowRegex: ['^(?:rotate\\d+|button\\d+|task\\d+|row\\d+|cols\\d+)$'],
        },
      ],
    },
  },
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
