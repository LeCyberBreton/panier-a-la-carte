// Expected GitHub settings (documentation/specs/3_reglages_github.md), used by
// test/github/check-settings.mjs and its tests. No network access here.
export const SPEC = 'documentation/specs/3_reglages_github.md';
export const MAINTAINER = 'LeCyberBreton';
const GITHUB_ACTIONS_APP = 15368;

// Settings the API cannot read with a repository token: check them by hand.
export const MANUAL = [
  'GH-001 to GH-007: account settings (emails, signing key, app access, two-factor, tokens)',
  'GH-023: code scanning, once the project has application code',
  'GH-051 and GH-052: deployment secrets and the scope of their token',
];

// Reads the lists written in the spec, so that they exist in one place only (DOC-006).
export function parseSpec(text) {
  const actions = text.match(/\*\*GH-030\*\*[\s\S]*?```text\n([\s\S]*?)```/);
  const checks = text.match(/\*\*\+ Add checks\*\*([\s\S]*?)Source/);
  const expected = {
    actions: actions ? actions[1].split(',').map((l) => l.trim()).filter(Boolean) : [],
    checks: checks ? [...checks[1].matchAll(/`([^`]+)`/g)].map((m) => m[1]) : [],
  };
  // An empty list would let the check pass without verifying anything. A space
  // or a line break inside an action means that a comma is missing.
  if (!actions || expected.checks.length === 0 || expected.actions.some((a) => /\s/.test(a))) {
    throw new Error(`cannot read the allowed actions or the required checks from ${SPEC}`);
  }
  return expected;
}

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
const rule = (d, type) => d.ruleset?.rules?.find((r) => r.type === type);
const UI = {
  general: 'Settings > General',
  security: 'Settings > Advanced Security',
  actions: 'Settings > Actions > General',
  ruleset: 'Settings > Rules > Rulesets > Main',
};

// needs: data keys the check reads. A missing key means "not verified", never "ok".
export const CHECKS = [
  { id: 'GH-010', needs: ['repo'], fix: `${UI.general}: untick "Template repository".`,
    ok: (d) => d.repo.is_template === false },
  { id: 'GH-011', needs: ['repo'], fix: `${UI.general} > Features: untick Wiki and Projects, tick Issues.`,
    ok: (d) => !d.repo.has_wiki && !d.repo.has_projects && d.repo.has_issues },
  { id: 'GH-012', needs: ['repo'], fix: `${UI.general} > Pull Requests: allow squash merging only, default message "Pull request title".`,
    ok: (d) => d.repo.allow_squash_merge && !d.repo.allow_merge_commit && !d.repo.allow_rebase_merge
      && d.repo.squash_merge_commit_title === 'PR_TITLE' },
  { id: 'GH-013', needs: ['repo'], fix: `${UI.general} > Pull Requests: tick "Automatically delete head branches".`,
    ok: (d) => d.repo.delete_branch_on_merge === true },
  { id: 'GH-020', needs: ['reporting'], fix: `${UI.security}: enable "Private vulnerability reporting".`,
    ok: (d) => d.reporting.enabled === true },
  { id: 'GH-021', needs: ['alerts', 'securityUpdates'], fix: `${UI.security}: enable "Dependabot alerts" and "Dependabot security updates".`,
    ok: (d) => d.alerts === true && d.securityUpdates.enabled === true },
  { id: 'GH-022', needs: ['repo'], fix: `${UI.security}: enable "Secret scanning" and "Push protection".`,
    ok: (d) => d.repo.security_and_analysis?.secret_scanning?.status === 'enabled'
      && d.repo.security_and_analysis?.secret_scanning_push_protection?.status === 'enabled' },
  { id: 'GH-030', needs: ['actions', 'selectedActions'], fix: `${UI.actions}: allow selected actions, GitHub-owned only, plus exactly the list written in GH-030.`,
    ok: (d, e) => d.actions.allowed_actions === 'selected' && d.selectedActions?.github_owned_allowed === true
      && d.selectedActions.verified_allowed === false && sameSet(d.selectedActions.patterns_allowed ?? [], e.actions) },
  { id: 'GH-031', needs: ['actions'], fix: `${UI.actions}: tick "Require actions to be pinned to a full-length commit SHA".`,
    ok: (d) => d.actions.sha_pinning_required === true },
  { id: 'GH-032', needs: ['workflowPermissions'], fix: `${UI.actions} > Workflow permissions: "Read repository contents and packages permissions".`,
    ok: (d) => d.workflowPermissions.default_workflow_permissions === 'read' },
  { id: 'GH-033', needs: ['workflowPermissions'], fix: `${UI.actions}: untick "Allow GitHub Actions to create and approve pull requests".`,
    ok: (d) => d.workflowPermissions.can_approve_pull_request_reviews === false },
  { id: 'GH-034', needs: ['forkApproval'], fix: `${UI.actions} > Fork pull request workflows: approval for all external contributors.`,
    ok: (d) => d.forkApproval.approval_policy === 'all_external_contributors' },
  { id: 'GH-040', needs: ['ruleset'], fix: `${UI.ruleset}: enforcement "Active", target "Include default branch".`,
    ok: (d) => d.ruleset?.enforcement === 'active' && d.ruleset.conditions?.ref_name?.include?.includes('~DEFAULT_BRANCH') },
  { id: 'GH-041', needs: ['ruleset'], fix: `${UI.ruleset}: tick "Restrict deletions" and "Block force pushes".`,
    ok: (d) => Boolean(rule(d, 'deletion') && rule(d, 'non_fast_forward')) },
  { id: 'GH-042', needs: ['ruleset'], fix: `${UI.ruleset}: require a pull request, merge method "Squash" only, 0 approvals.`,
    ok: (d) => {
      const p = rule(d, 'pull_request')?.parameters;
      return Boolean(p) && sameSet(p.allowed_merge_methods ?? [], ['squash']) && p.required_approving_review_count === 0;
    } },
  { id: 'GH-043', needs: ['ruleset'], fix: `${UI.ruleset}: tick "Require signed commits" and "Require linear history".`,
    ok: (d) => Boolean(rule(d, 'required_signatures') && rule(d, 'required_linear_history')) },
  { id: 'GH-044', needs: ['ruleset'], fix: `${UI.ruleset}: require exactly the checks listed in the spec, source "GitHub Actions".`,
    ok: (d, e) => {
      const required = rule(d, 'required_status_checks')?.parameters?.required_status_checks ?? [];
      return sameSet(required.map((c) => c.context), e.checks) && required.every((c) => c.integration_id === GITHUB_ACTIONS_APP);
    } },
  { id: 'GH-045', needs: ['ruleset'], fix: `${UI.ruleset}: empty the bypass list.`,
    ok: (d) => Array.isArray(d.ruleset?.bypass_actors) && d.ruleset.bypass_actors.length === 0 },
  { id: 'GH-050', needs: ['deploymentPolicies'], fix: 'Settings > Environments: limit "preproduction" to the branch "main" and "production" to the tag "v*", with no other rule.',
    ok: (d) => sameSet(d.deploymentPolicies.preproduction ?? [], ['branch main'])
      && sameSet(d.deploymentPolicies.production ?? [], ['tag v*']) },
  { id: 'GH-060', needs: ['repo'], fix: 'Settings > Pages: disable it, unless a spec records the need.',
    ok: (d) => d.repo.has_pages === false },
  { id: 'GH-061', level: 'warning', needs: ['hooks', 'deployKeys'], fix: 'Remove webhooks and deploy keys, or record the need in a spec.',
    ok: (d) => d.hooks.length === 0 && d.deployKeys.length === 0 },
  { id: 'GH-062', needs: ['collaborators'], fix: 'Settings > Collaborators: keep the maintainer only.',
    ok: (d) => d.collaborators.length === 1 && d.collaborators[0].login === MAINTAINER },
];

export function checkSettings(data, expected) {
  const result = { failed: [], warnings: [], unverified: [], passed: [] };
  for (const check of CHECKS) {
    if (check.needs.some((key) => data[key] === undefined)) result.unverified.push(check);
    else if (check.ok(data, expected)) result.passed.push(check);
    else result[check.level === 'warning' ? 'warnings' : 'failed'].push(check);
  }
  return result;
}
