// Documentation rules shared by test/docs/check-docs.mjs and its tests.
// Each rule maps to a requirement of documentation/specs/1_introduction.md.
// Functions are pure: they take file contents and return findings, so that
// the tests can feed them fictional files.
import { posix } from 'node:path';

export const SPECS_DIR = 'documentation/specs';
export const PROFILES_DIR = 'documentation/profils';
export const MAX_LINES = 200;

// A requirement definition: "- **CONF-001** ..." at the start of a line (DOC-001).
const DEFINITION_RE = /^\s*[-*]\s+\*\*([A-Z]{2,5}-\d{3})\*\*/;
// Any mention of an identifier, prefix checked against known prefixes.
const MENTION_RE = /\b([A-Z]{2,5})-(\d{3})\b/g;
const LINK_RE = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

const FIX = {
  'DOC-001': 'Write the identifier in bold at the start of a list item: "- **ABC-001** ...".',
  'DOC-002': 'Give the new requirement the next free number; never reuse one.',
  'DOC-004': 'Split the file into several specs, each under 200 lines.',
  'DOC-007': 'Fix the path or the anchor. A planned topic is named without a link.',
  'DOC-008': 'Rename the file "N_subject.md": number, lowercase, no accent or space.',
  'DOC-009': 'Add a row for the file in the index table.',
  'CTL-009': 'Remove the paths / paths-ignore / branches-ignore filter: a check that does not run blocks the PR.',
};

export function fixFor(rule) {
  return FIX[rule.split('/')[0]];
}

// Removes fenced code blocks and inline code, keeping line numbers.
export function stripCode(text) {
  let fenced = false;
  return text.split('\n').map((line) => {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
      return '';
    }
    return fenced ? '' : line.replace(/`[^`]*`/g, '');
  });
}

// GitHub heading anchors: lowercase, punctuation removed, spaces to hyphens,
// "-1", "-2"... appended to repeated headings.
export function anchorsOf(text) {
  const seen = new Map();
  const anchors = new Set();
  let fenced = false;
  for (const line of text.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const m = !fenced && line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    const base = m[1]
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
      .replace(/ /g, '-');
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    anchors.add(n === 0 ? base : `${base}-${n}`);
  }
  return anchors;
}

// files: Map of every tracked path -> content ("" for binary files), plus
// one "dir/" entry per directory. Only Markdown files are read for links.
export function checkLinks(files) {
  const findings = [];
  for (const [path, text] of files) {
    if (!path.endsWith('.md')) continue;
    stripCode(text).forEach((line, i) => {
      for (const m of line.matchAll(LINK_RE)) {
        const target = m[1];
        if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue; // http:, mailto:...
        const [rawFile, rawAnchor] = target.split('#');
        const file = rawFile
          ? posix.normalize(posix.join(posix.dirname(path), decodeURIComponent(rawFile)))
          : path;
        const where = `${path}:${i + 1}`;
        if (!files.has(file)) {
          if (!files.has(`${file}/`)) findings.push({ path: where, rule: 'DOC-007/link', match: target });
          continue;
        }
        if (rawAnchor && file.endsWith('.md') && !anchorsOf(files.get(file)).has(decodeURIComponent(rawAnchor).toLowerCase())) {
          findings.push({ path: where, rule: 'DOC-007/anchor', match: target });
        }
      }
    });
  }
  return findings;
}

// A workflow must always run on a pull request: a required check that is
// skipped by a filter stays "pending" and blocks the merge (CTL-009).
export function checkWorkflows(files) {
  const findings = [];
  for (const [path, text] of files) {
    if (!/^\.github\/workflows\/[^/]+\.ya?ml$/.test(path)) continue;
    let inPullRequest = false;
    text.split('\n').forEach((line, i) => {
      if (/^  \S/.test(line)) inPullRequest = /^  pull_request(_target)?:/.test(line);
      else if (/^\S/.test(line)) inPullRequest = false;
      const m = inPullRequest && line.match(/^    (paths|paths-ignore|branches-ignore):/);
      if (m) findings.push({ path: `${path}:${i + 1}`, rule: 'CTL-009/pull-request-filter', match: m[1] });
    });
  }
  return findings;
}

// specFiles: Map of path -> content of spec and profile files.
// allFiles: Map of path -> content of every tracked text file.
export function checkRequirements(specFiles, allFiles) {
  const findings = [];
  const defined = new Map();
  for (const [path, text] of specFiles) {
    text.split('\n').forEach((line, i) => {
      const m = line.match(DEFINITION_RE);
      if (!m) return;
      const where = `${path}:${i + 1}`;
      if (defined.has(m[1])) {
        findings.push({ path: where, rule: 'DOC-002/duplicate', match: `${m[1]} (already in ${defined.get(m[1])})` });
      } else {
        defined.set(m[1], where);
      }
    });
  }
  const prefixes = new Set([...defined.keys()].map((id) => id.split('-')[0]));
  for (const [path, text] of allFiles) {
    text.split('\n').forEach((line, i) => {
      for (const m of line.matchAll(MENTION_RE)) {
        const id = `${m[1]}-${m[2]}`;
        if (prefixes.has(m[1]) && !defined.has(id)) {
          findings.push({ path: `${path}:${i + 1}`, rule: 'DOC-001/unknown-id', match: id });
        }
      }
    });
  }
  return findings;
}

// Every spec and profile is listed in its index (DOC-009), is named
// "N_subject.md" (DOC-008) and stays under the line limit (DOC-004).
export function checkStructure(files) {
  const findings = [];
  for (const dir of [SPECS_DIR, PROFILES_DIR]) {
    const index = files.get(`${dir}/0_index.md`) ?? '';
    for (const [path, text] of files) {
      if (posix.dirname(path) !== dir || !path.endsWith('.md')) continue;
      const name = posix.basename(path);
      if (dir === SPECS_DIR && !/^\d+_[a-z0-9_]+\.md$/.test(name)) {
        findings.push({ path, rule: 'DOC-008/file-name', match: name });
      }
      if (name !== '0_index.md' && !index.includes(`](${name})`)) {
        findings.push({ path, rule: 'DOC-009/index', match: `missing from ${dir}/0_index.md` });
      }
      const lines = text.replace(/\n$/, '').split('\n').length;
      if (lines > MAX_LINES) {
        findings.push({ path, rule: 'DOC-004/length', match: `${lines} lines` });
      }
    }
  }
  return findings;
}
