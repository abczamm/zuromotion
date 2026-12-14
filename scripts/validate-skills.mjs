#!/usr/bin/env node
/**
 * Validate every skill in ./skills: frontmatter, naming, size, referenced files, cross-skill links, script syntax.
 * Usage: node scripts/validate-skills.mjs [--dir skills]
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2];
  }
  return { data, body: m[2] };
}

export function validateSkill(dir, allNames) {
  const errors = [];
  const warns = [];
  const folder = path.basename(dir);
  const skillFile = path.join(dir, 'SKILL.md');
  if (!fs.existsSync(skillFile)) return { errors: [`${folder}: missing SKILL.md`], warns };
  const text = fs.readFileSync(skillFile, 'utf8');
  const fm = parseFrontmatter(text);
  if (!fm) return { errors: [`${folder}: missing or malformed frontmatter`], warns };
  const { name, description } = fm.data;
  if (!name) errors.push(`${folder}: frontmatter has no name`);
  else {
    if (name !== folder) errors.push(`${folder}: name "${name}" must equal the folder name`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) errors.push(`${folder}: invalid name "${name}" (lowercase letters, digits, hyphens, max 64)`);
  }
  if (!description) errors.push(`${folder}: frontmatter has no description`);
  else {
    if (description.length > 1024) errors.push(`${folder}: description is ${description.length} chars (max 1024)`);
    if (/^["'>|]/.test(description)) warns.push(`${folder}: description starts with a YAML quote or block marker; keep it a plain single line`);
    else if (/:\s/.test(description)) errors.push(`${folder}: description contains ": " which breaks plain YAML scalars; use a hyphen`);
    if (/\s#/.test(description)) errors.push(`${folder}: description contains " #" which YAML treats as a comment`);
    if (!/\bUse (when|this|before|for)\b/i.test(description)) warns.push(`${folder}: description should say when to use the skill ("Use when ...")`);
    if (description.length < 120) warns.push(`${folder}: description is short; add trigger words`);
  }
  const bodyLines = fm.body.split('\n').length;
  if (bodyLines > 500) errors.push(`${folder}: SKILL.md body has ${bodyLines} lines (max 500)`);

  const refs = new Set([...fm.body.matchAll(/`((?:references|scripts|assets)\/[A-Za-z0-9_./-]+)`/g)].map((m) => m[1]));
  for (const r of refs) if (!fs.existsSync(path.join(dir, r))) errors.push(`${folder}: references missing file ${r}`);
  // skill names only: ignore folder paths such as src/zuromotion-example/
  for (const m of fm.body.matchAll(/(?<![\w/.-])(zuromotion(?:-[a-z]+)?)(?![\w/-])/g)) {
    if (!allNames.has(m[1])) errors.push(`${folder}: mentions unknown skill ${m[1]}`);
  }

  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(dir)) {
    if (f.endsWith('.mjs')) {
      const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
      if (r.status !== 0) errors.push(`${folder}: syntax error in ${path.relative(dir, f)}: ${(r.stderr || '').split('\n')[0]}`);
    }
    if (f.endsWith('.md') && f !== skillFile) {
      const lines = fs.readFileSync(f, 'utf8').split('\n');
      if (lines.length > 300 && !/^#{1,3}\s*Contents/mi.test(lines.join('\n'))) warns.push(`${folder}: ${path.relative(dir, f)} has ${lines.length} lines and no Contents section`);
    }
    if (/TODO|FIXME/.test(fs.readFileSync(f, 'utf8')) && !f.endsWith('.mjs')) warns.push(`${folder}: ${path.relative(dir, f)} contains TODO or FIXME`);
  }
  return { errors, warns };
}

export function validateAll(skillsDir) {
  const dirs = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path.join(skillsDir, e.name));
  const names = new Set(dirs.map((d) => path.basename(d)));
  const result = { skills: dirs.length, errors: [], warns: [] };
  for (const d of dirs) { const r = validateSkill(d, names); result.errors.push(...r.errors); result.warns.push(...r.warns); }
  return result;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--dir');
  const dir = i >= 0 ? process.argv[i + 1] : path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills');
  const r = validateAll(dir);
  for (const w of r.warns) console.log(`WARN  ${w}`);
  for (const e of r.errors) console.log(`ERROR ${e}`);
  console.log(`\n${r.skills} skills checked: ${r.errors.length} errors, ${r.warns.length} warnings`);
  process.exit(r.errors.length ? 1 : 0);
}
