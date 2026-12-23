// Tests of the settings rules with a fictional repository: a conforming
// snapshot passes, each deviation is reported under its requirement, and a
// missing API answer is never counted as conforming.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHECKS, SPEC, checkSettings, parseSpec } from './settings.mjs';

const expected = { actions: ['example/action@*'], checks: ['a / one', 'two'] };

const conforming = () => ({
  repo: {
    full_name: 'example/project', is_template: false, has_wiki: false, has_projects: false, has_issues: true,
    allow_squash_merge: true, allow_merge_commit: false, allow_rebase_merge: false,
    squash_merge_commit_title: 'PR_TITLE', delete_branch_on_merge: true, has_pages: false,
    security_and_analysis: { secret_scanning: { status: 'enabled' }, secret_scanning_push_protection: { status: 'enabled' } },
  },
  reporting: { enabled: true },
  alerts: true,
  securityUpdates: { enabled: true },
  actions: { allowed_actions: 'selected', sha_pinning_required: true },
  selectedActions: { github_owned_allowed: true, verified_allowed: false, patterns_allowed: ['example/action@*'] },
  workflowPermissions: { default_workflow_permissions: 'read', can_approve_pull_request_reviews: false },
  forkApproval: { approval_policy: 'all_external_contributors' },
  ruleset: {
    enforcement: 'active',
    conditions: { ref_name: { include: ['~DEFAULT_BRANCH'] } },
    bypass_actors: [],
    rules: [
      { type: 'deletion' },
      { type: 'non_fast_forward' },
      { type: 'pull_request', parameters: { allowed_merge_methods: ['squash'], required_approving_review_count: 0 } },
      { type: 'required_signatures' },
      { type: 'required_linear_history' },
      { type: 'required_status_checks', parameters: { required_status_checks: [
        { context: 'two', integration_id: 15368 }, { context: 'a / one', integration_id: 15368 }] } },
    ],
  },
  deploymentPolicies: { preproduction: ['branch main'], production: ['tag v*'] },
  hooks: [],
  deployKeys: [],
  collaborators: [{ login: 'LeCyberBreton' }],
});

const without = (d, type) => { d.ruleset.rules = d.ruleset.rules.filter((r) => r.type !== type); };
const param = (d, type) => d.ruleset.rules.find((r) => r.type === type).parameters;

// One deviation per requirement.
const DEVIATIONS = {
  'GH-010': (d) => { d.repo.is_template = true; },
  'GH-011': (d) => { d.repo.has_wiki = true; },
  'GH-012': (d) => { d.repo.allow_merge_commit = true; },
  'GH-013': (d) => { d.repo.delete_branch_on_merge = false; },
  'GH-020': (d) => { d.reporting.enabled = false; },
  'GH-021': (d) => { d.alerts = false; },
  'GH-022': (d) => { d.repo.security_and_analysis.secret_scanning.status = 'disabled'; },
  'GH-030': (d) => { d.selectedActions.patterns_allowed.push('example/other@*'); },
  'GH-031': (d) => { d.actions.sha_pinning_required = false; },
  'GH-032': (d) => { d.workflowPermissions.default_workflow_permissions = 'write'; },
  'GH-033': (d) => { d.workflowPermissions.can_approve_pull_request_reviews = true; },
  'GH-034': (d) => { d.forkApproval.approval_policy = 'first_time_contributors'; },
  'GH-040': (d) => { d.ruleset.enforcement = 'disabled'; },
  'GH-041': (d) => without(d, 'non_fast_forward'),
  'GH-042': (d) => { param(d, 'pull_request').allowed_merge_methods.push('merge'); },
  'GH-043': (d) => without(d, 'required_signatures'),
  'GH-044': (d) => { param(d, 'required_status_checks').required_status_checks.pop(); },
  'GH-045': (d) => { d.ruleset.bypass_actors.push({ actor_type: 'RepositoryRole' }); },
  'GH-050': (d) => { d.deploymentPolicies.production = []; },
  'GH-060': (d) => { d.repo.has_pages = true; },
  'GH-061': (d) => { d.hooks.push({}); },
  'GH-062': (d) => { d.collaborators.push({ login: 'jean' }); },
};

const ids = (list) => list.map((c) => c.id);

test('a conforming repository passes every check', () => {
  const r = checkSettings(conforming(), expected);
  assert.deepEqual([ids(r.failed), ids(r.warnings), ids(r.unverified)], [[], [], []]);
});

test('every check has a deviation sample and a fix', () => {
  assert.deepEqual(Object.keys(DEVIATIONS), ids(CHECKS));
  for (const c of CHECKS) assert.ok(c.fix, c.id);
});

for (const [id, change] of Object.entries(DEVIATIONS)) {
  test(`${id} reports its deviation`, () => {
    const data = conforming();
    change(data);
    const r = checkSettings(data, expected);
    assert.deepEqual(ids([...r.failed, ...r.warnings]), [id]);
  });
}

test('GH-050 refuses any other branch, tag or missing environment', () => {
  for (const policies of [
    {},
    { production: ['tag v*'] },
    { preproduction: ['branch main'] },
    { preproduction: ['branch main'], production: ['branch main'] },
    { preproduction: ['branch main'], production: ['branch v*'] },
    { preproduction: ['branch main'], production: ['tag v*', 'branch main'] },
    { preproduction: ['tag main'], production: ['tag v*'] },
  ]) {
    const r = checkSettings({ ...conforming(), deploymentPolicies: policies }, expected);
    assert.deepEqual(ids(r.failed), ['GH-050'], JSON.stringify(policies));
  }
});

test('a missing answer is "not verified", never "ok"', () => {
  const r = checkSettings({}, expected);
  assert.equal(r.passed.length, 0);
  assert.equal(r.unverified.length, CHECKS.length);
});

test('a missing ruleset fails the ruleset checks', () => {
  const r = checkSettings({ ...conforming(), ruleset: null }, expected);
  assert.deepEqual(ids(r.failed), ['GH-040', 'GH-041', 'GH-042', 'GH-043', 'GH-044', 'GH-045']);
});

test('the expected lists can be read from the spec', () => {
  const e = parseSpec(readFileSync(SPEC, 'utf8').replace(/\r\n/g, '\n'));
  assert.ok(e.checks.includes('docs / check'));
  assert.ok(e.checks.includes('checks'));
  assert.deepEqual(e.actions, ['ossf/scorecard-action@*', 'astral-sh/setup-uv@*']);
  assert.throws(() => parseSpec('# nothing here'), /cannot read/);
});

test('the allowed actions are separated by commas', () => {
  const spec = (list) => `**GH-030**\n\`\`\`text\n${list}\n\`\`\`\n**+ Add checks** \`two\` Source`;
  const actions = (list) => parseSpec(spec(list)).actions;
  assert.deepEqual(actions('example/one@*'), ['example/one@*']);
  assert.deepEqual(actions('  example/one@*, example/two@*'), ['example/one@*', 'example/two@*']);
  assert.deepEqual(actions('example/one@*,example/two@*'), ['example/one@*', 'example/two@*']);
  assert.throws(() => actions('example/one@*\nexample/two@*'), /cannot read/);
  assert.throws(() => actions('example/one@* example/two@*'), /cannot read/);
});
