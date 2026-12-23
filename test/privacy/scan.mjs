#!/usr/bin/env node
// Scans tracked files (default) or staged files (--staged) for privacy leaks.
// Usage: node test/privacy/scan.mjs [--staged]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { EXCLUDED_PATHS, hasImageMetadata, report, scanPath, scanText } from './rules.mjs';

const staged = process.argv.includes('--staged');

function git(args) {
  return execFileSync('git', args, { maxBuffer: 64 * 1024 * 1024 });
}

const files = (
  staged
    ? git(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'])
    : git(['ls-files', '-z'])
)
  .toString('utf8')
  .split('\0')
  .filter(Boolean);

const findings = [];
for (const path of files) {
  for (const f of scanPath(path)) findings.push({ path, ...f });
  if (EXCLUDED_PATHS.some((re) => re.test(path))) continue;

  const buffer = staged ? git(['show', `:${path}`]) : readFileSync(path);
  if (hasImageMetadata(path, buffer)) {
    findings.push({ path, rule: 'CONF-023/image-metadata', match: 'EXIF metadata' });
  }
  if (buffer.includes(0)) continue; // binary file

  const lines = buffer.toString('utf8').split('\n');
  lines.forEach((line, i) => {
    for (const f of scanText(line)) findings.push({ path: `${path}:${i + 1}`, ...f });
  });
}

if (findings.length > 0) {
  report(findings, 'documentation/specs/2_confidentialite.md');
  process.exit(1);
}
console.log(`Privacy scan passed (${files.length} file(s)).`);
