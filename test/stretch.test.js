import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { EX } from '../js/exercises.js';
import { BODY } from '../js/body.js';
import { WARM, STRETCH, GUIDE, before, after, extra, library } from '../js/stretch.js';
import { STRENGTH } from '../js/program.js';
const root = new URL('..', import.meta.url).pathname;
test('у каждого упражнения есть мышцы, разминка, растяжка и ошибки', () => {
  for (const i of Object.keys(EX)) {
    const g = GUIDE[i]; assert.ok(g, i); assert.ok(g.e.length, i);
    for (const k of [...g.m, ...g.s]) assert.ok(BODY.front[k] || BODY.back[k], i + ' ' + k);
    for (const k of g.b) assert.ok(WARM[k], i + ' ' + k); for (const k of g.a) assert.ok(STRETCH[k], i + ' ' + k);
    assert.ok(!/undefined/.test(extra(i)), i); if (EX[i].cap) assert.equal(EX[i].cap.length, EX[i].img.length, i);
  }
});
test('рисунки разминки и растяжки на месте', () => { for (const x of [...Object.values(WARM), ...Object.values(STRETCH)]) for (const f of x.img) assert.ok(existsSync(root + 'img/ex/' + f), f); });
test('блоки до и после тренировки', () => {
  for (const ex of STRENGTH) { const t = { h: 'strength', ex }; assert.match(before(t), /Шаг на месте/); assert.match(after(t), /30 секунд/); }
  assert.match(after({ h: 'cardio', iv: [] }), /Икры/); assert.match(before({ h: 'cardio', walk: 20 }), /стопой/); assert.equal(before({ h: 'water' }), '');
  assert.ok(!/undefined/.test(library() + before({ h: 'strength', ex: STRENGTH[0] })));
});
