// Tests of examples/journalisation/ip.mjs. They show what a project must test
// for JOU-012: no raw IP address leaves the function. Addresses come from the
// documentation ranges (CONF-042).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INVALID, hashIp, normalizeIp, toLogLine, truncateIp } from './ip.mjs';

const KEY = { key: 'a'.repeat(32), keyId: 'k1' };
const OTHER_KEY = { key: 'b'.repeat(32), keyId: 'k2' };

test('IPv4 keeps its first 24 bits', () => {
  assert.equal(truncateIp('192.0.2.123'), '192.0.2.0');
  assert.equal(truncateIp('203.0.113.7'), '203.0.113.0');
});

test('IPv6 keeps its first 48 bits, whatever the way it is written', () => {
  assert.equal(truncateIp('2001:db8:1:2::9'), '2001:db8:1::');
  assert.equal(truncateIp('2001:0db8:0001:0002:0003:0004:0005:0006'), '2001:db8:1::');
  assert.equal(truncateIp('2001:DB8::1'), '2001:db8:0::');
});

test('an IPv4 address inside IPv6 is treated as IPv4', () => {
  assert.equal(truncateIp('::ffff:192.0.2.123'), '192.0.2.0');
  assert.deepEqual(normalizeIp('::ffff:192.0.2.123'), normalizeIp('192.0.2.123'));
});

test('anything that is not an IP address gives "invalid", never the raw value', () => {
  for (const value of ['', 'not-an-ip', '192.0.2.999', '2001:db8::1::2', '192.0.2.1\n{"forged":true}', undefined, null]) {
    assert.equal(truncateIp(value), INVALID, String(value));
    assert.equal(hashIp(value, KEY), INVALID, String(value));
  }
});

test('the hash is stable for one key, differs between keys and between addresses', () => {
  const a = hashIp('192.0.2.123', KEY);
  assert.equal(a, hashIp('192.0.2.123', KEY));
  assert.equal(a, hashIp('::ffff:192.0.2.123', KEY));
  assert.notEqual(a, hashIp('192.0.2.124', KEY));
  assert.notEqual(a.split(':')[1], hashIp('192.0.2.123', OTHER_KEY).split(':')[1]);
  assert.ok(a.startsWith('k1:'));
});

test('the hash refuses a weak key and a missing key id', () => {
  assert.throws(() => hashIp('192.0.2.1', { key: 'short', keyId: 'k1' }));
  assert.throws(() => hashIp('192.0.2.1', { key: 'a'.repeat(32) }));
});

const EVENT = {
  ip: '192.0.2.123',
  actor: 'user-3f9a',
  action: 'login',
  resource: 'session',
  result: 'failure',
  requestId: 'req-1',
};
const OPTIONS = { now: new Date('2026-01-02T03:04:05Z'), eventId: 'evt-1' };

test('no raw IP address leaves in the log line, in either mode', () => {
  const lines = [
    toLogLine(EVENT, OPTIONS),
    toLogLine(EVENT, { ...OPTIONS, ipMode: 'hash', ...KEY }),
    toLogLine({ ...EVENT, ip: '2001:db8:1:2::9' }, OPTIONS),
    toLogLine({ ...EVENT, ip: '::ffff:192.0.2.123' }, OPTIONS),
  ];
  for (const line of lines) {
    assert.ok(!line.includes('192.0.2.123'), line);
    assert.ok(!line.includes('2001:db8:1:2'), line);
    assert.ok(!line.includes('::9'), line);
  }
});

test('the event carries the fields of JOU-011, with a UTC date', () => {
  const event = JSON.parse(toLogLine(EVENT, OPTIONS));
  assert.deepEqual(Object.keys(event).sort(), ['action', 'actor', 'eventId', 'ip', 'requestId', 'resource', 'result', 'time']);
  assert.equal(event.time, '2026-01-02T03:04:05.000Z');
  assert.equal(event.ip, '192.0.2.0');
});

test('a value with a line break cannot forge a second log line', () => {
  const line = toLogLine({ ...EVENT, resource: 'x\n{"result":"success"}' }, OPTIONS);
  assert.ok(!line.includes('\n'));
  assert.equal(JSON.parse(line).resource, 'x\n{"result":"success"}');
});
