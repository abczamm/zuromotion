#!/usr/bin/env node
/**
 * Install the Zuromotion skills into an agent's skills folder.
 *
 * Usage:
 *   node scripts/install.mjs --agent claude|antigravity|agents|all [--global] [--dest <dir>] [--only a,b] [--dry]
 *
 * Folders (verify for your agent version, they can differ):
 *   claude       project .claude/skills            global ~/.claude/skills
 *   antigravity  project .agent/skills             global ~/.gemini/antigravity/skills
 *   agents       project .agents/skills            global ~/.agents/skills   (generic Agent Skills layout)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TARGETS = {
  claude: { project: '.claude/skills', global: '.claude/skills' },
  antigravity: { project: '.agent/skills', global: '.gemini/antigravity/skills' },
  agents: { project: '.agents/skills', global: '.agents/skills' },
};

export function resolveDest(agent, { global = false, cwd = process.cwd(), home = os.homedir() } = {}) {
  const t = TARGETS[agent];
  if (!t) throw new Error(`Unknown agent "${agent}". Use claude, antigravity, agents or all.`);
  return global ? path.join(home, t.global) : path.join(cwd, t.project);
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

export function install({ agent, global, dest, only, dry, root }) {
  const skillsDir = path.join(root, 'skills');
  let names = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  if (only) names = names.filter((n) => only.includes(n));
  const dests = dest ? [dest] : (agent === 'all' ? Object.keys(TARGETS) : [agent]).map((a) => resolveDest(a, { global }));
  for (const d of dests) {
    for (const n of names) {
      if (!dry) copyDir(path.join(skillsDir, n), path.join(d, n));
      console.log(`${dry ? 'would install' : 'installed'}  ${n} -> ${d}`);
    }
  }
  return { names, dests };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const get = (k) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : undefined; };
  const agent = get('agent');
  if (!agent && !get('dest')) { console.error('Usage: node scripts/install.mjs --agent claude|antigravity|agents|all [--global] [--dest dir] [--only a,b] [--dry]'); process.exit(1); }
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  install({ agent, global: argv.includes('--global'), dest: get('dest'), only: get('only')?.split(','), dry: argv.includes('--dry'), root });
}
