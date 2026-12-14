#!/usr/bin/env node
/**
 * Zuromotion - install the Remotion kit into a project.
 * Usage: node install-kit.mjs [--project .] [--dest src/zuromotion] [--with-example] [--force]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith('--')) continue;
  const k = argv[i].slice(2);
  const n = argv[i + 1];
  if (n === undefined || n.startsWith('--')) args[k] = true; else { args[k] = n; i++; }
}

const here = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(here, '..', 'assets');
const project = path.resolve(args.project || '.');
const dest = path.join(project, args.dest || 'src/zuromotion');

const pkgPath = path.join(project, 'package.json');
if (!fs.existsSync(pkgPath)) {
  console.error(`No package.json in ${project}. Create a Remotion project first: npx create-video@latest`);
  process.exit(1);
}
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
if (!deps.remotion) { console.error('This does not look like a Remotion project (no "remotion" dependency).'); process.exit(1); }

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  let n = 0;
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) n += copyDir(s, d);
    else if (fs.existsSync(d) && !args.force) console.log(`keep   ${path.relative(project, d)} (exists, use --force)`);
    else { fs.copyFileSync(s, d); n++; }
  }
  return n;
}

const copied = copyDir(path.join(assets, 'src', 'zuromotion'), dest);
console.log(`kit installed: ${copied} files -> ${path.relative(project, dest)}`);

if (args['with-example']) {
  const exDest = path.join(path.dirname(dest), 'zuromotion-example');
  copyDir(path.join(assets, 'example'), exDest);
  console.log(`example installed -> ${path.relative(project, exDest)} (register ExampleComposition in your Root)`);
}

const need = ['@remotion/captions'].filter((d) => !deps[d]);
if (need.length) console.log(`\nInstall dependencies:\n  npm i ${need.join(' ')}   (use the same version as remotion: npx remotion versions)`);
console.log('\nFonts: load the fonts your theme names with @remotion/google-fonts, e.g. import { loadFont } from "@remotion/google-fonts/Poppins"; loadFont();');
