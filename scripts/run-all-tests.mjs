import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const projects = readdirSync(root, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && existsSync(join(root, entry.name, 'package.json')))
  .map(entry => entry.name)
  .sort();

let failed = 0;
for (const project of projects) {
  console.log(`\n=== ${project} ===`);
  const result = spawnSync('npm', ['test'], {
    cwd: join(root, project),
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) failed++;
}

console.log(`\n${projects.length - failed}/${projects.length} project test suites passed.`);
process.exit(failed ? 1 : 0);
