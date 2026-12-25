import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const projects = readdirSync(root, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && existsSync(join(root, entry.name, 'package.json')))
  .map(entry => entry.name);

for (const project of projects) {
  console.log(`\nInstalling ${project}...`);
  const result = spawnSync('npm', ['install', '--no-audit', '--no-fund'], {
    cwd: join(root, project),
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`\nInstalled dependencies for ${projects.length} projects.`);
