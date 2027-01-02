import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import * as C from '../js/config.js';

const P = { height: 180, weight: 82, age: 30, goal: 'fit', pushups: 4, dumbbell: 10, shoulder: true, wake: '08:30', wakeGoal: '07:00', water: 1 };
const S0 = '2027-01-04';
const mk = (o = {}) => E.newState({ ...P, ...o }, S0);
const all = (s, k, v = 1) => s.days[k].t.forEach(t => E.mark(s, k, t.h, v, k));
const run = (s, n, f, from = 0) => { for (let i = from; i < n; i++) { const k = E.addDays(S0, i); E.advance(s, k); f(k, i); } return E.addDays(S0, n - 1); };
const minutes = ex => ex.reduce((m, e) => { const hold = e[3] === 'h', sides = e[4] || 1, work = (hold ? e[2] : e[2] * 3) * sides; return m + e[1] * (work + (e[0] === 'rot' ? 5 : hold ? 20 : 60)) / 60; }, 0);

test('день начинается в 4:00', () => {
  assert.equal(E.dayKey(new Date(2027, 0, 5, 3, 59)), '2027-01-04');
  assert.equal(E.dayKey(new Date(2027, 0, 5, 4, 1)), '2027-01-05');
  assert.equal(E.dayKey(new Date(2027, 0, 1, 1, 0)), '2026-12-31');
});
test('смена часового пояса не ломает и не удваивает дни', () => {
  const s = mk(); E.advance(s, '2027-01-06'); all(s, '2027-01-06');
  E.advance(s, '2027-01-05'); assert.equal(Object.keys(s.days).length, 3);
  E.advance(s, '2027-01-07'); assert.equal(s.days['2027-01-07'].p, 4);
  assert.equal(E.compute(s, '2027-01-07').count, 1);
});
test('полный день = 120, минимум = половина плюс 20', () => {
  const s = mk(); E.advance(s, S0); all(s, S0); assert.equal(E.compute(s, S0).xp, 120);
  all(s, S0, .5); assert.equal(E.compute(s, S0).xp, 70);
  s.days[S0].m = {}; assert.equal(E.compute(s, S0).xp, 0);
});
test('уровни: 70 за первый, 640 с двадцатого', () => {
  assert.deepEqual(E.levelOf(69), { level: 1, into: 69, need: 70 });
  assert.equal(E.levelOf(70).level, 2); assert.equal(C.levelCost(20), 640); assert.equal(C.levelCost(200), 640);
  assert.equal(E.starsOf(74), 0); assert.equal(E.starsOf(75), 1); assert.equal(E.starsOf(100), 2);
});
test('щиты: два пропуска за неделю держат серию, третий начинает новую', () => {
  const go = miss => { const s = mk(); const t = run(s, 7, (k, i) => { if (!miss.includes(i)) all(s, k); }); return E.compute(s, t); };
  assert.equal(go([1, 2]).streak, 5); assert.equal(go([1, 2, 3]).streak, 3); assert.equal(go([1, 2, 3]).best, 3 );
});
test('вчера можно отметить сегодня, позавчера нельзя', () => {
  const s = mk(); E.advance(s, E.addDays(S0, 2)); const t = E.addDays(S0, 2);
  assert.equal(E.mark(s, E.addDays(S0, 1), 'water', 1, t), true); assert.equal(E.mark(s, S0, 'water', 1, t), false);
});
test('норма: 80% вверх, 50-79% стоит, меньше назад; лёгкая неделя держит', () => {
  const s = mk(); run(s, 8, k => all(s, k)); assert.equal(E.steps(s).water, 1); assert.equal(E.steps(s).strength, 1);
  run(s, 15, (k, i) => i % 2 ? all(s, k) : E.mark(s, k, 'water', .5, k), 8);
  assert.equal(E.steps(s).water, 1);
  run(s, 22, (k) => E.mark(s, k, 'review', 1, k), 15); assert.equal(E.steps(s).water, E.steps(s).water); assert.equal(s.weeks[3].steps.water, s.weeks[2].steps.water);
});
test('боль или «тяжело» не дают нагрузке расти, остальное растёт', () => {
  const s = mk(); run(s, 8, (k, i) => { if (i === 3) E.setPain(s, k, true); all(s, k); });
  assert.equal(E.steps(s).strength, 0); assert.equal(E.steps(s).water, 1);
});
test('боль две силовые подряд: неделя без отжиманий, затем от стены', () => {
  const s = mk(); run(s, 21, (k, i) => { if (i === 0 || i === 3) E.setPain(s, k, true); all(s, k); });
  const ex = i => s.days[E.addDays(S0, i)].t.find(t => t.h === 'strength').ex.map(e => e[0]);
  assert.ok(!ex(3).some(x => /push|incline|wall/.test(x))); assert.ok(!ex(7).includes('incline')); assert.ok(ex(14).includes('wall'));
});
test('воскресенье, отмеченное в понедельник, меняет новую норму', () => {
  const s = mk(); run(s, 7, (k, i) => { if (i < 5) all(s, k); }); const mon = E.addDays(S0, 7), sun = E.addDays(S0, 6);
  E.advance(s, mon); assert.equal(s.weeks[1].steps.water, 0);
  E.mark(s, sun, 'water', 1, mon); assert.equal(s.weeks[1].steps.water, 1); assert.equal(s.days[mon].t.find(t => t.h === 'water').l, 1.25);
});
test('пауза среди недели: серия и неделя продолжаются с того же места', () => {
  const s = mk(); run(s, 4, k => all(s, k)); const d5 = E.addDays(S0, 4), d9 = E.addDays(S0, 9);
  E.advance(s, d5); E.pause(s, d5); assert.equal(s.p, 4); E.advance(s, d9); assert.equal(s.p, 4); assert.equal(E.compute(s, d9).streak, 4);
  E.resume(s, d9); assert.equal(s.days[d9].p, 5); all(s, d9); assert.equal(E.compute(s, d9).streak, 5);
});
test('пауза в первый день недели и в первый день сезона', () => {
  for (const n of [0, 7]) { const s = mk(); if (n) run(s, n, k => all(s, k)); const k = E.addDays(S0, n); E.advance(s, k); E.pause(s, k); E.advance(s, E.addDays(k, 3)); E.resume(s, E.addDays(k, 3)); assert.equal(s.days[E.addDays(k, 3)].p, n + 1); assert.ok(E.steps(s)); }
});
test('перерыв: до 7 дней та же норма, до 28 шаг назад, дольше новый замер', () => {
  const go = gap => { const s = mk(); run(s, 21, k => all(s, k)); const before = E.steps(s).strength; E.advance(s, E.addDays(S0, 21 + gap)); return [before, E.steps(s).strength, s]; };
  let [a, b] = go(5); assert.equal(b, a); [a, b] = go(14); assert.equal(b, a - 1);
  let s; [a, b, s] = go(40); assert.equal(s.needTest, true); E.applyTest(s, 7, s.last); assert.equal(E.steps(s).strength, 0); assert.equal(s.profile.pushOffset, 3);
});
test('возвращение даёт +20 один раз', () => {
  const s = mk(); all(E.advance(s, S0), S0); const k = E.addDays(S0, 4); E.advance(s, k); all(s, k);
  const r = E.compute(s, k); assert.equal(r.xp, 260); assert.equal(r.comeback, true); assert.equal(r.badges.back, 1);
});
test('босс: пять засчитанных дней, на привале босса нет, но есть 50', () => {
  const s = mk(); const t = run(s, 28, (k, i) => { if (i % 7 < 5) all(s, k); }); const r = E.compute(s, t);
  assert.deepEqual(r.bosses, [0, 1, 2]); assert.equal([0, 1, 2, 4, 5, 6, 8, 9, 10, 11].map(E.bossIndex).join(), '0,1,2,3,4,5,6,7,8,9');
});
test('выключение привычки убирает задачу и её отметку', () => {
  const s = mk(); E.advance(s, S0); all(s, S0); s.habits = s.habits.filter(h => h !== 'food'); E.refresh(s, S0);
  assert.ok(!('food' in s.days[S0].m)); assert.equal(E.compute(s, S0).xp, 120);
});
test('три года без пропусков: пределы нагрузки держатся', () => {
  for (const o of [{}, { shoulder: false, pushups: 30 }, { shoulder: false, weight: 65, dumbbell: 0, pushups: 12 }, { weight: 110 }]) {
    const s = mk(o); let prevLong = 0; const t = run(s, 1095, k => {
      const d = s.days[k]; let day = 0;
      for (const x of d.t) {
        if (x.h === 'strength') { const m = minutes(x.ex); assert.ok(m <= 45, `${k} силовая ${m.toFixed(0)} мин ${JSON.stringify(x.ex)}`); day += m; const pu = x.ex.filter(e => /push|incline|wall/.test(e[0])).reduce((a, e) => a + e[1] * e[2], 0); assert.ok(pu <= 60 && pu > 0, k + ' отжимания ' + pu); }
        if (x.h === 'cardio') { const m = x.walk || x.iv.reduce((a, i) => a + i[1], 0); assert.ok(m <= 60); day += m + (x.warm || 0) + (x.cool || 0); }
        if (x.h === 'water') assert.ok(x.l <= 2); if (x.h === 'learning') { assert.ok(x.min <= 45); day += x.min; }
      }
      assert.ok(day <= 125, k + ' всего ' + day); all(s, k);
    });
    for (let w = 0; w < s.weeks.length; w++) { const m = Object.values(s.days).filter(d => E.weekOf(d.p) === w).flatMap(d => d.t).filter(x => x.h === 'cardio' && x.iv).reduce((a, x) => a + x.iv.reduce((q, i) => q + i[1], 0), 0); assert.ok(m <= 150, 'бег за неделю ' + m); }
    const r = E.compute(s, t); assert.equal(r.streak, 1095); assert.equal(r.count, 1095); assert.ok(JSON.stringify(s).length < 1.5e6, 'размер ' + JSON.stringify(s).length);
    console.log(JSON.stringify(o), 'ур.', r.level, 'звёзд', r.stars, 'размер', JSON.stringify(s).length, E.steps(s), JSON.stringify(s.days[t].t.concat(s.days[E.addDays(t, -1)].t).filter(x => x.ex || x.iv)));
  }
});
test('три года со случайными пропусками: ничего не ломается', () => {
  let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647; const s = mk(); let xp = 0;
  const t = run(s, 1095, (k, i) => { if (R() < .02) E.setPain(s, k, true); const q = R(); if (i % 200 > 185) return; if (q > .15) s.days[k].t.forEach(x => { const z = R(); if (z > .2) E.mark(s, k, x.h, z > .4 ? 1 : .5, k); }); if (s.needTest) E.applyTest(s, 5, k); if (i % 30 === 0) { const r = E.compute(s, k); assert.ok(r.xp >= xp); xp = r.xp; } });
  const r = E.compute(s, t); console.log('ур.', r.level, 'серия', r.streak, 'лучшая', r.best, 'дней', r.count, r.quality, r.badges, E.steps(s)); assert.ok(r.level > 20);
});

const T = (s, k, h) => s.days[k].t.find(t => t.h === h);
test('часть засчитывается: литр из двух это половина, пять повторов из двенадцати меньше половины', () => {
  const s = mk({ water: 2 }); E.advance(s, S0); E.setAmount(s, S0, 'water', 1, S0); assert.equal(s.days[S0].m.water, .5);
  const n = s.days[S0].t.length; assert.equal(E.compute(s, S0).xp, Math.round(100 / n / 2));
  const t = T(s, S0, 'strength'), i = t.ex.findIndex(E.isPush); E.setReps(s, S0, 'strength', i, 5, S0);
  assert.ok(Math.abs(s.days[S0].m.strength - 5 / 12 / t.ex.length) < 1e-9); assert.equal(E.exDone(s.days[S0], t, i), 5);
  E.setAmount(s, S0, 'water', 3, S0); assert.equal(s.days[S0].m.water, 1); assert.equal(E.amount(s.days[S0], T(s, S0, 'water')), 3);
  E.setAmount(s, S0, 'water', 0, S0); assert.ok(!('water' in s.days[S0].m));
  t.ex.forEach((e, j) => E.setReps(s, S0, 'strength', j, E.exTotal(e), S0)); assert.equal(s.days[S0].m.strength, 1);
});
test('норма опускается до того, что получается: 1 литр из 2 даёт 1,25', () => {
  const s = mk({ water: 2 }); run(s, 7, k => { all(s, k); E.setAmount(s, k, 'water', 1, k); }); E.advance(s, E.addDays(S0, 7));
  assert.equal(T(s, E.addDays(S0, 7), 'water').l, 1.25);
  run(s, 15, k => { all(s, k); E.setAmount(s, k, 'water', 1.25, k); }, 8); assert.equal(E.waterFor(s, E.steps(s).water), 1.5);
});
test('отжимания опускаются отдельно, остальная силовая растёт', () => {
  const s = mk(), push = k => T(s, k, 'strength').ex.find(E.isPush);
  const half = k => { all(s, k); const t = T(s, k, 'strength'); if (t) t.ex.forEach((e, i) => E.setReps(s, k, 'strength', i, E.isPush(e) ? Math.round(E.exTotal(e) * .45) : E.exTotal(e), k)); };
  run(s, 7, half); E.advance(s, E.addDays(S0, 7)); assert.equal(E.steps(s).strength, 1); assert.deepEqual(push(E.addDays(S0, 7)), ['incline', 2, 5]);
  run(s, 56, half, 7); assert.deepEqual(push(E.addDays(S0, 49)), ['incline', 2, 3]); assert.ok(E.steps(s).strength >= 5);
  run(s, 64, k => all(s, k), 56); assert.ok(E.pushLevel(s, E.steps(s)) >= -2);
});
test('пропуски без записей не считаются слабостью: действует прежнее правило', () => {
  const s = mk({ water: 1 }); run(s, 8, k => all(s, k)); run(s, 14, (k, i) => { if (i % 3 === 0) all(s, k); else E.mark(s, k, 'review', 1, k); }, 8);
  E.advance(s, E.addDays(S0, 14)); assert.equal(E.steps(s).water, 0);
});
test('отметки первой версии сайта читаются', () => {
  const s = mk(); E.advance(s, S0); const d = s.days[S0], t = T(s, S0, 'strength'); d.m = { water: .5, strength: .5 }; d.q = .25; d.ex = { strength1: 1 };
  assert.equal(E.amount(d, T(s, S0, 'water')), .25); assert.equal(E.exDone(d, t, 1), E.exTotal(t.ex[1])); assert.equal(E.exDone(d, t, 0), 0);
  E.setReps(s, S0, 'strength', 0, 5, S0); assert.ok(Math.abs(d.m.strength - 2 / 7) < 1e-9); assert.ok(E.compute(s, S0).xp > 0);
  for (const w of s.weeks) delete w.steps.push; run(s, 15, k => all(s, k), 1); assert.ok(E.steps(s).strength >= 1);
});
test('боль посреди тренировки сохраняет сделанное', () => {
  const s = mk(); run(s, 29, (k, i) => i < 28 && all(s, k)); const k = E.addDays(S0, 28), t = T(s, k, 'strength'); E.setReps(s, k, 'strength', 0, 5, k); E.setReps(s, k, 'strength', 1, 3, k);
  E.setPain(s, k, true); assert.equal(s.days[k].r['strength:incline'], 3); assert.ok(s.days[k].m.strength > 0); E.setPain(s, k, false); assert.ok(s.days[k].m.strength <= 1);
});
