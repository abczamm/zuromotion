import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintSource } from '../skills/zuromotion-qa/scripts/lint-remotion.mjs';
import { parseDetectors, evaluate } from '../skills/zuromotion-qa/scripts/motion-check.mjs';
import { pickTimes } from '../skills/zuromotion-qa/scripts/contact-sheet.mjs';
import { stripTags, supportsTags, prepareText } from '../skills/zuromotion-voice/scripts/vo.mjs';
import { validateAll, validateSkill } from '../scripts/validate-skills.mjs';
import { resolveDest, install } from '../scripts/install.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

test('lint flags non-deterministic and stiff code', () => {
  const ids = lintSource('a.tsx', `const r = Math.random(); const s = { transition: 'all 1s' }; <img src="a"/>; const t = Date.now(); setTimeout(() => {}, 1)`).map((i) => i.id);
  for (const id of ['NO_MATH_RANDOM', 'NO_CSS_TRANSITION', 'USE_IMG', 'NO_DATE_NOW', 'NO_TIMERS']) assert.ok(ids.includes(id), id);
});

test('lint ignores comments and passes clean code', () => {
  const issues = lintSource('a.tsx', `// Math.random() is bad\n/* transition: x */\nconst x = spring({ frame, fps, config: SPRING.pop });`);
  assert.equal(issues.filter((i) => i.level === 'ERROR').length, 0);
});

test('lint warns about default springs', () => {
  const ids = lintSource('a.tsx', `spring({frame,fps}); spring({frame,fps}); spring({frame,fps});`).map((i) => i.id);
  assert.ok(ids.includes('DEFAULT_SPRINGS'));
});

test('lint warns about linear interpolate but not when a spring or easing is used', () => {
  const linear = `interpolate(a,[0,1],[0,1]); interpolate(b,[0,1],[0,1]);`;
  assert.ok(lintSource('a.tsx', linear).some((i) => i.id === 'LINEAR_MOTION'));
  assert.ok(!lintSource('a.tsx', linear + ` const p = spring({frame, fps, config: SPRING.pop});`).some((i) => i.id === 'LINEAR_MOTION'));
  assert.ok(!lintSource('a.tsx', `interpolate(a,[0,1],[0,1],{easing: EASE.out}); interpolate(b,[0,1],[0,1],{easing: EASE.out});`).some((i) => i.id === 'LINEAR_MOTION'));
});

test('motion-check closes a freeze that lasts until the end', () => {
  const stderr = `Duration: 00:00:04.00, start: 0\n[freezedetect @ 0x1] lavfi.freezedetect.freeze_start: 0\n`;
  const d = parseDetectors(stderr);
  assert.equal(d.freezes[0].duration, 4);
  assert.ok(evaluate(d).some((i) => i.code === 'FROZEN'));
});

test('motion-check parses a closed freeze and a black start', () => {
  const stderr = `Duration: 00:00:06.00\n[freezedetect @ 1] lavfi.freezedetect.freeze_start: 1\n[freezedetect @ 1] lavfi.freezedetect.freeze_duration: 2\n[blackdetect @ 2] black_start:0 black_end:0.8 black_duration:0.8\n`;
  const issues = evaluate(parseDetectors(stderr));
  assert.ok(issues.some((i) => i.code === 'FROZEN'));
  assert.ok(issues.some((i) => i.code === 'BLACK_START'));
});

test('contact sheet picks scene start, middle and end frames', () => {
  const timeline = { fps: 30, scenes: [{ startFrame: 0, durationInFrames: 90 }, { startFrame: 90, durationInFrames: 90 }] };
  const t = pickTimes({ dur: 6, cols: 4, timeline });
  assert.equal(t.length, 5);
  assert.ok(t.every((x) => x >= 0 && x < 6));
});

test('voice tags are stripped for models without tag support', () => {
  assert.equal(stripTags('[curious] Pernah nggak, kamu?'), 'Pernah nggak, kamu?');
  assert.equal(supportsTags('eleven_v3'), true);
  assert.equal(supportsTags('eleven_multilingual_v2'), false);
  assert.equal(prepareText('[sighs] Ya sudah.', 'eleven_v3'), '[sighs] Ya sudah.');
  assert.equal(prepareText('[sighs] Ya sudah.', 'eleven_multilingual_v2'), 'Ya sudah.');
});

test('all repo skills validate', () => {
  const r = validateAll(path.join(root, 'skills'));
  assert.deepEqual(r.errors, []);
  assert.equal(r.skills, 12);
});

test('validator catches a broken skill', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zv-'));
  const skill = path.join(dir, 'bad-skill');
  fs.mkdirSync(skill);
  fs.writeFileSync(path.join(skill, 'SKILL.md'), `---\nname: wrong-name\ndescription: Does things: badly\n---\nSee \`references/missing.md\`.\n`);
  const r = validateSkill(skill, new Set(['bad-skill']));
  assert.ok(r.errors.some((e) => e.includes('must equal the folder name')));
  assert.ok(r.errors.some((e) => e.includes('": "')));
  assert.ok(r.errors.some((e) => e.includes('missing file')));
});

test('installer resolves agent folders and copies skills', () => {
  assert.equal(resolveDest('claude', { cwd: '/p' }), path.join('/p', '.claude/skills'));
  assert.equal(resolveDest('antigravity', { global: true, home: '/h' }), path.join('/h', '.gemini/antigravity/skills'));
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'zi-'));
  const r = install({ dest, only: ['zuromotion', 'zuromotion-kit'], root });
  assert.equal(r.names.length, 2);
  assert.ok(fs.existsSync(path.join(dest, 'zuromotion-kit', 'assets', 'src', 'zuromotion', 'CameraRig.tsx')));
  assert.ok(fs.existsSync(path.join(dest, 'zuromotion', 'SKILL.md')));
});
