// Расчёты без экрана: даты, нормы, опыт, серия. Состояние хранит отметки, всё остальное считается из них.
import * as C from './config.js';
import { STRENGTH, STRENGTH_LIGHT, CARDIO, CARDIO_LIGHT } from './program.js';

// ---------- даты: строки ГГГГ-ММ-ДД, сдвиги считаются в UTC, поэтому часовой пояс и перевод часов не мешают
const pad = n => String(n).padStart(2, '0');
export const dayKey = (now = new Date()) => {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (now.getHours() < C.DAY_START_HOUR) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const ms = k => Date.parse(k + 'T00:00:00Z');
export const addDays = (k, n) => new Date(ms(k) + n * 864e5).toISOString().slice(0, 10);
export const diff = (a, b) => Math.round((ms(a) - ms(b)) / 864e5);
export const weekday = k => (new Date(ms(k)).getUTCDay() + 6) % 7; // 0 = понедельник

export const weekOf = p => Math.floor((p - 1) / 7); // с нуля
export const seasonWeek = w => (w % C.SEASON_WEEKS) + 1;
export const isLight = w => C.LIGHT_WEEKS.includes(seasonWeek(w));
export const isCamp = w => C.CAMP_WEEKS.includes(seasonWeek(w));
export const bossIndex = w => { const s = seasonWeek(w); return s - 1 - C.CAMP_WEEKS.filter(x => x < s).length; };

// ---------- новое состояние
export const pushStart = max => (max < 5 ? 0 : max < 10 ? 3 : max < 15 ? 6 : max < 25 ? 9 : 18);
export const bmi = p => p.weight / (p.height / 100) ** 2;
export function newState(profile, start, habits = C.CHOOSABLE) {
  return {
    v: 1, start, profile: { ...profile, pushOffset: pushStart(profile.pushups) }, habits: [...habits],
    days: {}, weeks: [], last: null, p: 0, pauses: [], measures: [], badges: {}, seen: { rank: 0, star: 0, week: 0, harder: 0 },
    settings: { sound: false, maintenance: false }, backupAt: null, backFor: null, needTest: false, noPush: null,
  };
}
const initialSteps = s => ({ sleep: 0, water: 0, strength: 0, cardio: bmi(s.profile) < 25 ? 1 : bmi(s.profile) >= 30 ? -2 : 0, food: 0, learning: 0 });

// ---------- нормы
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toTime = m => { m = (m + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };

const variants = (list, s) => list.filter(v => !(s.profile.shoulder && C.SHOULDER_SKIP.includes(v)) && !(v.endsWith('pack') && s.profile.shoulder && recentPain(s, 84)));
export const recentPain = (s, n) => { const from = addDays(s.last || s.start, -n); return Object.entries(s.days).some(([k, d]) => d.pain && k > from); };
const ladder = (list, k) => { // k = ступень после первого сезона
  const max = list.length * C.STEPS.length - 1, i = Math.min(k, max);
  return { v: list[Math.floor(i / C.STEPS.length)], n: C.STEPS[i % C.STEPS.length] };
};
const PLANK_STEPS = [30, 35, 40, 45, 50, 55, 60];
export const pushLevel = (s, st) => Math.max(C.FLOORS.pushLadder, st.strength + s.profile.pushOffset + (st.push || 0));
function pushLines(s, r, light, push) {
  const k = pushLevel(s, { strength: r, push });
  if (k < 0) return [['incline', 2, 6 + k]]; // ниже первой ступени: 5, 4, 3 повтора
  if (k < 9) return (light ? STRENGTH_LIGHT[Math.floor(k / 3)] : STRENGTH[k]).filter(e => e[0] === 'incline' || e[0] === 'pushup');
  const { v, n } = ladder(variants(C.PUSH_VARIANTS, s), k - 9);
  return [[v, ...(light ? C.LIGHT_SETS : n)]];
}
export function strengthFor(s, r, light, p = s.p, push = 0) {
  let ex;
  if (r < 9) ex = (light ? STRENGTH_LIGHT[Math.floor(r / 3)] : STRENGTH[r]).map(e => [...e]);
  else {
    const q = ladder(C.SQUAT_VARIANTS, r - 9), pv = variants(C.PLANK_VARIANTS, s), pk = r - 9 + 4; // планка продолжает с 50 секунд
    const pi = Math.min(pk, pv.length * PLANK_STEPS.length - 1), sec = PLANK_STEPS[pi % PLANK_STEPS.length], pl = pv[Math.floor(pi / PLANK_STEPS.length)];
    ex = [['rot', 5, 20, 'h', 2], ['pushup', 1, 1], [q.v, ...(light ? C.LIGHT_SETS : q.n)],
      [pl, light ? 2 : 3, light ? 30 : sec, 'h', ...(pl === 'sideplank' ? [2] : [])],
      ['row', light ? 2 : 3, light ? 10 : 15, 'r', 2], ['birddog', light ? 3 : 5, 15, 'h', 2], ['rdl', light ? 2 : 3, light ? 10 : Math.min(15, 12 + r - 8)]];
  }
  const at = ex.findIndex(e => e[0] === 'incline' || e[0].startsWith('pushup'));
  ex = ex.filter(e => e[0] !== 'incline' && !e[0].startsWith('pushup'));
  ex.splice(at, 0, ...pushLines(s, r, light, push));
  if (!s.profile.dumbbell) ex = ex.map(e => (e[0] === 'row' ? ['scapula', 5, 10, 'h'] : e[0] === 'rdl' ? ['bridge', 4, 20, 'h'] : e[0] === 'goblet' ? ['squat', ...e.slice(1)] : e[0] === 'gobletslow' ? ['squatslow', ...e.slice(1)] : e));
  if (s.noPush) { // болело две силовые подряд: неделя без отжиманий, затем от стены
    const wall = p > s.noPush;
    ex = ex.filter(e => !e[0].startsWith('pushup') && e[0] !== 'incline');
    if (wall) ex.splice(1, 0, ['wall', 2, 8]);
  }
  return ex;
}
// Самая длинная пробежка: с 20 минут не быстрее 10% за ступень, потолок 60
export const LONG = (() => { const a = [20]; while (a.at(-1) < C.CAPS.longRun) a.push(Math.min(C.CAPS.longRun, Math.floor(a.at(-1) * 1.1))); return a; })();
export function cardioFor(r, light, second, three) {
  if (r < 0) return { walk: 30 };
  if (r < 9) return (light ? CARDIO_LIGHT[Math.floor(r / 3)] : CARDIO[r])[second ? 1 : 0];
  let m = LONG[Math.min(r - 8, LONG.length - 1)];
  if (!second) m = Math.min(C.CAPS.otherRun, Math.max(20, Math.round(m * (three ? 0.7 : 0.8))));
  if (light) m = Math.round(m * 0.7);
  return { warm: 5, iv: [['r', m]], cool: 5 };
}
export const learningFor = r => (r < 0 ? C.FLOORS.learning : r < 9 ? C.LEARNING[r] : Math.min(C.CAPS.learning, 25 + 5 * Math.floor((r - 6) / 3)));
export const sleepFor = (s, r) => { const a = toMin(s.profile.wake), g = Math.min(a, toMin(s.profile.wakeGoal)), w = Math.max(g, a - 15 * r); return { wake: toTime(w), bed: toTime(w - C.CAPS.sleepHours * 60) }; };
export const waterFor = (s, r) => r < 0 ? Math.max(Math.min(C.FLOORS.water, s.profile.water), s.profile.water + 0.25 * r) : Math.max(s.profile.water, Math.min(C.CAPS.water, s.profile.water + 0.25 * r));
export const foodFor = r => (r < 2 ? 0 : r < 3 ? 1 : 2);

export function tasksFor(s, p, date, steps) {
  const w = weekOf(p), dow = (p - 1) % 7 + 1, light = isLight(w), on = h => s.habits.includes(h), T = [], keep = s.settings.maintenance;
  const three = w >= C.SEASON_WEEKS && !(s.profile.shoulder && recentPain(s, 28)) && !keep;
  const strengthDays = keep ? [1] : three ? [1, 3, 5] : [1, 4], runDays = three ? [2, 4, 6] : [2, 6];
  if (on('sleep')) T.push({ h: 'sleep', ...sleepFor(s, steps.sleep) });
  if (on('water')) T.push({ h: 'water', l: waterFor(s, steps.water) });
  if (on('strength') && strengthDays.includes(dow)) {
    let ex = strengthFor(s, steps.strength, light, p, steps.push);
    if (keep) ex = ex.map(e => (e[0] === 'rot' ? e : [e[0], 1, ...e.slice(2)]));
    T.push({ h: 'strength', ex, light: light || undefined, test: (p - 1) % 84 >= 77 && dow === strengthDays.at(-1) || undefined });
  }
  if (on('strength') && dow === 6 && !three && !keep) T.push({ h: 'warmup', ex: [['rot', 5, w < 2 ? 10 : w < 4 ? 15 : 20, 'h', 2], ['scapula', 5, 10, 'h']] });
  if (on('cardio') && runDays.includes(dow)) T.push({ h: 'cardio', ...cardioFor(steps.cardio, light, dow === 6, three), light: light || undefined });
  if (on('food')) T.push({ h: 'food', stage: foodFor(steps.food) });
  if (on('learning') && w + 1 >= C.LEARNING_FROM_WEEK) T.push({ h: 'learning', min: learningFor(steps.learning) });
  if (on('review')) T.push({ h: 'review', min: 2 });
  return T;
}

// ---------- сколько сделано на самом деле: числа вместо галочки
export const cardioTotal = t => t.walk || t.warm + t.cool + t.iv.reduce((a, i) => a + i[1], 0);
export const target = t => (t.h === 'water' ? t.l : t.h === 'cardio' ? (t.walk || t.iv ? cardioTotal(t) : null) : t.h === 'learning' ? t.min : t.h === 'food' && t.stage ? C.MEALS : null);
export const amount = (d, t) => (t.h === 'water' ? d.q : d.n?.[t.h]) ?? (d.m[t.h] || 0) * (target(t) || 0);
export const exTotal = e => (e[3] === 'h' ? e[1] : e[1] * e[2]); // удержания считаются подходами, остальное повторами
export const exDone = (d, t, i) => { // ex: отметки первой версии сайта
  const c = t.ex[i][0]; if (d.r?.[t.h + ':' + c] != null) return d.r[t.h + ':' + c];
  return d.ex?.[t.h + i] || (!hasParts(d, t.h) && d.m[t.h] === 1) ? exTotal(t.ex[i]) : 0;
};
const hasParts = (d, h) => [d.r, d.ex].some(o => o && Object.keys(o).some(k => k.startsWith(h)));
const exShare = (d, t, f = () => true) => { const q = t.ex.map((e, i) => [e, i]).filter(([e]) => f(e)); return q.length ? q.reduce((a, [e, i]) => a + Math.min(1, exDone(d, t, i) / exTotal(e)), 0) / q.length : null; };
export const isPush = e => /^(pushup|incline|wall)/.test(e[0]);
const pushShare = d => { const t = d.t.find(x => x.h === 'strength' && x.ex); if (!t || !d.m.strength) return null; if (!hasParts(d, 'strength')) return d.m.strength; return exShare(d, t, isPush); };
export function setAmount(s, k, h, v, today) {
  const d = s.days[k], t = d?.t.find(x => x.h === h), g = t && target(t); if (!g || !canMark(s, k, today)) return false;
  v = Math.max(0, Math.min(g * 5, Math.round(v * 100) / 100)) || 0;
  if (h === 'water') d.q = v; else (d.n ??= {})[h] = v;
  return mark(s, k, h, Math.min(1, v / g), today);
}
export function setReps(s, k, h, i, v, today) {
  const d = s.days[k], t = d?.t.find(x => x.h === h); if (!t?.ex?.[i] || !canMark(s, k, today)) return false;
  const all = t.ex.map((_, n) => exDone(d, t, n)); all[i] = Math.max(0, Math.min(exTotal(t.ex[i]) * 5, Math.round(v))) || 0;
  d.r ??= {}; t.ex.forEach((e, n) => { d.r[h + ':' + e[0]] = all[n]; }); dropEx(d, h);
  return mark(s, k, h, exShare(d, t), today);
}
const dropEx = (d, h) => { if (d.ex) for (const k in d.ex) if (k.startsWith(h)) delete d.ex[k]; };
export function setWhole(s, k, h, v, today) { // галочка целиком, минимум или снятие отметки
  const d = s.days[k]; if (!mark(s, k, h, v, today)) return false;
  dropEx(d, h); if (d.r) for (const c in d.r) if (c.startsWith(h + ':')) delete d.r[c];
  if (d.n) delete d.n[h]; if (h === 'water') { const t = d.t.find(x => x.h === h); d.q = v * t.l; }
  return true;
}

// ---------- неделя: каждая привычка меняется сама по себе
const weekDays = (s, w) => Object.values(s.days).filter(d => weekOf(d.p) === w);
export function weekScore(s, h, weeks) {
  let n = 0, got = 0;
  for (const w of weeks) for (const d of weekDays(s, w)) if (d.t.some(t => t.h === h)) { n++; got += d.m[h] || 0; }
  return n ? got / n : null;
}
function nextSteps(s, w) {
  const prev = s.weeks[w - 1], out = { ...prev.steps };
  if (isLight(w) || s.settings.maintenance) return out; // лёгкая неделя и режим поддержания ничего не меняют
  const span = isLight(w - 1) && w > 1 ? [w - 2, w - 1] : [w - 1];
  const ds = span.flatMap(x => weekDays(s, x)).sort((a, b) => a.p - b.p);
  if (!ds.some(any)) return out; // человека не было: перерыв считается отдельно
  let run = 0, away = false; for (const d of ds) { run = any(d) ? 0 : run + 1; if (run >= 3) away = true; }
  for (const h of Object.keys(out)) {
    const sc = weekScore(s, h, span); if (sc == null) continue;
    const stop = C.BODY.includes(h) && ds.some(d => d.pain || d.hard);
    const own = ds.filter(d => d.m[h] > 0), cap = own.reduce((a, d) => a + d.m[h], 0) / (own.length || 1);
    if (C.FIT.includes(h) && own.length >= 2 && cap < C.GROW.fit) { out[h] = fit(s, h, out[h], cap); continue; }
    if (sc >= C.GROW.up && !stop) out[h]++;
    else if (sc < C.GROW.hold && !away) out[h] = Math.max(h === 'cardio' ? Math.min(0, s.weeks[0].steps.cardio) : 0, out[h] - 1);
  }
  fitPush(s, ds, prev.steps, out);
  return clamp(s, out);
}
const normOf = (s, h, r) => (h === 'water' ? waterFor(s, r) : h === 'learning' ? learningFor(r) : cardioTotal(cardioFor(r, false, true)));
function fit(s, h, r, cap) { // самая большая норма, от которой сделанное составит хотя бы 80%
  const goal = normOf(s, h, r) * cap / C.GROW.up + 1e-9, low = h === 'cardio' ? Math.min(0, s.weeks[0].steps.cardio) : -12; let best = r;
  for (let i = r - 1; i >= low && normOf(s, h, best) > goal; i--) if (normOf(s, h, i) < normOf(s, h, best)) best = i;
  return best;
}
function fitPush(s, ds, old, out) { // отжимания подстраиваются отдельно от остальной силовой
  const v = ds.map(pushShare).filter(x => x != null); if (v.length < 2) return;
  const a = v.reduce((x, y) => x + y, 0) / v.length; if (a >= C.GROW.up) return;
  const k = pushLevel(s, old), next = Math.max(C.FLOORS.pushLadder, a >= C.GROW.fit ? Math.min(k, pushLevel(s, out)) : k - (a < 0.4 ? 2 : 1));
  out.push = next - out.strength - s.profile.pushOffset;
}
const clamp = (s, o) => { // не копить ступени выше потолка, иначе шаг назад не будет заметен
  const top = { sleep: Math.ceil(Math.max(0, toMin(s.profile.wake) - toMin(s.profile.wakeGoal)) / 15), water: Math.ceil(Math.max(0, C.CAPS.water - s.profile.water) / 0.25), food: 3, learning: 18, cardio: 8 + LONG.length - 1, strength: 9 + C.PUSH_VARIANTS.length * 9 };
  for (const h in top) o[h] = Math.min(o[h], top[h]);
  return o;
};
const any = d => Object.values(d.m).some(x => x > 0);
export const steps = s => s.weeks.at(-1).steps;

// ---------- движение по дням
const pausedOn = (s, k) => s.pauses.some(x => k >= x.from && (!x.to || k < x.to));
export const isPaused = (s, k) => pausedOn(s, k);
export function advance(s, today) {
  if (today < s.start) return s;
  let k = s.last ? addDays(s.last, 1) : s.start;
  for (; k <= today; k = addDays(k, 1)) {
    s.last = k;
    if (pausedOn(s, k)) continue;
    const p = s.p + 1, w = weekOf(p);
    if ((p - 1) % 7 === 0) s.weeks[w] = { steps: w ? nextSteps(s, w) : initialSteps(s) };
    if (s.noPush && p > s.noPush + 14) { clearNoPush(s); s.weeks[w].steps.strength = Math.max(0, s.weeks[w].steps.strength - 1); }
    s.days[k] = { p, t: tasksFor(s, p, k, s.weeks[w].steps), m: {} };
    s.p = p;
  }
  comeBack(s, today);
  const old = addDays(today, -120); // старые дни храним коротко
  for (const [d, x] of Object.entries(s.days)) { if (d >= old) break; if (!x.z) { x.t = x.t.map(t => ({ h: t.h })); delete x.ex; delete x.q; delete x.r; delete x.n; x.z = 1; } }
  return s;
}
export function lastMarked(s, before) { let r = null; for (const k in s.days) if (k < before && any(s.days[k]) && (!r || k > r)) r = k; return r; }
function comeBack(s, today) {
  const d = s.days[today], from = lastMarked(s, today); if (!d || !from || any(d) || s.backFor === from) return;
  const gap = diff(today, from) - 1; if (gap <= C.BREAK_SAME) return;
  s.backFor = from;
  const old = s.weeks[weekOf(s.days[from].p)].steps, now = s.weeks[weekOf(d.p)];
  now.steps = { ...old };
  if (gap <= C.BREAK_BACK) for (const h of C.BODY) now.steps[h] = Math.max(0, old[h] - 1);
  else s.needTest = true;
  refresh(s, today);
}
export function applyTest(s, max, today) { // новый замер после долгого перерыва
  s.needTest = false; s.profile.pushups = max; s.profile.pushOffset = pushStart(max);
  const st = steps(s); st.strength = 0; st.push = 0; st.cardio = Math.min(st.cardio, 1);
  refresh(s, today);
}
export function refresh(s, k) { // пересчитать задачи дня, отметки остаются
  const d = s.days[k]; if (!d) return;
  d.t = tasksFor(s, d.p, k, s.weeks[weekOf(d.p)].steps);
  for (const h in d.m) if (!d.t.some(t => t.h === h)) delete d.m[h];
  delete d.ex;
  for (const t of d.t) { const g = target(t); if (!(t.h in d.m)) continue; if (g && amountKnown(d, t.h)) d.m[t.h] = Math.min(1, amount(d, t) / g); else if (t.ex && hasParts(d, t.h)) d.m[t.h] = exShare(d, t); if (!d.m[t.h]) delete d.m[t.h]; }
}
const amountKnown = (d, h) => (h === 'water' ? d.q : d.n?.[h]) != null;

// ---------- отметки
export const canMark = (s, k, today) => !!s.days[k] && diff(today, k) >= 0 && diff(today, k) <= 1;
export function mark(s, k, h, v, today) {
  if (!canMark(s, k, today)) return false;
  const d = s.days[k]; if (!d.t.some(t => t.h === h)) return false;
  if (v) d.m[h] = v; else delete d.m[h];
  // вчера могло быть концом прошлой недели: новая норма пересчитывается, если день ещё не начат
  const t = s.days[today];
  if (k !== today && t && !any(t) && weekOf(t.p) !== weekOf(d.p) && s.backFor !== lastMarked(s, today)) { s.weeks[weekOf(t.p)].steps = nextSteps(s, weekOf(t.p)); refresh(s, today); }
  return true;
}
const EASIER = { pushup: 'incline', incline: 'wall' };
export function setPain(s, k, on) {
  const d = s.days[k]; if (!d) return;
  if (!on) { delete d.pain; if (s.noPushFrom === k) { s.noPush = null; delete s.noPushFrom; } refresh(s, k); return; }
  d.pain = true;
  const prev = Object.keys(s.days).filter(x => x < k && s.days[x].t.some(t => t.h === 'strength')).sort().at(-1);
  if (prev && s.days[prev].pain) { s.noPush = d.p + 7; s.noPushFrom = k; }
  const moved = {};
  for (const t of d.t) if (t.h === 'strength') {
    for (const e of t.ex) if (isPush(e) && d.r?.['strength:' + e[0]] != null) { moved['strength:' + (EASIER[e[0]] || 'incline')] = d.r['strength:' + e[0]]; delete d.r['strength:' + e[0]]; }
    if (d.r) Object.assign(d.r, moved);
    t.ex = t.ex.filter(e => !(s.noPush && (e[0].startsWith('pushup') || e[0] === 'incline')))
      .map(e => (e[0].startsWith('pushup') || e[0] === 'incline' ? [EASIER[e[0]] || 'incline', Math.min(2, e[1]), Math.min(8, e[2])] : e));
    if (d.m.strength && hasParts(d, 'strength')) { d.m.strength = exShare(d, t); if (!d.m.strength) delete d.m.strength; }
  }
}
export const clearNoPush = s => { s.noPush = null; delete s.noPushFrom; };
export const pause = (s, k) => { if (!pausedOn(s, k)) { s.pauses.push({ from: k, to: null }); const d = s.days[k]; if (d && !any(d) && k === s.last) { delete s.days[k]; s.p--; if (s.p % 7 === 0) s.weeks.length = Math.max(0, weekOf(s.p + 1)); } else s.pauses.at(-1).from = addDays(k, 1); } };
export function resume(s, k) {
  const x = s.pauses.find(q => !q.to); if (!x) return;
  if (k <= x.from) s.pauses.pop(); else x.to = k;
  if (!s.days[k]) { s.last = addDays(k, -1); advance(s, k); }
}

// ---------- опыт, уровень, серия, боссы, качества, значки
export const levelOf = xp => { let l = 1; while (xp >= C.levelCost(l)) { xp -= C.levelCost(l); l++; } return { level: l, into: xp, need: C.levelCost(l) }; };
export const rankOf = l => { let i = C.RANKS.length - 1; while (l < C.RANKS[i][1]) i--; return i; };
export const starsOf = l => (l < C.STAR_FROM ? 0 : Math.floor((l - C.STAR_FROM) / C.STAR_EVERY) + 1);
export const counted = d => d.t.length > 0 && Object.values(d.m).filter(x => x > 0).length >= d.t.length / 2;
export const full = d => d.t.length > 0 && d.t.every(t => d.m[t.h] > 0);
export const taskXp = (d, v) => (C.XP.day / d.t.length) * v;

export function compute(s, today) {
  const keys = Object.keys(s.days).filter(k => k <= today).sort();
  const r = { xp: 0, count: 0, streak: 0, best: 0, shields: C.SHIELDS_PER_WEEK, shieldUsed: null, weeks: [], bosses: [], comeback: false, badges: { ...s.badges }, days: {} };
  const b = {}; let had = false, prevOk = true, w0 = -1;
  for (const k of keys) {
    const d = s.days[k], w = weekOf(d.p), ok = counted(d), open = diff(today, k) <= 1;
    if (w !== w0) { r.shields = C.SHIELDS_PER_WEEK; w0 = w; r.weeks[w] = { hits: 0, days: 0 }; }
    let x = 0; for (const h in d.m) x += taskXp(d, d.m[h]);
    const all = full(d); if (all) { x += C.XP.full; b.full = 1; }
    if (Object.values(d.m).some(v => v > 0)) b.first = 1;
    r.weeks[w].days++;
    if (ok) {
      if (had && !prevOk) { x += C.XP.comeback; b.back = 1; if (k === today) r.comeback = true; }
      r.count++; r.streak++; r.best = Math.max(r.best, r.streak); had = true;
      if (++r.weeks[w].hits === C.XP.bossHits) { x += C.XP.week; if (!isCamp(w)) { r.bosses.push(w); b.boss = 1; if (seasonWeek(w) === 12) b.main = (b.main || 0) + 1; } }
    } else if (!open) {
      if (r.shields > 0) { r.shields--; if (r.streak) r.shieldUsed = k; } else r.streak = 0;
    }
    prevOk = ok; r.xp += x; r.days[k] = Math.round(x);
    if (d.p % 84 === 0 && !open) b.season = d.p / 84;
  }
  r.xp = Math.round(r.xp);
  for (const n of [7, 30, 100]) if (r.count >= n) b['d' + n] = 1;
  if (r.count >= 365) b.d365 = Math.floor(r.count / 365);
  if (r.best >= 14) b.s14 = 1; if (r.best >= 100) b.s100 = 1;
  Object.assign(r, levelOf(r.xp));
  const ranks = rankOf(r.level); r.rank = Math.max(ranks, s.seen.rank); r.stars = Math.max(starsOf(r.level), s.seen.star);
  r.quality = qualities(s, today);
  if (Object.values(r.quality).some(v => v >= 80)) b.q80 = 1;
  const hard = harder(s); if (hard) b.harder = hard;
  for (const i in b) r.badges[i] = Math.max(r.badges[i] || 0, b[i]);
  return r;
}
export function qualities(s, today) {
  const win = Object.keys(s.days).filter(k => k <= today).sort().slice(-28).map(k => s.days[k]), out = {}, grow = Math.min(1, win.length / 28);
  for (const [q, hs] of Object.entries(C.QUALITIES)) {
    let n = 0, sum = 0;
    for (const d of win) {
      if (!hs) { n++; sum += counted(d) ? 1 : 0; continue; }
      const t = d.t.filter(x => hs.includes(x.h)); if (!t.length) continue;
      n++; sum += t.reduce((a, x) => a + (d.m[x.h] || 0), 0) / t.length;
    }
    out[q] = n ? Math.round(100 * grow * sum / n) : 0;
  }
  return out;
}
export const harder = s => { // сколько более сложных вариантов отжиманий и приседаний открыто
  const top = Math.max(0, ...s.weeks.map(w => w.steps.strength)); if (!s.habits.includes('strength')) return 0;
  return (top >= 3 ? 1 : 0) + (top >= 6 ? 1 : 0) + (top >= 9 ? 2 * Math.floor((top - 9) / 9) + 1 : 0);
};
