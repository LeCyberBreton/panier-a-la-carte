#!/usr/bin/env node
// Checks free text: a commit message file, or the title and body of the
// pull request described by GITHUB_EVENT_PATH (--pull-request). Both must
// follow the message format (COM-020 to COM-022, PR-010) and the privacy rules.
// Usage: node test/privacy/check-text.mjs <file> | --pull-request
import { readFileSync } from 'node:fs';
import { DEPENDABOT, checkSubject, report, scanText } from './rules.mjs';

const isPullRequest = process.argv[2] === '--pull-request';
let label;
let text;
let subject;
let options;
if (isPullRequest) {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const pr = event.pull_request;
  label = `pull request #${pr.number}`;
  const isDependabot = pr.user?.login === DEPENDABOT.name;
  let body = pr.body ?? '';
  // Dependabot writes U+200B after "@" so that release notes notify nobody.
  // Only that pair is accepted, and the rest is scanned as usual (CONF-025).
  if (isDependabot) body = body.replaceAll('@\u200B', '@');
  text = `${pr.title}\n${body}`;
  subject = pr.title;
  // Dependabot titles are generated and often exceed the limit (COM-024).
  options = isDependabot ? { maxLength: Infinity } : {};
} else {
  label = process.argv[2];
  // Drop the comment lines git adds to the message template.
  text = readFileSync(label, 'utf8')
    .split('\n')
    .filter((l) => !l.startsWith('#'))
    .join('\n');
  subject = text.split('\n').find((l) => l.trim() !== '') ?? '';
  options = { allowFixup: true, allowGenerated: true };
}

const findings = [...checkSubject(subject, options), ...scanText(text)].map((f) => ({ path: label, ...f }));
if (findings.length > 0) {
  const specs = [
    findings.some((f) => f.rule.startsWith('COM-')) && 'documentation/specs/6_commits.md',
    findings.some((f) => !f.rule.startsWith('COM-')) && 'documentation/specs/2_confidentialite.md',
  ].filter(Boolean);
  report(findings, specs.join(' and '));
  process.exit(1);
}
console.log(`Message check passed for ${label}.`);
