// Tests of the privacy rules themselves: each rule must catch its bad
// samples and accept the fictional values allowed by the specs.
// Bad samples are built at run time so that this file passes the scan.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT_RULES, PATH_RULES, TOOL_NAMES, checkSubject, fixFor, hasImageMetadata, scanCommitMessage, scanPath, scanText } from './rules.mjs';

const at = '@';
const rulesOf = (text) => scanText(text).map((f) => f.rule);

const BAD = {
  'CONF-002/tool-name': TOOL_NAMES.map((n) => `Built with ${n[0].toUpperCase()}${n.slice(1)}`),
  'CONF-002/trailer': [
    'Co' + '-Authored-By: Bot <bot' + at + 'example.com>',
    'Generated with ' + '[Some Tool](https://example.com)',
  ],
  'CONF-010/private-key': ['-----BEGIN ' + 'OPENSSH PRIVATE KEY-----'],
  'CONF-010/token': ['gh' + 'p_' + 'a'.repeat(36), 'AK' + 'IA' + 'A'.repeat(16)],
  'CONF-012/account-id': ['0123456789abcdef'.repeat(2)],
  'CONF-012/wrangler-account-id': ['account' + '_id = "x"'],
  'CONF-020/absolute-path': ['/ho' + 'me/martin/project', '/Us' + 'ers/jean/app', 'C:\\Us' + 'ers\\martin'],
  'CONF-021/ip-address': [
    '10.' + '1.2.3',
    '8.' + '8.8.8',
    'fe80' + '::1',
    '2606:4700' + ':4700::1111',
    '2a00:1450:4007:80f:' + '0:0:0:200e',
    '2001:4860:' + ':8888',
  ],
  'CONF-025/hidden-character': [
    'a' + String.fromCodePoint(0x202e) + 'b',
    'a' + String.fromCodePoint(0x200b) + 'b',
    'a' + String.fromCodePoint(0x2066) + 'b',
    'a' + String.fromCodePoint(0xfeff),
    'a' + String.fromCodePoint(0xe0041) + 'b',
  ],
  'CONF-032/workers-dev': ['app.someone' + '.workers.dev'],
  'CONF-041/email': ['jean' + at + 'exemple.invalid', 'martin' + at + 'mail.fr'],
  'CONF-043/phone': ['0' + '6 00 00 00 00', '+3' + '3 1 00 00 00 00'],
};

const GOOD = [
  'Bonjour Martin et Jean',
  'martin' + at + 'example.com, jean' + at + 'example.org, test' + at + 'shop.test',
  '354500279+LeCyberBreton' + at + 'users.noreply.github.com',
  'Server 192.0.2.10, 198.51.100.7, 203.0.113.42, 127.0.0.1',
  'Server 2001:db8::1, 2001:0db8:85a3:0:0:8a2e:370:7334, ::1, 2001:db8::/32',
  'Not addresses: 12:23:47, std::fmt, Foo::bar, aa:bb:cc:dd:ee:ff, 1:2:3',
  'Phone: +33 X XX XX XX XX',
  'Emoji joiner: ' + String.fromCodePoint(0x1f468, 0x200d, 0x1f469) + ', French spacing: Quoi' + String.fromCodePoint(0x202f) + '?',
  'api.LeCyberBreton.workers.dev',
  'Commit 3d3c42e5aac5ba805825da76410c181273ba90b1',
  'Paths: /home/… or ./src/index.ts',
  'Tokens: example-token-not-real',
  'go install example.com/tool/cmd/tool' + at + 'v1.7.12',
];

for (const [rule, samples] of Object.entries(BAD)) {
  for (const sample of samples) {
    test(`${rule} catches a bad sample`, () => {
      assert.ok(rulesOf(sample).includes(rule), `not caught: ${sample}`);
    });
  }
}

for (const sample of GOOD) {
  test(`accepts allowed value: ${sample.slice(0, 40)}`, () => {
    assert.deepEqual(rulesOf(sample), []);
  });
}

test('the plum variety is accepted, and nothing that looks like it', () => {
  const tool = TOOL_NAMES[0];
  const plum = `reine-${tool}`;
  for (const s of [plum, `Reine-${tool[0].toUpperCase()}${tool.slice(1)}`, `prune|${plum}|mirabelle`, `"${plum}",`]) {
    assert.deepEqual(rulesOf(s), [], s);
  }
  for (const s of [tool, `reine ${tool}`, `${plum}-code`, `la${plum}`, `${plum} ${tool}`, `x-${plum}`]) {
    assert.deepEqual(rulesOf(s), ['CONF-002/tool-name'], s);
  }
  assert.ok(scanPath(`${plum}.md`).length > 0);
});

test('the sign-off of Dependabot is accepted from Dependabot only', () => {
  const signOff = 'Signed-off-by: dependabot[bot] <support' + at + 'github.com>';
  const rules = (body, robot) => scanCommitMessage(body, robot).map((f) => f.rule);
  assert.deepEqual(rules(`build: bump a tool\n\n${signOff}`, true), []);
  assert.deepEqual(rules(`build: bump a tool\n\n${signOff}`, false), ['CONF-041/email']);
  assert.deepEqual(rules(`build: bump a tool\n\n${signOff}.fr`, true), ['CONF-041/email']);
  assert.deepEqual(rules('build: bump\n\nmartin' + at + 'mail.fr', true), ['CONF-041/email']);
});

test('the co-author line GitHub adds to a merge is accepted from Dependabot only', () => {
  const coAuthor = 'Co' + '-authored-by: dependabot[bot] <49699333+dependabot[bot]' + at + 'users.noreply.github.com>';
  const other = 'Co' + '-authored-by: Bot <bot' + at + 'example.com>';
  const rules = (line, robot) => scanCommitMessage(`build: bump a tool (#1)\n\n${line}`, robot).map((f) => f.rule);
  assert.deepEqual(rules(coAuthor, true), []);
  assert.deepEqual(rules(coAuthor, false), ['CONF-002/trailer']);
  assert.deepEqual(rules(`${coAuthor} x`, true), ['CONF-002/trailer']);
  assert.deepEqual(rules(other, true), ['CONF-002/trailer']);
});

test('path rules catch forbidden files', () => {
  for (const p of ['.env', 'app/.dev.vars', 'id_ed25519', 'cert.pem', '.DS_Store', 'settings.local.json']) {
    assert.ok(scanPath(p).length > 0, `not caught: ${p}`);
  }
  assert.ok(scanPath(`${TOOL_NAMES[0].toUpperCase()}.md`).length > 0);
});

test('path rules accept allowed files', () => {
  for (const p of ['.env.example', '.dev.vars.example', 'AGENTS.md', 'src/index.ts']) {
    assert.deepEqual(scanPath(p), [], p);
  }
});

test('image metadata is detected', () => {
  assert.ok(hasImageMetadata('a.jpg', Buffer.from('\xff\xd8\xff\xe1..Exif\0\0', 'latin1')));
  assert.ok(!hasImageMetadata('a.jpg', Buffer.from('\xff\xd8\xff\xdb', 'latin1')));
});

test('every finding comes with a fix', () => {
  const ids = [...CONTENT_RULES, ...PATH_RULES].map((r) => r.id);
  for (const id of [...ids, 'CONF-001', 'CONF-003', 'CONF-023/image-metadata', 'COM-020/format', 'COM-021/type', 'COM-022/length']) {
    assert.ok(fixFor(id), `no fix for ${id}`);
  }
});

const subjectRules = (s, o) => checkSubject(s, o).map((f) => f.rule);

test('commit subject: accepts the allowed formats', () => {
  for (const s of ['feat: add a form', 'fix(api): handle an empty form', 'ci!: drop the old runner', 'security: pin the actions']) {
    assert.deepEqual(subjectRules(s), [], s);
  }
  assert.deepEqual(subjectRules('x'.repeat(0) + 'docs: ' + 'a'.repeat(66)), []); // exactly 72 characters
});

test('commit subject: catches a wrong format, type or length', () => {
  assert.deepEqual(subjectRules('Add a form'), ['COM-020/format']);
  assert.deepEqual(subjectRules('feat:no space'), ['COM-020/format']);
  assert.deepEqual(subjectRules('feat: '), ['COM-020/format']);
  assert.deepEqual(subjectRules('update: add a form'), ['COM-021/type']);
  assert.deepEqual(subjectRules('docs: ' + 'a'.repeat(67)), ['COM-022/length']);
});

test('commit subject: git-generated messages and Dependabot are handled', () => {
  assert.deepEqual(subjectRules('Merge branch main'), ['COM-020/format']);
  assert.deepEqual(subjectRules('Merge branch main', { allowGenerated: true }), []);
  assert.deepEqual(subjectRules('fixup! feat: add a form'), ['COM-020/format']);
  assert.deepEqual(subjectRules('fixup! feat: add a form', { allowFixup: true }), []);
  assert.deepEqual(subjectRules('build(deps-dev): bump ' + 'a'.repeat(80), { maxLength: Infinity }), []);
});
