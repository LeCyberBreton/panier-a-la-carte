#!/usr/bin/env node
// Checks the documentation: links and anchors, requirement identifiers,
// spec file names, length and index (documentation/specs/1_introduction.md).
// Usage: node test/docs/check-docs.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { EXCLUDED_PATHS, report } from '../privacy/rules.mjs';
import { PROFILES_DIR, SPECS_DIR, checkLinks, checkRequirements, checkStructure, checkWorkflows, fixFor } from './docs.mjs';

const paths = execFileSync('git', ['ls-files', '-z'], { maxBuffer: 64 * 1024 * 1024 })
  .toString('utf8')
  .split('\0')
  .filter(Boolean);

const files = new Map();
for (const path of paths) {
  const buffer = readFileSync(path);
  files.set(path, buffer.includes(0) ? '' : buffer.toString('utf8').replace(/\r\n/g, '\n'));
  for (let dir = posix.dirname(path); dir !== '.'; dir = posix.dirname(dir)) files.set(`${dir}/`, '');
}

const specFiles = new Map(
  [...files].filter(([p]) => [SPECS_DIR, PROFILES_DIR].includes(posix.dirname(p)) && p.endsWith('.md')),
);
const textFiles = new Map(
  [...files].filter(([p]) => !p.endsWith('/') && !EXCLUDED_PATHS.some((re) => re.test(p))),
);

const findings = [
  ...checkLinks(files),
  ...checkRequirements(specFiles, textFiles),
  ...checkStructure(files),
  ...checkWorkflows(files),
];

if (findings.length > 0) {
  report(findings, `${SPECS_DIR}/1_introduction.md`, fixFor);
  process.exit(1);
}
console.log(`Documentation check passed (${specFiles.size} spec file(s), ${paths.length} file(s)).`);
