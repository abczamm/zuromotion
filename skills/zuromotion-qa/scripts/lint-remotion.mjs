#!/usr/bin/env node
/**
 * Zuromotion - static lint for Remotion projects. Catches non-deterministic code and the habits that make video look stiff.
 * Usage: node lint-remotion.mjs [--src src] [--public public] [--json]
 * Exit code 1 when any ERROR is found.
 */
import fs from 'node:fs';
import path from 'node:path';

const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.css']);
const SKIP = new Set(['node_modules', 'out', 'build', 'dist', '.git', '.next']);

export function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

const LINE_RULES = [
  { id: 'NO_MATH_RANDOM', level: 'ERROR', re: /\bMath\.random\s*\(/, msg: "Math.random() renders differently every frame. Use random('seed') from remotion." },
  { id: 'NO_DATE_NOW', level: 'ERROR', re: /\b(Date\.now|performance\.now)\s*\(/, msg: 'Clock time is not deterministic. Derive everything from useCurrentFrame().' },
  { id: 'NO_TIMERS', level: 'ERROR', re: /\b(setTimeout|setInterval|requestAnimationFrame)\s*\(/, msg: 'Timers do not sync with rendering. Drive animation with the frame number.' },
  { id: 'NO_CSS_TRANSITION', level: 'ERROR', re: /(^|[\s{,;'"])transition\s*:|\btransition-(property|duration|delay|timing-function)\s*:/, msg: 'CSS transitions do not render correctly. Use spring() or interpolate().' },
  { id: 'NO_CSS_ANIMATION', level: 'ERROR', re: /(^|[\s{,;'"])animation(Name|Duration|Delay)?\s*:|@keyframes\b/, msg: 'CSS animations do not render correctly. Use spring() or interpolate().' },
  { id: 'NO_TAILWIND_ANIM', level: 'ERROR', re: /className\s*=\s*[{"'`][^>]*\b(animate-[a-z]+|transition(-[a-z]+)?|duration-\d+)\b/, msg: 'Tailwind animation and transition classes do not render correctly in Remotion.' },
  { id: 'USE_IMG', level: 'ERROR', re: /<img[\s>]/, msg: 'Use <Img> from remotion so rendering waits for the image.' },
  { id: 'USE_REMOTION_VIDEO', level: 'ERROR', re: /<video[\s>]/, msg: 'Use a Remotion video component, not a plain <video>.' },
  { id: 'USE_REMOTION_AUDIO', level: 'ERROR', re: /<audio[\s>]/, msg: 'Use a Remotion audio component, not a plain <audio>.' },
];

export function lintSource(file, raw) {
  const text = stripComments(raw);
  const issues = [];
  const lines = text.split('\n');
  const isCode = !file.endsWith('.json');
  if (isCode) {
    lines.forEach((line, i) => {
      for (const r of LINE_RULES) if (r.re.test(line)) issues.push({ level: r.level, id: r.id, file, line: i + 1, msg: r.msg });
      const fs = line.match(/fontSize\s*:\s*(\d+)\b/);
      if (fs && Number(fs[1]) < 36) issues.push({ level: 'WARN', id: 'SMALL_TEXT', file, line: i + 1, msg: `fontSize ${fs[1]} is small for phone-size video. Check legibility (minimum about 36-44 px on 1080 wide).` });
    });
    const interpolates = (text.match(/\binterpolate\s*\(/g) || []).length;
    const hasEasing = /\beasing\s*:|\bEASE\b|\bEasing\./.test(text);
    const hasSpring = /\bspring\s*\(/.test(text);
    if (interpolates >= 2 && !hasEasing && !hasSpring) issues.push({ level: 'WARN', id: 'LINEAR_MOTION', file, line: 1, msg: `${interpolates} interpolate() calls and no easing or spring. Linear motion looks mechanical.` });

    const springCalls = [...text.matchAll(/\bspring\s*\(\s*\{/g)];
    if (springCalls.length >= 3) {
      const bare = springCalls.filter((m) => !/config\s*:/.test(text.slice(m.index, m.index + 260))).length;
      if (bare >= 3) issues.push({ level: 'WARN', id: 'DEFAULT_SPRINGS', file, line: 1, msg: `${bare} spring() calls use the default config. Choose a preset from SPRING per element.` });
    }
    const startMs = (text.match(/\bstartMs\s*:\s*\d+/g) || []).length;
    if (startMs >= 5 && !/zuromotion\/(Captions|timing)/.test(file)) issues.push({ level: 'WARN', id: 'HAND_TYPED_CAPTIONS', file, line: 1, msg: `${startMs} hard-coded startMs values. Captions must come from transcription of the real audio.` });
    const literalSeq = (text.match(/<Sequence[^>]*durationInFrames=\{\s*\d+\s*\}/g) || []).length;
    if (literalSeq >= 3) issues.push({ level: 'WARN', id: 'HARDCODED_DURATIONS', file, line: 1, msg: `${literalSeq} <Sequence> with literal durations. Derive scene lengths from timeline.json.` });
  }
  return issues;
}

export function lintProject({ src, publicDir }) {
  const files = [];
  (function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (SKIP.has(e.name)) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (EXTS.has(path.extname(e.name))) files.push(p);
    }
  })(src);
  const issues = [];
  let all = '';
  for (const f of files) {
    const raw = fs.readFileSync(f, 'utf8');
    all += '\n' + raw;
    issues.push(...lintSource(f, raw));
  }
  const hasScenes = /<Sequence\b|TransitionSeries|<Series\b|\bZScene\b|\bZuroVideo\b/.test(all);
  const hasCamera = /\bCameraRig\b|\bZScene\b|\bZuroVideo\b|\bcameraFor\b|\bautoCamera\b/.test(all);
  if (hasScenes && !hasCamera) issues.push({ level: 'WARN', id: 'NO_CAMERA', file: src, line: 1, msg: 'Scenes found but no camera movement anywhere. Wrap scenes in CameraRig or use ZScene.' });
  const hasTimeline = fs.existsSync(path.join(publicDir, 'timeline.json'));
  if (hasScenes && /<Audio\b|Html5Audio|<Sequence/.test(all) && !hasTimeline) issues.push({ level: 'WARN', id: 'NO_TIMELINE', file: publicDir, line: 1, msg: 'No public/timeline.json. Timing should be derived from real audio (zuromotion-captions).' });
  return { files: files.length, issues };
}

function main() {
  const argv = process.argv.slice(2);
  const get = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  const { files, issues } = lintProject({ src: get('src', 'src'), publicDir: get('public', 'public') });
  const errors = issues.filter((i) => i.level === 'ERROR').length;
  const warns = issues.length - errors;
  if (argv.includes('--json')) console.log(JSON.stringify({ files, errors, warns, issues }, null, 2));
  else {
    for (const i of issues) console.log(`${i.level.padEnd(5)} ${i.file}:${i.line}  [${i.id}] ${i.msg}`);
    console.log(`\nlint: ${files} files, ${errors} ERROR, ${warns} WARN`);
  }
  process.exit(errors ? 1 : 0);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
