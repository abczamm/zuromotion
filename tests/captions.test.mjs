import test from 'node:test';
import assert from 'node:assert/strict';
import { elevenWordsToCaptions, lcsRatio, scriptWords, captionWords, captionsToSrt, shiftCaptions, mergeCaptions } from '../skills/zuromotion-captions/scripts/lib/captions-util.mjs';
import { buildTimeline } from '../skills/zuromotion-captions/scripts/build-timeline.mjs';
import { checkScene, checkTimeline } from '../skills/zuromotion-captions/scripts/check-sync.mjs';

const mk = (words, t0 = 100, d = 250, gap = 60) => {
  let t = t0;
  return words.map((w, i) => { const c = { text: (i ? ' ' : '') + w, startMs: t, endMs: t + d + (i % 3) * 40, timestampMs: t + d / 2, confidence: null }; t += d + (i % 3) * 40 + gap; return c; });
};

test('elevenlabs words convert to captions and skip spacing and events', () => {
  const caps = elevenWordsToCaptions([
    { text: 'Halo', start: 0.1, end: 0.4, type: 'word' },
    { text: ' ', start: 0.4, end: 0.45, type: 'spacing' },
    { text: '(tawa)', start: 0.5, end: 0.7, type: 'audio_event' },
    { text: 'dunia', start: 0.5, end: 0.9, type: 'word' },
  ]);
  assert.equal(caps.length, 2);
  assert.equal(caps[0].text, 'Halo');
  assert.equal(caps[1].text, ' dunia');
  assert.equal(caps[1].startMs, 500);
});

test('script words strip tags and punctuation', () => {
  assert.deepEqual(scriptWords('[curious] Pernah nggak, kamu?'), ['pernah', 'nggak', 'kamu']);
});

test('lcsRatio detects mismatch', () => {
  assert.equal(lcsRatio(['a', 'b', 'c'], ['a', 'b', 'c']), 1);
  assert.ok(lcsRatio(['a', 'b', 'c', 'd'], ['x', 'y', 'z']) < 0.2);
});

test('shift and merge keep order and spacing', () => {
  const merged = mergeCaptions([...shiftCaptions(mk(['a', 'b']), 0), ...shiftCaptions(mk(['c']), 1000)]);
  assert.equal(merged[0].text, 'a');
  assert.equal(merged[2].text, ' c');
  assert.ok(merged[2].startMs >= 1100);
});

test('srt groups words and ends cues at sentence end', () => {
  const srt = captionsToSrt(mk(['Itu', 'bukan', 'perasaanmu.', 'Otakmu', 'memang', 'begitu.']));
  assert.match(srt, /^1\n00:00:00,100 --> /);
  assert.equal(srt.split('\n\n').filter(Boolean).length, 2);
});

test('check-sync passes clean captions', () => {
  const caps = mk('Pernah nggak kamu ngerasa waktu jalan cepat'.split(' '));
  const issues = checkScene({ scene: { text: '[curious] Pernah nggak, kamu ngerasa waktu jalan cepat' }, captions: caps, audioMs: caps.at(-1).endMs + 200 });
  assert.equal(issues.filter((i) => i.level === 'FAIL').length, 0);
});

test('check-sync fails evenly split timing', () => {
  const caps = Array.from({ length: 8 }, (_, i) => ({ text: (i ? ' ' : '') + 'kata' + i, startMs: i * 300, endMs: i * 300 + 300 }));
  const codes = checkScene({ scene: { text: '' }, captions: caps, audioMs: 3000 }).map((i) => i.code);
  assert.ok(codes.includes('EVEN_SPLIT'));
});

test('check-sync fails captions past audio and script mismatch', () => {
  const caps = mk('bukan naskah yang sama sekali'.split(' '));
  const codes = checkScene({ scene: { text: 'Pernah nggak kamu ngerasa waktu jalan cepat' }, captions: caps, audioMs: 500 }).map((i) => i.code);
  assert.ok(codes.includes('PAST_AUDIO'));
  assert.ok(codes.includes('SCRIPT_MISMATCH'));
});

test('timeline durations come from audio and captions are shifted to absolute time', () => {
  const doc = { meta: { fps: 30, leadMs: 150, defaultPadMs: 250 }, scenes: [{ id: 's01', text: 'a b', audioFile: 'audio/s01.mp3' }, { id: 's02', text: 'c d', audioFile: 'audio/s02.mp3' }] };
  const { timeline, captions } = buildTimeline({ doc, durationsMs: { s01: 2000, s02: 3000 }, captionsById: { s01: mk(['a', 'b']), s02: mk(['c', 'd']) } });
  const [s1, s2] = timeline.scenes;
  assert.equal(s1.startFrame, 0);
  assert.equal(s1.durationInFrames, 5 + 60 + 8);
  assert.equal(s2.startFrame, s1.durationInFrames);
  assert.equal(timeline.totalFrames, s2.startFrame + s2.durationInFrames);
  const c = captions.find((x) => x.text.trim() === 'c');
  const expectedMs = Math.round(((s2.startFrame + s2.leadFrames) * 1000) / 30) + 100;
  assert.equal(c.startMs, expectedMs);
  assert.equal(checkTimeline({ timeline, scenes: doc.scenes }).length, 0);
});

test('timeline overlap shortens total and passes checks', () => {
  const doc = { meta: { fps: 30 }, scenes: [{ id: 'a', text: '', audioFile: 'x' }, { id: 'b', text: '', audioFile: 'y', overlapFrames: 6 }] };
  const { timeline } = buildTimeline({ doc, durationsMs: { a: 1000, b: 1000 }, captionsById: { a: [], b: [] } });
  assert.equal(timeline.scenes[1].startFrame, timeline.scenes[0].durationInFrames - 6);
  assert.equal(checkTimeline({ timeline, scenes: doc.scenes }).length, 0);
});

test('check-timeline catches a scene shorter than its audio', () => {
  const timeline = { totalFrames: 50, scenes: [{ id: 's', startFrame: 0, leadFrames: 5, audioFrames: 60, durationInFrames: 50 }] };
  assert.ok(checkTimeline({ timeline, scenes: [{ id: 's' }] }).some((i) => i.code === 'TL_SHORT'));
});
