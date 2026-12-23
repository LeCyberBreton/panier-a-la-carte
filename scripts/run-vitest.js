// Starts Vitest from the project path spelled as the file system spells it.
// On Windows, a terminal may use a lower-case drive letter ("c:"). Vitest then
// loads twice and every test file fails with "failed to find the current
// suite".
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { join } from "node:path";

const root = realpathSync.native(process.cwd());
const vitest = join(root, "node_modules", "vitest", "vitest.mjs");
const result = spawnSync(process.execPath, [vitest, ...process.argv.slice(2)], {
  cwd: root,
  stdio: "inherit",
});
if (result.error) {
  throw result.error;
}
process.exitCode = result.status ?? 1;
