// No-dependency release gate for Paper Atlas. Real Chrome visual render remains mandatory.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (args) => { const r = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' }); if (r.status !== 0) process.exit(r.status || 1); };
for (const f of ['src/core/palette.js','src/core/toon.js','src/core/world.js','src/core/kit.js','src/core/frame.js','src/core/facts.js','src/shots.js','src/main.js','tools/capture.mjs']) run(['--check', f]);
run(['tools/world-smoke-test.mjs']);
run(['tools/shot-smoke-test.mjs']);
// Every semantic role referenced by drawing code must exist in every shipped palette.
const { PALETTES } = await import('../src/core/palette.js');
for (const file of ['src/core/world.js','src/core/kit.js','src/core/toon.js','src/shots.js']) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const roles = [...source.matchAll(/C\(['\"]([^'\"]+)['\"]\)/g)].map(match => match[1]);
  for (const role of new Set(roles)) for (const [name, palette] of Object.entries(PALETTES)) {
    if (!(role in palette)) throw new Error(`${file}: palette role ${role} missing from ${name}`);
  }
}
const script = JSON.parse(fs.readFileSync(path.join(root, 'script.json'), 'utf8'));
if (script.captions?.enabled !== false) throw new Error('YouTube captions must default off');
if (!['9:16','16:9'].includes(script.frame?.aspectRatio)) throw new Error('Unsupported default frame aspect');
const lines = JSON.parse(fs.readFileSync(path.join(root, 'data/lines.json'), 'utf8'));
const words = JSON.parse(fs.readFileSync(path.join(root, 'data/words.json'), 'utf8'));
const transcript = lines.lines.map(line => String(line.text || '').toLowerCase()).join(' ');
for (const [id, fact] of Object.entries(script.figures || {})) {
  if (!transcript.includes(String(fact.spoken || '').toLowerCase())) throw new Error(`Measured narration transcript is missing figures.${id}.spoken: ${fact.spoken}`);
  if (Number(fact.value).toLocaleString('en-US') !== fact.display) throw new Error(`Displayed figure mismatch for ${id}`);
}

const { T } = await import('../src/core/timing.js'); T.dur = lines.duration; T.lines = lines.lines; T.words = words;
const { resolveFactTokens } = await import('../src/core/facts.js');
const resolved = resolveFactTokens(script);
const { buildShots } = await import('../src/shots.js');
const { shots } = buildShots(resolved);
if (shots.length !== 10) throw new Error(`Expected 10 example shots, received ${shots.length}`);
for (const s of shots) {
  const end = shots[shots.indexOf(s)+1]?.at ?? T.dur, duration = end - s.at;
  if (duration - s.visualChanges.at(-1).at > 2.001) throw new Error(`${s.id}: visual change cadence exceeds 2 seconds`);
}
console.log('STATIC RELEASE GATES PASSED. Next: Chrome render + frame-by-frame visual QA are required before release.');
