import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import manifest from '../package.json' with { type: 'json' };
import tsconfig from '../tsconfig.json' with { type: 'json' };

// The strict options of AGENTS.md: turning one off fails this test.
const strictOptions = [
  'strict',
  'exactOptionalPropertyTypes',
  'noUncheckedIndexedAccess',
  'noImplicitOverride',
  'noImplicitReturns',
  'noFallthroughCasesInSwitch',
  'noPropertyAccessFromIndexSignature',
  'noUnusedLocals',
  'noUnusedParameters',
  'erasableSyntaxOnly',
  'verbatimModuleSyntax',
  'isolatedModules',
  'forceConsistentCasingInFileNames',
] as const;

test('tsconfig.json turns every strict option on', () => {
  assert.deepEqual(
    strictOptions.filter((option) => !tsconfig.compilerOptions[option]),
    [],
  );
});

test('tsconfig.json allows neither unreachable code, unused labels nor unchecked libraries', () => {
  const { allowUnreachableCode, allowUnusedLabels, skipLibCheck } = tsconfig.compilerOptions;

  assert.deepEqual([allowUnreachableCode, allowUnusedLabels, skipLibCheck], [false, false, false]);
});

test('tsconfig.json checks src, bootstrap, database, tests and the root files, and excludes nothing', () => {
  assert.deepEqual(
    [tsconfig.include, Object.keys(tsconfig)],
    [
      ['src', 'bootstrap', 'database', 'tests', '*.ts'],
      ['compilerOptions', 'include'],
    ],
  );
});

test('Prettier keeps its settings in .prettierrc.json alone', () => {
  assert.deepEqual(JSON.parse(readFileSync('.prettierrc.json', 'utf8')), { printWidth: 120, singleQuote: true });
  assert.ok(!Object.keys(manifest).includes('prettier'));
});

test('package.json runs every step of the check', () => {
  assert.deepEqual(manifest.scripts, {
    dev: 'orbel migrate && node --watch --env-file-if-exists=.env src/main.ts',
    build: 'tsc --noEmit false --outDir dist --rewriteRelativeImportExtensions',
    start: 'node --env-file-if-exists=.env src/main.ts',
    check: ['format', 'types', 'lint', 'guard', 'test', 'audit'].map((step) => `node --run ${step}`).join(' && '),
    format: 'prettier --check .',
    types: 'tsc',
    lint: 'eslint --flag unstable_native_nodejs_ts_config --max-warnings 0 .',
    guard: 'sh scripts/guard.sh',
    test: [
      'node --env-file=.env.test --test --test-timeout=60000 --experimental-test-coverage',
      '--test-coverage-include="{src,bootstrap,database}/**/*.ts"',
      '--test-coverage-lines=100 --test-coverage-functions=100 "tests/**/*.test.ts"',
    ].join(' '),
    audit: 'npm audit',
    prepare: 'git config core.hooksPath .githooks',
  });
});
