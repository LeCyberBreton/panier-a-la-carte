#!/usr/bin/env node
// Compares the settings of a GitHub repository with the specs (read only).
// Needs the "gh" CLI logged in with admin access to the repository.
// Usage: node test/github/check-settings.mjs [owner/name]
// Exit code: 0 all verified, 1 a setting differs, 2 something was not verified.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { MANUAL, SPEC, checkSettings, parseSpec } from './settings.mjs';

const target = process.argv[2] ?? '{owner}/{repo}';

// Returns the parsed answer, `missing` on HTTP 404, undefined on any other error.
function get(path, missing) {
  try {
    const out = execFileSync('gh', ['api', `repos/${target}${path}`], { stdio: ['ignore', 'pipe', 'pipe'] }).toString('utf8');
    return out.trim() ? JSON.parse(out) : true; // 204 No Content
  } catch (error) {
    if (String(error.stderr).includes('HTTP 404')) return missing;
    return undefined;
  }
}

const repo = get('');
if (!repo?.permissions?.admin) {
  console.error('Cannot read the settings: "gh auth status" must show an account with admin access to this repository.');
  process.exit(2);
}

const rulesets = get('/rulesets');
const main = rulesets?.find((r) => r.name === 'Main');
const environments = get('/environments');

// Branches and tags that may deploy to an environment, as "branch main" or
// "tag v*". Empty without the environment, undefined if the API did not answer.
function deploymentPolicies(name) {
  if (!environments?.environments?.some((e) => e.name === name)) return [];
  const answer = get(`/environments/${name}/deployment-branch-policies`, { branch_policies: [] });
  return answer?.branch_policies.map((p) => `${p.type} ${p.name}`);
}
const preproduction = deploymentPolicies('preproduction');
const production = deploymentPolicies('production');

const data = {
  repo,
  reporting: get('/private-vulnerability-reporting'),
  alerts: get('/vulnerability-alerts', false),
  securityUpdates: get('/automated-security-fixes', { enabled: false }),
  actions: get('/actions/permissions'),
  selectedActions: get('/actions/permissions/selected-actions', null),
  workflowPermissions: get('/actions/permissions/workflow'),
  forkApproval: get('/actions/permissions/fork-pr-contributor-approval'),
  // No ruleset named "Main" is a failure, not an unverified setting.
  ruleset: rulesets === undefined ? undefined : main ? get(`/rulesets/${main.id}`) : null,
  deploymentPolicies: environments && preproduction && production ? { preproduction, production } : undefined,
  hooks: get('/hooks'),
  deployKeys: get('/keys'),
  collaborators: get('/collaborators'),
};
// selected-actions does not exist unless "selected" is chosen: GH-030 then fails.
if (data.selectedActions === undefined && data.actions && data.actions.allowed_actions !== 'selected') {
  data.selectedActions = null;
}

const result = checkSettings(data, parseSpec(readFileSync(SPEC, 'utf8').replace(/\r\n/g, '\n')));

for (const c of result.failed) console.error(`[${c.id}]  differs from the spec. Fix: ${c.fix}`);
for (const c of result.warnings) console.warn(`warning: [${c.id}]  ${c.fix}`);
for (const c of result.unverified) console.warn(`not verified: [${c.id}]  the API did not answer; check it by hand.`);
console.log(`\n${repo.full_name}: ${result.passed.length} ok, ${result.failed.length} to fix, ${result.warnings.length} warning(s), ${result.unverified.length} not verified.`);
console.log(`Always check by hand:\n${MANUAL.map((m) => `  - ${m}`).join('\n')}`);
if (result.failed.length > 0) {
  console.log(`See ${SPEC}`);
  process.exit(1);
}
process.exit(result.unverified.length > 0 ? 2 : 0);
