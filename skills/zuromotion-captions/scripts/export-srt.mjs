#!/usr/bin/env node
/**
 * Zuromotion - export a sidecar SRT from merged word-level captions.
 * Usage: node export-srt.mjs --captions public/captions/all.json --out out/captions.srt [--max-words 7] [--max-ms 2800]
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, captionsToSrt } from './lib/captions-util.mjs';

const args = parseArgs(process.argv.slice(2));
const input = args.captions || 'public/captions/all.json';
const out = args.out || 'out/captions.srt';
const captions = JSON.parse(fs.readFileSync(input, 'utf8'));
const srt = captionsToSrt(captions, { maxWords: Number(args['max-words'] || 7), maxMs: Number(args['max-ms'] || 2800) });
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, srt);
console.log(`wrote ${out} (${srt.split('\n\n').filter(Boolean).length} cues)`);
