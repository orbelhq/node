import { expect, test } from 'bun:test';

import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';

// Type-aware rules need files on disk: the snippets below are linted with every other rule of the configuration.
const linter = new ESLint({
  overrideConfig: [
    tseslint.configs.disableTypeChecked,
    { languageOptions: { parserOptions: { projectService: false } } },
  ],
});

const handler = 'src/modules/users/interface/handler.ts';
const service = 'src/modules/users/application/service.ts';

async function rulesOf(code: string, filePath: string): Promise<(string | null)[]> {
  const [result] = await linter.lintText(`${code}\n`, { filePath });

  return result?.messages.map((message) => message.ruleId) ?? [];
}

const refusals: [string, string, string][] = [
  ['complexity', 'export const sign = (n: number) => (n > 0 ? 1 : n < 0 ? -1 : n === 0 ? 0 : 2);', 'complexity'],
  [
    'two nested blocks',
    `export function deep(n: number) {
  if (n) {
    if (n > 1) {
      return 1;
    }
  }
  return 0;
}`,
    'max-depth',
  ],
  [
    'a block in a function literal',
    `export function keep(n: number[]) {
  return n.filter((v) => {
    if (v) {
      return true;
    }
    return false;
  });
}`,
    'no-restricted-syntax',
  ],
  [
    'a function literal in a block',
    `export function run(n: number[]) {
  if (n.length) {
    n.forEach((v) => v);
  }
}`,
    'no-restricted-syntax',
  ],
  [
    'a constructor with three parameters',
    `export class Point {
  readonly sum: number;
  constructor(x: number, y: number, z: number) {
    this.sum = x + y + z;
  }
}`,
    'no-restricted-syntax',
  ],
  ['a dynamic import', "export const loaded = await import('./node.ts');", 'no-restricted-syntax'],
  ['a type import expression', "export type Loaded = import('./node.ts').Node;", 'no-restricted-syntax'],
  ['a Bun API', 'export const runtime = Bun.version;', 'no-restricted-globals'],
  ['a Bun module', "import { serve } from 'bun';\nexport const run = serve;", 'no-restricted-imports'],
];

test.each(refusals)('the limits refuse %s', async (_case, code, rule) => {
  expect(await rulesOf(code, service)).toContain(rule);
});

// Each kind of declaration binds a vague name: every one is refused.
const vagueDeclarations = [
  'export const userData = 1;',
  'export const $data = 1;',
  'export const RAW_DATA = 1;',
  'export const rawDATA = 1;',
  'export const { data } = { data: 1 };',
  'export const [tmp] = [1];',
  'export const count = (...items: number[]) => items.length;',
  'export const count = (items = [1]) => items.length;',
  'export function helper() {}',
  'export const count = (items: number[]) => items.length;',
  'export function count(items: number[]): number;',
  'export function readItem(): void;',
  'try {\n  JSON.parse("1");\n} catch (temp) {\n  JSON.stringify(temp);\n}',
  'export class Manager {}',
  'export const Service = class Manager {};',
  'export class Service {\n  data = 1;\n}',
  'export class Service {\n  #data = 1;\n}',
  'export class Service {\n  getData() {}\n}',
  'export class Service {\n  #helper() {}\n}',
  'export class Service {\n  accessor data = 1;\n}',
  'export interface UserData {\n  id: number;\n}',
  'export type UserItems = number[];',
  'export function first<TItem>(list: TItem[]) {\n  return list[0];\n}',
  "import { join as joinUtils } from 'node:path';\nexport const paths = joinUtils;",
  "import utils from 'node:path';\nexport const paths = utils;",
  "import * as fooPath from 'node:path';\nexport const paths = fooPath;",
];

test.each(vagueDeclarations)('the limits refuse a vague name in %s', async (code) => {
  expect(await rulesOf(code, service)).toContain('no-restricted-syntax');
});

// Every way to leave a test out is refused.
const skippedTests = ['describe', 'it', 'test'].flatMap((object) =>
  ['only', 'skip', 'skipIf', 'todo', 'todoIf', 'if', 'failing'].map((property) => `${object}.${property}`),
);

test.each(skippedTests)('the limits refuse %s', async (call) => {
  const code = `import { describe, it, test } from 'bun:test';\nexport const left = [describe, it, test, ${call}];`;

  expect(await rulesOf(code, 'src/modules/users/application/service.test.ts')).toEqual(['no-restricted-properties']);
});

const allowed: [string, string, string][] = [
  [
    'an else if',
    `export function sign(n: number) {
  if (n > 0) {
    return 1;
  } else if (n < 0) {
    return -1;
  }
  return 0;
}`,
    service,
  ],
  ['a function literal without a block', 'export const next = (n: number[]) => n.map((v) => v + 1);', service],
  ['a name that only contains a vague word', 'export const database = 1;\nexport const TEMPLATE = 2;', service],
  ['object keys of the wire contract', 'export const body = { data: [], meta: { total: 0 } };', service],
  ['a file of its own layer', "import { node } from './node.ts';\nexport const at = node;", service],
];

test.each(allowed)('the limits allow %s', async (_case, code, filePath) => {
  expect(await rulesOf(code, filePath)).toEqual([]);
});

const refusedImports: [string, string, string][] = [
  ['a file behind the façade of another module', handler, '../../orders/application/service.ts'],
  ['a layer of another module through its alias', handler, '#modules/orders/application/service.ts'],
  ['a module from the root of another module', 'src/modules/users/index.ts', '../orders/index.ts'],
  ['a layer of a module from outside', 'src/main.ts', './modules/users/interface/routes.ts'],
  ['the interface layer from the application layer', service, '../interface/handler.ts'],
  ['node:http from the application layer', service, 'node:http'],
  ['http from the application layer', service, 'http'],
  ['node:net from the application layer', service, 'node:net'],
  ['the framework from the application layer', service, '@orbel/framework'],
];

const importing = (path: string) => `import { users } from '${path}';\nexport const found = users;`;

test.each(refusedImports)('the layers refuse %s', async (_case, filePath, path) => {
  expect(await rulesOf(importing(path), filePath)).toEqual(['no-restricted-imports']);
});

const allowedImports: [string, string, string][] = [
  ['the application layer from the interface layer', handler, '../application/service.ts'],
  ['another module through its façade', service, '#modules/orders'],
  ['a layer from the façade of its module', 'src/modules/users/index.ts', './interface/handler.ts'],
  ['a module from the root of src through its alias', 'src/main.ts', '#modules/users'],
];

test.each(allowedImports)('the layers allow %s', async (_case, filePath, path) => {
  expect(await rulesOf(importing(path), filePath)).toEqual([]);
});

test.each(['fetch', 'Headers', 'Request', 'Response'])('the application layer refuses the global %s', async (name) => {
  expect(await rulesOf(`export const http = ${name};`, service)).toEqual(['no-restricted-globals']);
});

test('the interface layer may use the HTTP globals', async () => {
  expect(await rulesOf('export const http = [fetch, Headers, Request, Response];', handler)).toEqual([]);
});
