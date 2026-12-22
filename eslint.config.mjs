import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';
import boundaries from 'eslint-plugin-boundaries';
import prettierConfig from 'eslint-config-prettier';

const eslintConfig = [
  {
    ignores: [
      '.next/**',
      '.build/**',
      'node_modules/**',
      'public/search/**',
      'public/md/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'next-env.d.ts',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypeScript,
  {
    plugins: {
      boundaries,
    },
    settings: {
      'boundaries/include': ['src/**/*'],
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app/**/*' },
        { type: 'proxy', pattern: 'src/proxy.ts' },
        { type: 'feature', pattern: 'src/features/*/**/*', capture: ['featureName'] },
        { type: 'ui', pattern: 'src/components/ui/**/*' },
        { type: 'layout', pattern: 'src/components/layout/**/*' },
        { type: 'shared', pattern: 'src/components/shared/**/*' },
        { type: 'lib-server', pattern: 'src/lib/{content,mdx,seo,build-info}/**/*' },
        { type: 'lib-shared', pattern: 'src/lib/{i18n,utils,csp}/**/*' },
        { type: 'config', pattern: 'src/config/**/*' },
        { type: 'schemas', pattern: 'src/schemas/**/*' },
        { type: 'types', pattern: 'src/types/**/*' },
      ],
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            {
              from: ['app'],
              allow: [
                'app',
                'feature',
                'ui',
                'layout',
                'shared',
                'lib-server',
                'lib-shared',
                'config',
                'schemas',
                'types',
              ],
            },
            {
              from: ['proxy'],
              allow: ['lib-shared', 'config', 'schemas', 'types'],
            },
            {
              from: ['feature'],
              allow: [
                ['feature', { featureName: '${from.featureName}' }],
                'ui',
                'shared',
                'lib-shared',
                'config',
                'schemas',
                'types',
              ],
            },
            {
              from: ['ui'],
              allow: ['ui', 'lib-shared', 'types'],
            },
            {
              from: ['layout', 'shared'],
              allow: ['ui', 'layout', 'shared', 'lib-shared', 'lib-server', 'config', 'types'],
            },
            {
              from: ['lib-server'],
              allow: ['lib-server', 'lib-shared', 'config', 'schemas', 'types'],
            },
            {
              from: ['lib-shared'],
              allow: ['lib-shared', 'config', 'schemas', 'types'],
            },
            {
              from: ['schemas'],
              allow: ['schemas'],
            },
            {
              from: ['types'],
              allow: ['schemas', 'types'],
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        {
          name: 'localStorage',
          message:
            'Direct localStorage access is restricted to src/features/progress/store/ and src/lib/utils/{theme-storage,search-history}.ts.',
        },
      ],
    },
  },
  {
    files: [
      'src/features/progress/store/**/*.ts',
      'src/lib/utils/theme-storage.ts',
      'src/lib/utils/search-history.ts',
      'public/scripts/theme-init.js',
    ],
    rules: {
      'no-restricted-globals': 'off',
    },
  },
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/\\[var\\(--/]',
          message:
            'Use Tailwind v4 canonical CSS variable syntax `(--token)` instead of `[var(--token)]`.',
        },
        {
          selector: 'TemplateElement[value.raw=/\\[var\\(--/]',
          message:
            'Use Tailwind v4 canonical CSS variable syntax `(--token)` instead of `[var(--token)]`.',
        },
      ],
    },
  },
  prettierConfig,
];

export default eslintConfig;
