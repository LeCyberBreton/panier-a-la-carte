// Tests of the documentation rules: each check must catch a broken sample
// and accept a correct one. Samples use the fictional prefix "TST".
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anchorsOf, checkLinks, checkRequirements, checkStructure, checkWorkflows, fixFor } from './docs.mjs';

const S = 'documentation/specs';
const rulesOf = (findings) => findings.map((f) => f.rule);

test('anchors follow the GitHub format', () => {
  const anchors = anchorsOf('# Titre\n## Dépôt > Rules > Rulesets\n## Note `code`\n## Note code\n```\n# not a heading\n```');
  for (const a of ['titre', 'dépôt--rules--rulesets', 'note-code', 'note-code-1']) assert.ok(anchors.has(a), a);
  assert.ok(!anchors.has('not-a-heading'));
});

test('links: existing file, anchor and directory are accepted', () => {
  const files = new Map([
    [`${S}/1_a.md`, '[b](2_b.md#section-deux) [dir](../profils/) [web](https://example.com) [self](#titre)\n# Titre'],
    [`${S}/2_b.md`, '## Section deux'],
    ['documentation/profils/', ''],
  ]);
  assert.deepEqual(checkLinks(files), []);
});

test('links: missing file and missing anchor are caught', () => {
  const files = new Map([
    [`${S}/1_a.md`, '[x](3_absent.md)\n[y](2_b.md#absente)'],
    [`${S}/2_b.md`, '## Section'],
  ]);
  assert.deepEqual(rulesOf(checkLinks(files)), ['DOC-007/link', 'DOC-007/anchor']);
});

test('links inside code are ignored', () => {
  const files = new Map([[`${S}/1_a.md`, '`[x](absent.md)`\n```\n[y](absent.md)\n```']]);
  assert.deepEqual(checkLinks(files), []);
});

test('requirements: duplicate and unknown identifiers are caught', () => {
  const specs = new Map([[`${S}/1_a.md`, '- **TST-001** Une.\n- **TST-001** Deux.']]);
  const all = new Map([...specs, ['src/app.js', '// see TST-002 and ' + 'AES-256']]);
  assert.deepEqual(rulesOf(checkRequirements(specs, all)), ['DOC-002/duplicate', 'DOC-001/unknown-id']);
});

test('requirements: known identifiers are accepted', () => {
  const specs = new Map([[`${S}/1_a.md`, '- **TST-001** Une.\n- **TST-002** Deux, voir TST-001.']]);
  assert.deepEqual(checkRequirements(specs, specs), []);
});

test('structure: index, file name and length are checked', () => {
  const files = new Map([
    [`${S}/0_index.md`, '[a](1_a.md)'],
    [`${S}/1_a.md`, 'ok'],
    [`${S}/2_b.md`, 'x\n'.repeat(201)],
    [`${S}/Mauvais Nom.md`, 'ok'],
  ]);
  const rules = rulesOf(checkStructure(files));
  assert.deepEqual(rules.sort(), ['DOC-004/length', 'DOC-008/file-name', 'DOC-009/index', 'DOC-009/index']);
});

test('workflows: a filter on pull_request is caught, a filter on push is not', () => {
  const bad = new Map([['.github/workflows/a.yml', 'on:\n  pull_request:\n    paths: [x]\n  push:\n    branches: [main]\n']]);
  assert.deepEqual(rulesOf(checkWorkflows(bad)), ['CTL-009/pull-request-filter']);
  const good = new Map([['.github/workflows/a.yml', 'on:\n  pull_request:\n  push:\n    branches: [main]\n    paths: [x]\njobs:\n  j:\n    paths: x\n']]);
  assert.deepEqual(checkWorkflows(good), []);
});

test('every documentation rule has a fix', () => {
  for (const rule of ['DOC-001/unknown-id', 'DOC-002/duplicate', 'DOC-004/length', 'DOC-007/link', 'DOC-008/file-name', 'DOC-009/index', 'CTL-009/pull-request-filter']) {
    assert.ok(fixFor(rule), rule);
  }
});
