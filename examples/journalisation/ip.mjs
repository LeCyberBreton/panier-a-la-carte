// Example for JOU-012 (documentation/specs/17_journalisation.md): turn an IP
// address into a pseudonym BEFORE it is written to a security log. Copy this
// file into a project, or delete the examples folder if the project keeps no
// IP address in its logs. No dependency: Node.js only.
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';

// What is written when the input is not an IP address. A log never gets the raw value.
export const INVALID = 'invalid';

// IPv6 address -> eight groups of 16 bits (numbers), or null.
function ipv6Groups(address) {
  const [head, tail, ...extra] = address.split('::');
  if (extra.length > 0) return null;
  const toGroups = (part) => (part ? part.split(':') : []);
  let first = toGroups(head);
  let last = tail === undefined ? [] : toGroups(tail);
  // Embedded IPv4 ("::ffff:192.0.2.1"): its 32 bits make two groups.
  const lastGroups = tail === undefined ? first : last;
  const v4 = lastGroups.at(-1)?.includes('.') ? lastGroups.pop() : null;
  if (v4) {
    const [a, b, c, d] = v4.split('.').map(Number);
    lastGroups.push(((a << 8) | b).toString(16), ((c << 8) | d).toString(16));
  }
  if (tail === undefined) first = lastGroups;
  else last = lastGroups;
  const missing = 8 - first.length - last.length;
  if (tail === undefined ? missing !== 0 : missing < 1) return null;
  return [...first, ...Array(tail === undefined ? 0 : missing).fill('0'), ...last].map((g) => parseInt(g, 16));
}

// Canonical form of an address: IPv4 dotted, or IPv6 as eight lowercase groups.
// An IPv4 address carried inside IPv6 ("::ffff:192.0.2.1") is treated as IPv4.
export function normalizeIp(ip) {
  const text = String(ip).trim();
  const version = isIP(text);
  if (version === 4) return { version, groups: text.split('.').map(Number) };
  if (version !== 6) return null;
  const groups = ipv6Groups(text);
  if (!groups) return null;
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
    return { version: 4, groups: [groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255] };
  }
  return { version, groups };
}

// Truncation: IPv4 keeps the first 24 bits, IPv6 the first 48 bits.
// 192.0.2.123 -> 192.0.2.0 ; 2001:db8:1:2::9 -> 2001:db8:1::
export function truncateIp(ip) {
  const n = normalizeIp(ip);
  if (!n) return INVALID;
  if (n.version === 4) return `${n.groups.slice(0, 3).join('.')}.0`;
  return `${n.groups.slice(0, 3).map((g) => g.toString(16)).join(':')}::`;
}

// Keyed hash: the same address gives the same pseudonym while the key lives,
// so repeated attempts stay visible; changing the key (rotation) cuts the link
// between periods. The key MUST be secret and random (at least 32 bytes), and
// renewed on a schedule written in the spec: without it, the 2^32 IPv4
// addresses could be tried one by one.
export function hashIp(ip, { key, keyId }) {
  if (!key || Buffer.byteLength(key) < 32) throw new Error('hashIp: the key must hold at least 32 bytes');
  if (!keyId) throw new Error('hashIp: a key id is required, so that logs say which key made the pseudonym');
  const n = normalizeIp(ip);
  if (!n) return INVALID;
  const canonical = n.version === 4 ? n.groups.join('.') : n.groups.map((g) => g.toString(16)).join(':');
  const digest = createHmac('sha256', key).update(canonical).digest('hex').slice(0, 32);
  return `${keyId}:${digest}`;
}

// What a security log event looks like (JOU-011, JOU-012, JOU-023). The IP
// address is pseudonymized here: nothing downstream ever sees the raw value.
// options.ipMode: "truncate" (default) or "hash" (then options.key and keyId).
export function securityEvent(event, options = {}) {
  const { ipMode = 'truncate', now = new Date(), eventId } = options;
  const ip = ipMode === 'hash' ? hashIp(event.ip, options) : truncateIp(event.ip);
  return {
    time: now.toISOString(), // UTC
    eventId,
    actor: event.actor, // pseudonymous identifier, never an email or a name
    action: event.action,
    resource: event.resource,
    result: event.result,
    requestId: event.requestId,
    ip,
  };
}

// One line per event, as JSON: line breaks and control characters in values are
// escaped by JSON.stringify, so an attacker cannot forge a second log line (JOU-023).
export function toLogLine(event, options) {
  return JSON.stringify(securityEvent(event, options));
}
