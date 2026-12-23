// Privacy rules shared by every check in test/privacy.
// Each rule maps to a requirement of documentation/specs/2_confidentialite.md.

// Names of AI tools and vendors are stored in base64 so that this file does
// not itself contain the words it forbids (CONF-002, CONF-031).
const TOOL_NAMES_B64 = [
  'Y2xhdWRl',
  'YW50aHJvcGlj',
  'Y29waWxvdA==',
  'Y2hhdGdwdA==',
  'b3BlbmFp',
  'Z2VtaW5p',
  'Y29kZXg=',
];

export const TOOL_NAMES = TOOL_NAMES_B64.map((w) =>
  Buffer.from(w, 'base64').toString('utf8'),
);

// Plum variety whose name contains a tool name: only this exact word is accepted,
// and only in file contents and messages, never in a file name (CONF-002).
const PLUM_RE = new RegExp(`(?<![\\p{L}\\p{N}_-])reine-${TOOL_NAMES[0]}(?![\\p{L}\\p{N}_-])`, 'giu');

const TOOL_NAMES_RE = new RegExp(`\\b(${TOOL_NAMES.join('|')})\\b`, 'i');

export const MAINTAINER = 'LeCyberBreton';
export const MAINTAINER_EMAIL_RE = /^\d+\+LeCyberBreton@users\.noreply\.github\.com$/;
// Dependency update robot, accepted as author by CONF-005.
export const DEPENDABOT = { name: 'dependabot[bot]', email: '49699333+dependabot[bot]' + '@users.noreply.github.com' };
// Lines found at the end of its commit messages, with its public addresses:
// it writes the first one, and GitHub adds the second one during the merge.
const DEPENDABOT_TRAILERS = [
  `Signed-off-by: ${DEPENDABOT.name} <support` + '@github.com>',
  `Co-authored-by: ${DEPENDABOT.name} <${DEPENDABOT.email}>`,
];
export const GITHUB_COMMITTER = { name: 'GitHub', email: 'noreply' + '@github.com' };

const ALLOWED_EMAIL_DOMAINS_RE =
  /(^|\.)(example\.(com|org|net)|test)$/i;

const EMAIL_RE = /[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)/g;

function isAllowedEmail(address, domain) {
  if (ALLOWED_EMAIL_DOMAINS_RE.test(domain)) return true;
  // A real domain never ends with a number: "tool@v1.7.12" is a pinned version.
  if (/\.\d+$/.test(domain)) return true;
  // The maintainer's masked address, also written "<id>+LeCyberBreton@..." in docs.
  if (/^(\d+)?\+LeCyberBreton@users\.noreply\.github\.com$/.test(address)) return true;
  return address === GITHUB_COMMITTER.email;
}

// Documentation ranges (RFC 5737), loopback and the unspecified address.
function isAllowedIPv4(ip) {
  const [a, b, c] = ip.split('.').map(Number);
  if (a === 192 && b === 0 && c === 2) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  return ip === '127.0.0.1' || ip === '0.0.0.0';
}

// IPv6 written with its first groups ("2001:db8::1", full form).
// Forms that start with "::" (such as "::1") are not scanned: they are too
// easily confused with scope operators ("Foo::bar") in source code.
const IPV6_RE =
  /(?<![\w:.])(?:(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}|(?:[0-9a-f]{1,4}:){1,7}:(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,6})?)(?![\w:.])/gi;

// Documentation range 2001:db8::/32 (RFC 3849).
function isAllowedIPv6(address) {
  const [head, tail] = address.split('::');
  const first = head.split(':');
  const groups = tail === undefined ? first : [...first, ...Array(8).fill('0'), ...(tail ? tail.split(':') : [])];
  if (tail === undefined && first.length !== 8) return true; // not an address
  if (tail !== undefined && first.length + (tail ? tail.split(':').length : 0) > 7) return true; // not an address
  return parseInt(groups[0], 16) === 0x2001 && parseInt(groups[1] ?? '0', 16) === 0xdb8;
}

// Invisible or direction-changing characters (CONF-025): zero-width space,
// left-to-right and right-to-left marks, bidirectional controls, word joiner
// and invisible operators, byte order mark, Unicode "tag" characters and
// variation selectors supplement. The joiner and non-joiner (U+200D, U+200C)
// and the no-break spaces of French typography stay allowed.
const HIDDEN_RE = /[\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u{E0000}-\u{E007F}\u{E0100}-\u{E01EF}]/gu;

function* matchAll(re, text) {
  for (const m of text.matchAll(re)) yield m;
}

// Content rules: each returns a list of offending snippets.
export const CONTENT_RULES = [
  {
    id: 'CONF-002/tool-name',
    description: 'AI tool or vendor name',
    fix: 'Remove the tool or vendor name; describe what the change does instead.',
    find: (text) => {
      const m = text.replace(PLUM_RE, '').match(new RegExp(TOOL_NAMES_RE.source, 'gi'));
      return m ?? [];
    },
  },
  {
    id: 'CONF-002/trailer',
    description: 'co-author trailer or "generated" signature',
    fix: 'Delete the co-author trailer or the "generated" line from the message.',
    find: (text) => {
      const re = new RegExp('^\\s*co' + '-authored-by\\s*:.*$|generated (with|by)\\s*\\[', 'gim');
      return text.match(re) ?? [];
    },
  },
  {
    id: 'CONF-010/private-key',
    description: 'private key block',
    fix: 'Remove the key from the file and from history, then revoke it and create a new one.',
    find: (text) => text.match(/-{5}BEGIN [A-Z ]*PRIVATE KEY-{5}/g) ?? [],
  },
  {
    id: 'CONF-010/token',
    description: 'token with a known format',
    fix: 'Remove the token, revoke it at its provider, and read it from an environment variable.',
    find: (text) =>
      text.match(
        /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,}|AKIA[0-9A-Z]{16}|xox[abprs]-[A-Za-z0-9-]{10,}|sk-[A-Za-z0-9_-]{20,})\b/g,
      ) ?? [],
  },
  {
    id: 'CONF-012/account-id',
    description: 'Cloudflare account id or other 32-character hexadecimal id',
    fix: 'Replace the id with a placeholder such as <account-id>, or read it from an environment variable.',
    find: (text) => text.match(/\b[0-9a-f]{32}\b/gi) ?? [],
  },
  {
    id: 'CONF-012/wrangler-account-id',
    description: 'account_id written in Wrangler configuration',
    fix: 'Delete account_id from the Wrangler file; set CLOUDFLARE_ACCOUNT_ID in the environment.',
    find: (text) => text.match(/^\s*"?account_id"?\s*[=:]/gm) ?? [],
  },
  {
    id: 'CONF-020/absolute-path',
    description: 'absolute path of a workstation',
    fix: 'Use a path relative to the repository, or a placeholder such as <project>/src.',
    find: (text) =>
      text.match(/(\/home\/[A-Za-z0-9_.-]+|\/Users\/[A-Za-z0-9_.-]+|[A-Za-z]:\\Users\\[A-Za-z0-9_.-]+)/g) ?? [],
  },
  {
    id: 'CONF-021/ip-address',
    description: 'IPv4 or IPv6 address outside documentation ranges',
    fix: 'Use an address from the documentation ranges: 192.0.2.x, 198.51.100.x, 203.0.113.x or 2001:db8::/32.',
    find: (text) => {
      const out = [];
      for (const m of matchAll(/(?<![\d.])(\d{1,3}(?:\.\d{1,3}){3})(?![\d.])/g, text)) {
        const ip = m[1];
        if (ip.split('.').every((o) => Number(o) <= 255) && !isAllowedIPv4(ip)) out.push(ip);
      }
      for (const m of matchAll(IPV6_RE, text)) {
        if (!isAllowedIPv6(m[0])) out.push(m[0]);
      }
      return out;
    },
  },
  {
    id: 'CONF-025/hidden-character',
    description: 'invisible or direction-changing Unicode character',
    fix: 'Delete the character (it hides code or instructions from the reader); retype the line if needed.',
    find: (text) =>
      (text.match(HIDDEN_RE) ?? []).map(
        (c) => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'),
      ),
  },
  {
    id: 'CONF-032/workers-dev',
    description: 'workers.dev address without the maintainer pseudonym',
    fix: 'Use the address <name>.LeCyberBreton.workers.dev.',
    find: (text) => {
      const out = [];
      for (const m of matchAll(/\b[a-z0-9-]+\.([a-z0-9-]+)\.workers\.dev\b/gi, text)) {
        if (m[1].toLowerCase() !== MAINTAINER.toLowerCase()) out.push(m[0]);
      }
      return out;
    },
  },
  {
    id: 'CONF-041/email',
    description: 'email address outside reserved domains',
    fix: 'Use a fictional address under example.com, example.org or .test.',
    find: (text) => {
      const out = [];
      for (const m of matchAll(EMAIL_RE, text)) {
        if (!isAllowedEmail(m[0], m[1])) out.push(m[0]);
      }
      return out;
    },
  },
  {
    id: 'CONF-043/phone',
    description: 'phone number in a real format',
    fix: 'Replace the number with a placeholder such as +33 X XX XX XX XX.',
    find: (text) =>
      text.match(/(?<![\w+])(?:\+33[ .-]?|0)[1-9](?:[ .-]?\d{2}){4}(?!\w)/g) ?? [],
  },
];

// File name rules (CONF-011, CONF-022, CONF-031).
export const PATH_RULES = [
  {
    id: 'CONF-011/env-file',
    description: 'real environment file',
    fix: 'Untrack the file (git rm --cached <file>) and commit a .env.example with fictional values.',
    test: (p) => /(^|\/)(\.env(\..+)?|\.dev\.vars(\..+)?)$/.test(p) && !/\.example$/.test(p),
  },
  {
    id: 'CONF-010/key-file',
    description: 'key or certificate file',
    fix: 'Untrack the file (git rm --cached <file>), revoke the key and keep it outside the repository.',
    test: (p) => /\.(pem|key|p12|pfx)$/i.test(p) || /(^|\/)id_(rsa|ed25519|ecdsa)/.test(p),
  },
  {
    id: 'CONF-022/system-file',
    description: 'operating system or local settings file',
    fix: 'Untrack the file (git rm --cached <file>) and add it to .gitignore.',
    test: (p) => /(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$/i.test(p) || /\.local\.[^/]+$/.test(p),
  },
  {
    id: 'CONF-031/tool-file',
    description: 'file named after an AI tool',
    fix: 'Rename the file: only AGENTS.md may hold agent instructions.',
    test: (p) => TOOL_NAMES_RE.test(p.replace(/[._/-]/g, ' ')),
  },
];

// Files that legitimately contain text matching the rules.
export const EXCLUDED_PATHS = [/^LICENSE$/, /(^|\/)package-lock\.json$/];

// Image metadata (CONF-023).
export function hasImageMetadata(path, buffer) {
  if (/\.jpe?g$/i.test(path)) return buffer.includes(Buffer.from('Exif\0\0'));
  if (/\.png$/i.test(path)) return buffer.includes(Buffer.from('eXIf'));
  return false;
}

// Commit message format (COM-020 to COM-022), also applied to pull request titles (PR-010).
export const COMMIT_TYPES = ['feat', 'fix', 'docs', 'chore', 'refactor', 'test', 'ci', 'build', 'perf', 'security'];
const SUBJECT_RE = /^([a-z]+)(\([^()\s]+\))?(!)?: (\S.*)$/;
export const MAX_SUBJECT_LENGTH = 72;

// options.allowFixup: git's own "fixup!" messages, for the local hook only.
// options.allowGenerated: messages git writes itself ("Merge ...", "Revert ...").
// options.maxLength: Infinity for the Dependabot robot (COM-024).
export function checkSubject(subject, { allowFixup = false, allowGenerated = false, maxLength = MAX_SUBJECT_LENGTH } = {}) {
  if (allowGenerated && /^(Merge |Revert ")/.test(subject)) return [];
  if (allowFixup && /^(fixup|squash|amend)! /.test(subject)) return [];
  const findings = [];
  const m = subject.match(SUBJECT_RE);
  if (!m) findings.push({ rule: 'COM-020/format', match: subject });
  else if (!COMMIT_TYPES.includes(m[1])) findings.push({ rule: 'COM-021/type', match: `"${m[1]}" is not an allowed type` });
  if (subject.length > maxLength) findings.push({ rule: 'COM-022/length', match: `${subject.length} characters (max ${maxLength})` });
  return findings;
}

// Fixes for the checks that are not content or path rules.
const OTHER_FIXES = {
  'CONF-001': 'Set the identity (COM-001), then rewrite the commits: git rebase origin/main --exec "git commit --amend --no-edit --reset-author -S"',
  'CONF-003': 'Run export TZ=UTC before committing (COM-030); rebase with TZ=UTC to fix existing commits.',
  'COM-020/format': 'Write the first line as "type: short description", for example "fix: handle an empty form" (optional scope: "fix(api): ...").',
  'COM-021/type': `Use one of the allowed types: ${COMMIT_TYPES.join(', ')}.`,
  'COM-022/length': 'Shorten the first line to 72 characters; put the details in the body. Reword with git commit --amend (last commit), git rebase -i, or by editing the pull request title.',
  'CONF-023/image-metadata': 'Strip the metadata from the image (for example exiftool -all= <file>) and commit it again.',
};

// How to fix a finding, from its rule id ("CONF-020/absolute-path" or "CONF-001").
export function fixFor(id) {
  const rule = [...CONTENT_RULES, ...PATH_RULES].find((r) => r.id === id);
  return rule?.fix ?? OTHER_FIXES[id];
}

// Prints findings ("<where>  [<rule>]  <match>"), then one fix per rule.
export function report(findings, specPath, fix = fixFor) {
  for (const f of findings) console.error(`${f.path}  [${f.rule}]  ${f.match}`);
  console.error('\nHow to fix:');
  for (const rule of new Set(findings.map((f) => f.rule))) console.error(`  [${rule}]  ${fix(rule)}`);
  console.error(`\n${findings.length} finding(s). See ${specPath}`);
}

export function scanText(text) {
  const findings = [];
  for (const rule of CONTENT_RULES) {
    for (const match of rule.find(text)) findings.push({ rule: rule.id, match });
  }
  return findings;
}

// Scans a commit message. These two exact lines are only accepted from Dependabot (CONF-005).
export function scanCommitMessage(body, isDependabot) {
  const lines = body.split('\n');
  return scanText((isDependabot ? lines.filter((l) => !DEPENDABOT_TRAILERS.includes(l)) : lines).join('\n'));
}

export function scanPath(path) {
  return PATH_RULES.filter((r) => r.test(path)).map((r) => ({ rule: r.id, match: path }));
}
