import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { source } from '../tools/build-sw.mjs';
import { EX } from '../js/exercises.js';
import * as C from '../js/config.js';
import { STRENGTH, STRENGTH_LIGHT } from '../js/program.js';
const root = new URL('..', import.meta.url).pathname;
test('sw.js собран из текущих файлов', () => assert.equal(readFileSync(root + 'sw.js', 'utf8'), source));
test('у каждого упражнения есть описание и рисунки на месте', () => {
  const ids = new Set([...STRENGTH.flat(), ...STRENGTH_LIGHT.flat()].map(e => e[0]).concat(C.PUSH_VARIANTS, C.SQUAT_VARIANTS, C.PLANK_VARIANTS, 'wall', 'scapula', 'squatslow'));
  for (const i of ids) { assert.ok(EX[i]?.how.length, i); for (const f of EX[i].img) assert.ok(existsSync(root + 'img/ex/' + f), f); }
});
test('сайт до 5 МБ, картинка до 200 КБ', () => {
  let n = 0; for (const f of readdirSync(root + 'img', { recursive: true })) { const s = statSync(root + 'img/' + f); if (s.isFile()) { n += s.size; assert.ok(s.size < 2e5, f + ' ' + s.size); } }
  assert.ok(n < 5e6);
});
