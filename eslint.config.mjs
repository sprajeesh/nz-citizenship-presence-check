import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/.open-next/**',
      '**/.wrangler/**',
      '**/coverage/**',
      '**/next-env.d.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // The domain package stays pure: no UI, framework, Node or clock access.
    files: ['packages/domain/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-dom', 'next', 'next/*'],
              message: 'Domain must not depend on UI frameworks.',
            },
            { group: ['node:*', 'fs', 'path'], message: 'Domain must not use Node APIs.' },
            {
              group: ['@kcp/*', '**/apps/**'],
              message: 'Domain must not import other workspaces.',
            },
          ],
        },
      ],
      'no-restricted-globals': ['error', 'process', 'window', 'document', 'localStorage', 'fetch'],
      'no-restricted-properties': [
        'error',
        { object: 'Date', property: 'now', message: 'Pass time in as an argument.' },
        { object: 'Math', property: 'random', message: 'Domain must be deterministic.' },
      ],
    },
  },
  {
    // UI stays consistent by building on the shared primitives, not raw controls. The primitives
    // themselves (and bespoke grid cells) are exempt below. See docs/architecture.md.
    files: [
      'apps/web/components/**/*.tsx',
      'apps/web/containers/**/*.tsx',
      'apps/web/app/**/*.tsx',
    ],
    ignores: [
      '**/*.test.tsx',
      'apps/web/components/{Button,LinkButton,TextLink,SkipLink,AnchorNav,SegmentedControl,Toggle,Dialog,FormField,TextField,TextArea,FileField,Select,RangeField,DateField,PresenceCalendar,HeatmapCell}/**',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          ['button', 'Button'],
          ['a', 'TextLink, LinkButton or SkipLink'],
          ['input', 'TextField, DateField, Toggle or RangeField'],
          ['select', 'Select'],
          ['textarea', 'TextArea'],
          ['dialog', 'Dialog'],
        ].map(([tag, use]) => ({
          selector: `JSXOpeningElement[name.name='${tag}']`,
          message: `Use the shared ${use} component instead of a raw <${tag}>.`,
        })),
      ],
    },
  },
);
