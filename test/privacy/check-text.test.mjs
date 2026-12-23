// Tests of check-text.mjs on fictional pull requests, run as the CI runs it.
// Hidden characters are built at run time so that this file passes the scan.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { DEPENDABOT, MAINTAINER } from './rules.mjs';

const SCRIPT = fileURLToPath(new URL('./check-text.mjs', import.meta.url));
const TITLE = 'build(deps): bump a tool';
const zeroWidth = String.fromCodePoint(0x200b);
const mention = `Thanks to @${zeroWidth}martin and @${zeroWidth}jean`;

const folder = mkdtempSync(join(tmpdir(), 'check-text-'));
after(() => rmSync(folder, { recursive: true, force: true }));

function check({ login = DEPENDABOT.name, title = TITLE, body }) {
  const path = join(folder, 'event.json');
  writeFileSync(path, JSON.stringify({ pull_request: { number: 1, title, body, user: { login } } }));
  const env = { ...process.env, GITHUB_EVENT_PATH: path };
  return spawnSync(process.execPath, [SCRIPT, '--pull-request'], { env, encoding: 'utf8' });
}

function assertRefused(pullRequest, rule, count = 1) {
  const r = check(pullRequest);
  assert.equal(r.status, 1, r.stdout);
  assert.ok(r.stderr.includes(`[${rule}]`), r.stderr);
  assert.ok(r.stderr.includes(`\n${count} finding(s).`), r.stderr);
}

test('the mentions of a Dependabot description are accepted', () => {
  const r = check({ body: mention });
  assert.equal(r.status, 0, r.stderr);
});

test('an empty Dependabot description is accepted', () => {
  assert.equal(check({ body: null }).status, 0);
});

test('the same mentions are refused from anyone else', () => {
  for (const login of [MAINTAINER, 'dependabot', 'jean']) {
    assertRefused({ login, body: mention }, 'CONF-025/hidden-character', 2);
  }
});

test('any other hidden character is refused from Dependabot', () => {
  for (const body of [
    `a${zeroWidth}b`,
    `${zeroWidth}@martin`,
    `@${zeroWidth}${zeroWidth}martin`,
    ...[0x200e, 0x202e, 0x2060, 0x2066, 0xfeff, 0xe0041].map((c) => `@${String.fromCodePoint(c)}martin`),
  ]) {
    assertRefused({ body: `${mention}\n${body}` }, 'CONF-025/hidden-character');
  }
});

test('the title of a Dependabot pull request keeps no hidden character', () => {
  assertRefused({ title: `${TITLE} @${zeroWidth}martin`, body: '' }, 'CONF-025/hidden-character');
});

test('an address hidden behind the character is still found', () => {
  assertRefused({ body: `martin@${zeroWidth}mail.fr` }, 'CONF-041/email');
});
