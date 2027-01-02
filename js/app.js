import * as C from './config.js';
import * as E from './engine.js';
import * as A from './art.js';
import * as S from './store.js';
import { EX } from './exercises.js';
import * as G from './stretch.js';

const $ = i => document.getElementById(i), app = $('app');
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => String(Math.round(n * 100) / 100).replace('.', ',');
const pl = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
const dmy = k => new Date(k + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
const IC = { sleep: 'M3 18h18M7 18a5 5 0 0 1 10 0M12 10V4M9 7l3-3 3 3', water: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', strength: 'M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12', warmup: 'M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM4 9l8 2 8-2M12 11v5M12 16l-4 5M12 16l4 5', cardio: 'M14 5a2 2 0 1 0 0-.1M8 11l4-3 3 3 4 1M12 8l-1 6 4 3v5M11 14l-3 3H4', food: 'M4 11h16a8 8 0 0 1-16 0zM9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4M8 21h8', learning: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', review: 'M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z' };
const icon = h => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[h]}"/></svg>`;
const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const cross = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';

let st = S.load(), menu = S.loadMenu(), demo = 0, today = E.dayKey(), day = today, view = 'today', R = null, canSave = true;

// ---------- тексты заданий
const setText = e => `${e[1]} × ${e[2]}${e[3] === 'h' ? ' с' : ''}`;
const isPush = E.isPush;
const runMin = t => t.iv.reduce((a, i) => a + (i[0] === 'r' ? i[1] : 0), 0);
const total = E.cardioTotal;
const UNIT = { water: 'л', cardio: 'мин', learning: 'мин', food: 'приёма с белком' };
const CHIPS = { water: [.25, .5], cardio: [5, 10], learning: [5, 10], food: [1] };
const STEP = { water: .25, cardio: 1, learning: 1, food: 1 };
const cardioName = t => (t.walk ? `Ходьба ${t.walk} минут` : t.iv.length === 1 ? `Бег ${t.iv[0][1]} минут` : `Бег с шагом, ${num(total(t))} мин`);
const ivText = t => { const r = t.iv.filter(i => i[0] === 'r').map(i => i[1]), same = r.every(x => x === r[0]); return same ? `${r.length} × ${num(r[0])} мин бега, между ними шаг ${num(t.iv[1][1])} мин` : 'бег ' + r.map(num).join(', ') + ' мин, между ними шаг'; };
function text(t, d) {
  switch (t.h) {
    case 'sleep': return [`Подъём до ${t.wake}`, `лечь до ${t.bed}`];
    case 'water': return [`Вода ${num(t.l)} л`, 'нажатие добавляет 250 мл'];
    case 'strength': { const p = t.ex.find(isPush); return [t.light ? 'Лёгкая силовая' : 'Силовая', (p ? `отжимания ${setText(p)}, ` : '') + `всего ${t.ex.length} ${pl(t.ex.length, 'упражнение', 'упражнения', 'упражнений')}`]; }
    case 'warmup': return ['Разминка плеч и спины', '5 минут, два упражнения'];
    case 'cardio': return [cardioName(t), t.walk ? 'темп, при котором можно говорить' : t.iv.length === 1 ? 'плюс по 5 минут шага до и после' : ivText(t)];
    case 'food': return C.FOOD[t.stage].slice(0, 2);
    case 'learning': return [`Чтение или учёба ${t.min} минут`, 'книга, курс или язык'];
    default: return ['Вечерний итог', 'отметить день, 2 минуты'];
  }
}
const minText = t => (t.h === 'food' ? C.FOOD[t.stage][2] : C.HABITS[t.h].min);

// ---------- сохранение и пересчёт
function commit() { if (!demo) canSave = S.save(st); draw(); }
function sync() { // новый день мог наступить, пока сайт был открыт
  const t = E.dayKey(); if (!st) return; const fresh = t !== today || !st.last;
  today = t; E.advance(st, today); if (fresh || !st.days[day]) day = today; commit();
}
const cur = () => st.days[day];
const P = () => st.days[today]?.p || Math.max(1, st.p);

// ---------- экран «Сегодня»
function draw() {
  if (!st) return;
  R = E.compute(st, today); const p = P(); A.sky(app, p);
  st.badges = { ...st.badges, ...R.badges };
  if (view === 'today') drawToday(p); if (view === 'path') drawPath(p); if (view === 'me') drawMe();
}
function drawToday(p) {
  const d = cur(), paused = E.isPaused(st, today), wait = today < st.start, n = d ? d.t.length : 1;
  const done = d ? d.t.reduce((a, t) => a + part(t, d), 0) / n : 0, sf = (A.seasonDay(p) - 1) / 83;
  if (!$('mt')) $('scene').innerHTML = A.scene() + '<div class="hd"><h1><span id="dn"></span><small id="dw"></small></h1><p><b id="sn"></b><span id="sr"></span><br><span id="sh"></span></p></div>';
  $('sunG').style.transform = `translateY(${318 - sf * 95 - done * 62}px)`; $('stars').style.opacity = Math.max(0, 1 - sf * 2);
  $('dn').textContent = R.count; $('dw').textContent = pl(R.count, 'день засчитан', 'дня засчитано', 'дней засчитано');
  $('sn').textContent = A.stage(p); $('sr').textContent = 'Серия ' + R.streak; $('sh').textContent = 'Щиты ' + R.shields;
  const low = missed() > 0 && !done; $('mt').innerHTML = A.man(R.rank, .15 + done * .85, low);
  const w = E.weekOf(p), hits = Math.min(C.XP.bossHits, R.weeks[w]?.hits || 0);
  let h = `<div class="xp"><b>${C.RANKS[R.rank][0]}, уровень ${R.level}</b><span>${R.into} из ${R.need} опыта</span></div><div class="bar"><i style="transform:scaleX(${R.into / R.need})"></i></div>`;
  if (demo) h += `<div class="card"><b>Это пример, день ${p}</b><p>Отметки здесь не сохраняются.</p><button class="btn q" data-a="leave">Выйти из примера</button></div>`;
  if (!canSave) h += '<div class="card"><b>Отметки не сохраняются</b><p>Браузер не даёт сайту хранить данные. Выключите частный доступ и откройте сайт снова.</p></div>';
  if (wait) h += `<div class="card"><b>Старт ${dmy(st.start)}</b><p>Задания появятся в этот день в 4:00.</p><button class="btn" data-a="now">Начать сегодня</button></div>`;
  else if (paused) h += pauseCard();
  else {
    h += `<p class="boss"><span>${E.isCamp(w) ? '<b>Привал</b>, лёгкая неделя' : `${E.seasonWeek(w) === 12 ? 'Главный босс' : 'Босс недели'}: <b>${A.weekName(w)}</b>`}</span><span role="img" aria-label="Засчитано ${hits} из ${C.XP.bossHits} дней">${Array.from({ length: C.XP.bossHits }, (_, i) => `<i class="${i < hits ? 'h' : ''}"></i>`).join('')}</span></p>`;
    h += notices();
    const y = E.addDays(today, -1);
    if (st.days[y]) h += `<div class="seg"><button data-a="day" data-k="${y}" class="${day === y ? 'on' : ''}" aria-pressed="${day === y}">Вчера</button><button data-a="day" data-k="${today}" class="${day === today ? 'on' : ''}" aria-pressed="${day === today}">Сегодня</button></div>`;
    h += d ? d.t.map(t => row(t, d)).join('') : '';
    h += `<p class="note">День ${p}, неделя ${E.seasonWeek(w)} из 12. Записывайте, сколько вышло на самом деле: часть тоже приносит опыт. Чтобы день был засчитан, начните хотя бы половину задач.</p><button class="btn q" style="margin-top:14px" data-a="guide">Растяжка и техника упражнений</button>`;
  }
  $('sheet').innerHTML = h;
}
const part = (t, d) => d.m[t.h] || 0;
const pct = v => Math.max(1, Math.min(99, Math.round(v * 100))) + '%';
function did(t, d) { // что показать под названием, когда задание начато
  const v = d.m[t.h] || 0; if (!v) return '';
  if (E.target(t)) { const a = E.amount(d, t), g = E.target(t); return `${num(a)} из ${num(g)} ${UNIT[t.h]}${a > g ? ', больше нормы' : ''}`; }
  if (t.ex) { const i = t.ex.findIndex(isPush), e = t.ex[i]; const all = t.ex.length; return v === 1 ? (t.h === 'strength' && e ? `отжимания ${E.exDone(d, t, i)} из ${E.exTotal(e)}, все ${all} ${pl(all, 'упражнение', 'упражнения', 'упражнений')}` : 'сделано полностью') : e && E.exDone(d, t, i) ? `отжимания ${E.exDone(d, t, i)} из ${E.exTotal(e)}, всего ${pct(v)}` : `сделано ${pct(v)}`; }
  return v < 1 ? 'сделан минимум' : 'сделано';
}
function row(t, d) {
  const [a, b] = text(t, d), v = d.m[t.h] || 0, c = v === 1 ? 'done' : v ? 'half' : '';
  const say = t.h === 'water' && v < 1 ? 'Добавить 250 мл' : v === 1 ? 'Снять отметку: ' + a : 'Отметить полностью: ' + a;
  return `<div class="t ${c}" id="t-${t.h}"><i class="f" style="transform:scaleX(${part(t, d)})"></i><button class="go" data-a="open" data-h="${t.h}">${icon(t.h)}<span><b>${esc(a)}</b><em>${esc(did(t, d) || b)}</em></span></button><button class="ck" data-a="tick" data-h="${t.h}" aria-label="${esc(say)}" aria-pressed="${v === 1}"><span style="--p:${v * 100}%">${tick}</span></button></div>`;
}
const missed = () => { const l = E.lastMarked(st, today); return l ? E.diff(today, l) - 1 : 0; };
function notices() {
  let h = ''; const gap = missed(), fresh = !Object.values(st.days[today]?.m || {}).some(x => x);
  if (st.needTest) h += `<div class="card"><b>С возвращением</b><p>Перерыв был долгим, поэтому начнём с нового замера. Сколько отжиманий от пола получается подряд, без боли и не до отказа?</p><div class="fl"><label for="re">Отжиманий подряд</label><input id="re" type="number" inputmode="numeric" min="0" max="200" value="0"></div><button class="btn" data-a="retest">Пересчитать норму</button></div>`;
  else if (gap >= 2 && fresh) h += `<div class="card"><b>С возвращением</b><p>${gap > C.BREAK_SAME ? 'Нагрузка стала на шаг легче. ' : 'Норма осталась прежней. '}За первый засчитанный день будет +${C.XP.comeback}.</p></div>`;
  else if (R.shieldUsed === E.addDays(today, -2)) h += '<div class="card"><b>Щит сработал</b><p>Серия цела, хотя позавчера был пропуск.</p></div>';
  const age = E.diff(today, st.backupAt || st.start);
  if (!demo && age >= 7 && R.count >= 5) h += `<div class="card"><b>Пора сохранить копию</b><p>${st.backupAt ? `Последняя была ${dmy(st.backupAt)}.` : 'Копий пока нет.'} Отметки живут только в этом телефоне.</p><button class="btn q" data-a="backup">Сохранить в Файлы</button></div>`;
  return h;
}
function pauseCard() {
  const x = st.pauses.find(q => !q.to), n = E.diff(today, x.from);
  return `<div class="card"><b>Привал с ${dmy(x.from)}</b><p>${n >= 14 ? `Прошло ${n} ${pl(n, 'день', 'дня', 'дней')}. Готовы идти дальше?` : 'Серия и уровень ждут на месте.'}</p><button class="btn" data-a="resume">Продолжить путь</button></div>`;
}

// ---------- отметки и праздники
let fresh = null;
function change(h, v, el, put = () => E.setWhole(st, day, h, v, today)) { // put записывает отметку, v это её доля
  const d = cur(), before = R, wasFull = E.full(d), was = d.m[h] || 0;
  if (!put()) return; v = d.m[h] || 0;
  const t = d.t.find(x => x.h === h); commit();
  const e = $('t-' + h); if (v) e?.classList.add('pop');
  if (v > was && el && !$('panel').childElementCount) fly(e, '+' + Math.round(E.taskXp(d, v - was)));
  if (v) { if (v === 1 || el) chime(); celebrate(before, !wasFull && E.full(d) && !d.f, d); }
  return t;
}
function fly(e, s) {
  if (!e) return; const r = e.getBoundingClientRect(), a = app.getBoundingClientRect(), f = document.createElement('span');
  f.className = 'fly'; f.textContent = s; f.style.cssText = `right:20px;top:${r.top - a.top}px`; app.append(f); setTimeout(() => f.remove(), 900);
}
function celebrate(b, closed, d) {
  const L = [], up = R.rank > b.rank, star = R.stars > b.stars, boss = R.bosses.length > b.bosses.length;
  if (R.level > b.level && !up) L.push(`Уровень ${R.level}`);
  if (boss) L.push(`Босс «${A.weekName(R.bosses.at(-1))}» побеждён, +${C.XP.week}`);
  if (R.comeback && !b.comeback) L.push(`С возвращением, +${C.XP.comeback}`);
  for (const k in R.badges) if ((R.badges[k] || 0) > (b.badges[k] || 0)) L.push(`Значок «${C.BADGES[k][0]}»`);
  st.seen.rank = R.rank; st.seen.star = R.stars;
  if (up || star || closed || boss) {
    if (closed) d.f = 1; if (!demo) S.save(st);
    clearTimeout(fresh); $('toast').classList.remove('on');
    fresh = setTimeout(() => {
      const last = d.p % 84 === 0 && closed, prize = up || star || last;
      const title = last ? `Вершина ${d.p / 84}<br>взята` : up ? `Новое звание:<br>${C.RANKS[R.rank][0]}` : star ? `Звезда ${R.stars}` : closed ? 'День<br>закрыт' : 'Босс<br>побеждён';
      $('fin').innerHTML = `<div><div id="fm">${A.dawn(R.rank)}</div><h2 id="ft">${title}</h2><p>${closed ? `+${R.days[day]} опыта, серия ${R.streak}` : `Серия ${R.streak}`}</p><ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}${prize ? '<li>Время для настоящей награды: выберите её себе сами</li>' : ''}</ul><button class="btn" data-a="fin">Идти дальше</button></div>`;
      closePanel(); $('fin').classList.add('on'); $('fin').querySelector('.btn').focus({ preventScroll: true });
    }, 700);
  } else if (L.length) toast(L.join('. '));
}
let tt; const toast = (s, undo) => { $('toast').textContent = s; if (undo) $('toast').insertAdjacentHTML('beforeend', '<button data-a="undo">Вернуть</button>'); $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), undo ? 6000 : 3200); };
let lost = null; // снятая отметка вместе с числами, чтобы случайное нажатие можно было отменить
const keep = h => { const d = cur(); lost = { day, h, was: JSON.stringify([d.m, d.q, d.n, d.r, d.ex]) }; };
function unmark(h) { keep(h); change(h, 0); toast('Отметка снята', true); }
let ac; function chime(f = 660) {
  if (!st?.settings.sound) return;
  try { ac ??= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(f, t); o.frequency.setValueAtTime(f * 1.335, t + .09); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .45); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .5); } catch { /* звук необязателен */ }
}

// ---------- панель поверх экрана
let back = null;
function panel(title, html, close = true) {
  if ($('panel').hidden) back = document.activeElement;
  $('panel').innerHTML = `<div class="ph"><h2 id="ph" tabindex="-1">${title}</h2>${close ? `<button class="x" data-a="close" aria-label="Закрыть">${cross}</button>` : ''}</div>${html}`;
  $('panel').hidden = false; $('panel').scrollTop = 0; $('ph').focus({ preventScroll: true });
}
function closePanel() { stopTimer(); clearTimeout(later); if ($('panel').hidden) return; $('panel').hidden = true; $('panel').innerHTML = ''; if (st) draw(); back?.isConnected && back.focus({ preventScroll: true }); }

let openH = null, later = 0;
function openTask(h, keep) {
  clearTimeout(later); const d = cur(), t = d.t.find(x => x.h === h); if (!t) return closePanel(); openH = h;
  const [a, b] = text(t, d), v = d.m[h] || 0, top = $('panel').scrollTop, g = E.target(t), foc = keep && document.activeElement?.dataset.f; let c = `<p class="lead">${esc(h === 'water' ? 'запишите, сколько выпито на самом деле' : b)}</p>`;
  if (g) c += amountCard(h, E.amount(d, t), g, v); else if (t.ex) c += `<div class="bar" style="margin:0 0 6px"><i style="transform:scaleX(${v})"></i></div><p class="note" style="margin:0 0 14px">${v === 1 ? 'Сделано полностью' : v ? `Сделано ${pct(v)}, опыт уже засчитан` : 'Запишите, сколько получилось. Опыт засчитается и за часть.'}</p>`;
  c += G.before(t);
  if (t.ex) {
    c += t.ex.map((e, i) => exCard(e, i, E.exDone(d, t, i))).join('');
    if (t.test) c += '<div class="card"><b>Контрольный замер</b><p>В последнем подходе отжиманий посчитайте, сколько выходит чисто, и остановитесь за 1–2 повтора до отказа или при любой боли.</p></div>';
  } else if (h === 'cardio' && !t.walk) c += `<ul class="chg"><li><span>Шаг для разминки</span><b>${t.warm} мин</b></li>${rounds(t)}<li><span>Шаг в конце</span><b>${t.cool} мин</b></li></ul><p class="note">Темп такой, чтобы можно было говорить фразами. Если тяжело, перейдите на шаг и продолжайте.</p>`;
  else if (h === 'cardio') c += '<div class="card"><p>Можно разделить на две прогулки. Удобная обувь, ровный темп.</p></div>';
  else if (h === 'water') c += `<p class="note">Пейте в течение дня, не всё сразу. В жару и после бега нужно больше.</p>`;
  else if (h === 'food') c += foodCard(t);
  else if (h === 'sleep') c += '<div class="card"><p>Важнее одинаковое время каждый день, включая выходные. Если легли поздно, встаньте не позже чем на 30 минут от цели: это засчитается как минимум.</p></div>';
  else if (h === 'learning') c += '<div class="card"><p>Телефон в другую комнату, таймер на стол. Считается всё, что двигает вас вперёд: книга, курс, язык.</p></div>';
  else c += '<div class="card"><p>Просмотрите задачи дня и отметьте сделанное. Можно одной фразой ответить себе, что сегодня получилось.</p></div>';
  c += G.after(t) + '<div style="height:8px"></div>';
  c += `<button class="btn" data-a="set" data-v="1" aria-pressed="${v === 1}">${v === 1 ? 'Сделано полностью' : 'Отметить полностью'}</button>`;
  if (v < 1 && !g && !t.ex) c += `<button class="btn q" data-a="set" data-v=".5" aria-pressed="${v === .5}">Минимум: ${esc(minText(t))}</button>`;
  if (v) c += '<button class="btn q" data-a="set" data-v="0">Снять отметку</button>';
  if (C.BODY.includes(h) || h === 'warmup') c += `<div class="two" style="margin-top:20px"><button class="btn q" data-a="pain" aria-pressed="${!!d.pain}">Болит</button><button class="btn q" data-a="hard" aria-pressed="${!!d.hard}">Было тяжело</button></div>${d.pain ? '<p class="note">Упражнение, от которого больно, сегодня пропустите. Отжимания стали легче, на следующей неделе нагрузка не вырастет. Если боль усиливается или не проходит две недели, покажитесь врачу.</p>' : d.hard ? '<p class="note">Запомнили: на следующей неделе нагрузка не вырастет.</p>' : ''}`;
  panel(esc(a), c); if (keep) { $('panel').scrollTop = top; if (foc) $('panel').querySelector(`[data-f="${foc}"]`)?.focus({ preventScroll: true }); }
}
// Поле «сколько сделано»: минус, число, плюс
const stepper = (f, v, step, act, label) => `<div class="stp"><button data-a="${act}" data-d="${-step}" data-f="${f}-" aria-label="Меньше"${v > 0 ? '' : ' aria-disabled="true"'}>−</button><input type="text" inputmode="decimal" value="${num(v)}" data-n="${act}" data-f="${f}" aria-label="${label}"><button data-a="${act}" data-d="${step}" data-f="${f}+" aria-label="Больше">+</button></div>`;
const amountCard = (h, a, g, v) => `<section class="card amt"><b>Сколько сделано</b>${stepper('amt', a, STEP[h], 'amt', 'Сделано, ' + UNIT[h])}<p>из ${num(g)} ${UNIT[h]}${a > g ? '. Больше нормы, здорово' : v && v < 1 ? `, это ${pct(v)}` : ''}</p><div class="bar"><i style="transform:scaleX(${v})"></i></div>${h === 'food' ? '' : `<div class="two">${CHIPS[h].map(c => `<button class="btn q" data-a="amt" data-d="${c}" data-f="c${c}">+${h === 'water' ? c * 1000 + ' мл' : c + ' мин'}</button>`).join('')}</div>`}</section>`;
const rounds = t => { const g = []; for (let i = 0; i < t.iv.length; i += 2) { const r = t.iv[i][1], w = t.iv[i + 1]?.[1], l = g.at(-1); if (l && l.r === r && (l.w === w || !w)) l.n++; else g.push({ r, w, n: 1 }); } return g.map(x => `<li><span>${x.n > 1 ? x.n + ' × ' : ''}бег${x.w ? ', потом шаг' : ''}</span><b>${num(x.r)}${x.w ? ' + ' + num(x.w) : ''} мин</b></li>`).join(''); };
function exCard(e, i, n) {
  const all = E.exTotal(e), on = n >= all, hold = e[3] === 'h', x = EX[e[0]], kg = st.profile.dumbbell, side = e[4] ? ' на каждую сторону' : x.each ? ' на каждую ногу' : '';
  return `<section class="ex ${on ? 'done' : ''}"><div class="top"><div><h3>${x.name}</h3><p>${setText(e)}</p>${x.muscles ? `<small>${x.muscles}</small>` : ''}</div><button class="ck" data-a="ex" data-i="${i}" aria-pressed="${!!on}" aria-label="Сделано: ${x.name}"><span>${tick}</span></button></div>${side || x.load ? `<p class="note" style="margin:0">${[side.trim(), x.load ? (x.load === 2 ? `две гантели по ${num(kg)} кг` : `гантель ${num(kg)} кг`) : ''].filter(Boolean).join(', ')}</p>` : ''}
${x.img.length ? `<div class="pics">${x.img.map((f, n) => `<figure><img src="img/ex/${f}" alt="${x.name}, ${x.cap?.[n] || (n ? 'нижняя или конечная точка' : 'начало')}" loading="lazy">${x.cap ? `<figcaption>${x.cap[n]}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
<div class="did" data-i="${i}">${stepper('ex' + i, n, 1, 'rep', 'Сделано: ' + x.name)}<span>из ${all} ${hold ? pl(all, 'подхода', 'подходов', 'подходов') : ''}</span>${!hold && e[1] > 1 ? `<button class="chip" data-a="rep" data-d="${e[2]}" data-f="s${i}" aria-label="Добавить подход, ${e[2]}">+ подход</button>` : ''}</div>
${hold ? `<button class="btn q tm" data-a="timer" data-s="${e[2]}"><i></i><span>Засечь ${e[2]} секунд</span></button>` : ''}<details ${G.keep('how-' + i)}><summary>Как делать: техника и мышцы</summary><ul>${x.how.map(s => `<li>${s}</li>`).join('')}</ul>${G.extra(e[0], 'ex' + i)}</details></section>`;
}
const MEAL = { breakfast: 'Завтрак', main_1: 'Обед', main_2: 'Ужин', snack: 'Перекус' };
function foodCard(t) {
  let c = `<div class="card"><p>${['Ешьте как обычно и добавьте один белковый перекус: творог, йогурт, яйца, рыба или курица.', 'Соберите завтрак или обед с белком, обычный приём пищи и перекус. Калории пока не считаем.', 'Три приёма пищи и перекус. Белок в каждом приёме, половина тарелки овощи.'][t.stage]}</p></div>`;
  if (menu && t.stage) { const m = menu[E.weekday(day)]; c += `<h3 class="big" style="margin:18px 0 6px">Меню на сегодня</h3>${Object.entries(m.meals).map(([k, x]) => `<div class="card"><b>${esc(MEAL[k] || k)}, ${Math.round(x.kcal)} ккал</b><p>${Object.entries(x.grams).map(([n, g]) => esc(n) + ' ' + esc(g) + ' г').join(', ')}</p></div>`).join('')}`; }
  return c;
}
let tm = null;
function stopTimer() { if (tm) { clearInterval(tm.i); tm.b.querySelector('span').textContent = tm.t; tm.b.querySelector('i').style.transform = ''; tm = null; } }
function timer(b) {
  if (tm?.b === b) return stopTimer(); stopTimer();
  const n = +b.dataset.s, sp = b.querySelector('span'), bar = b.querySelector('i'), t0 = Date.now() + 3000; let rang = false;
  tm = { b, t: sp.textContent, i: 0 }; navigator.wakeLock?.request('screen').then(l => setTimeout(() => l.release(), (n + 5) * 1000)).catch(() => {});
  const f = () => { const s = (Date.now() - t0) / 1000; if (s < 0) sp.textContent = 'Приготовьтесь, ' + Math.ceil(-s); else if (s < n) { if (!rang) { rang = true; chime(520); } sp.textContent = `Держим, ${Math.ceil(n - s)}`; bar.style.transform = `scaleX(${s / n})`; } else { chime(880); stopTimer(); sp.textContent = 'Готово, ещё раз'; } };
  f(); tm.i = setInterval(f, 100);
}

// ---------- путь и герой
function drawPath(p) {
  const ok = {}, m = A.mountain(p); for (const d of Object.values(st.days)) if (A.mountain(d.p) === m) ok[A.seasonDay(d.p)] = E.counted(d);
  $('path').innerHTML = A.path(p, ok, R.rank);
}
function drawMe() {
  const wk = E.weekOf(P()), last = st.measures.at(-1), won = [...new Set(R.bosses.map(E.bossIndex))];
  $('me').innerHTML = `<div class="hero">${A.hero(R.quality, R.rank, .3 + .7 * R.into / R.need)}</div><div class="pad"><h2>${C.RANKS[R.rank][0]}${R.stars ? ', звёзд ' + R.stars : ''}</h2>
<p>${R.rank < 4 ? `Следующий облик: ${C.RANKS[R.rank + 1][0]}, уровень ${C.RANKS[R.rank + 1][1]}` : `Следующая звезда на уровне ${C.STAR_FROM + C.STAR_EVERY * R.stars}`}. Качества показывают форму за последние 28 дней.</p>
<div class="nums"><div><b>${R.count}</b>${pl(R.count, 'день засчитан', 'дня засчитано', 'дней засчитано')}</div><div><b>${R.best}</b>лучшая серия</div><div><b>${R.bosses.length}</b>${pl(R.bosses.length, 'босс побеждён', 'босса побеждено', 'боссов побеждено')}</div></div>
<div class="kit">${A.kit(R.rank)}</div>
<div class="two" style="margin-top:16px">${wk > 0 ? '<button class="btn q" data-a="week">Итог недели</button>' : '<button class="btn q" data-a="measure">Замеры</button>'}<button class="btn q" data-a="settings">Настройки</button></div>
${st.measures.length > 1 ? `<h2>Вес</h2><p>Сейчас ${num(last.w)} кг, записей ${st.measures.length}</p>${chart()}` : ''}
<h2>Значки</h2><div class="bg">${Object.entries(C.BADGES).map(([k, b]) => `<div class="${R.badges[k] ? 'y' : ''}"><b>${b[0]}${R.badges[k] > 1 ? ' × ' + R.badges[k] : ''}</b>${b[1]}</div>`).join('')}</div>
<h2>Побеждённые боссы</h2>${won.length ? `<div class="bg">${won.map(i => `<div class="y"><b>${C.BOSSES[i][0]}</b>${C.BOSSES[i][1]}</div>`).join('')}</div>` : '<p>Первый появится здесь, когда за неделю наберётся пять засчитанных дней.</p>'}</div>`;
}
function chart() {
  const m = st.measures.slice(-12), v = m.map(x => x.w), a = Math.min(...v), b = Math.max(...v), W = 340, H = 110, q = m.map((x, i) => [14 + i * (W - 28) / (m.length - 1), 26 + (b - x.w) / (b - a || 1) * 56]);
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block" role="img" aria-label="Вес: ${v.map(num).join(', ')} кг"><path d="M${q.map(x => x.join(' ')).join('L')}" fill="none" stroke="#ff7352" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${q.map((x, i) => `<circle cx="${x[0]}" cy="${x[1]}" r="4.500" fill="#ffc27e"/>${i === 0 || i === q.length - 1 ? `<text x="${x[0]}" y="${x[1] - 11}" fill="#f8eddc" font-size="14" text-anchor="${i ? 'end' : 'start'}">${num(v[i])}</text><text x="${x[0]}" y="${H - 6}" fill="#a9bdbf" font-size="13" text-anchor="${i ? 'end' : 'start'}">${dmy(m[i].d)}</text>` : ''}`).join('')}</svg>`;
}

// ---------- итог недели
function norm(h, w) {
  const r = st.weeks[w].steps[h], light = E.isLight(w);
  if (h === 'sleep') return E.sleepFor(st, r).wake; if (h === 'water') return num(E.waterFor(st, r)) + ' л';
  if (h === 'learning') return w + 1 >= C.LEARNING_FROM_WEEK ? E.learningFor(r) + ' мин' : '';
  if (h === 'food') return C.FOOD[E.foodFor(r)][0].toLowerCase();
  if (h === 'cardio') { const t = E.cardioFor(r, light, true); return t.walk ? `ходьба ${t.walk} мин` : `бег ${num(runMin(t))} мин`; }
  const e = E.strengthFor(st, r, light, st.p, st.weeks[w].steps.push).find(isPush); return e ? `${EX[e[0]].name.toLowerCase()} ${setText(e)}` : 'без отжиманий';
}
function weekPanel() {
  const w = E.weekOf(P()) - 1; if (w < 0) return measurePanel(); const x = R.weeks[w] || { hits: 0 }, camp = E.isCamp(w), win = x.hits >= C.XP.bossHits, sw = E.seasonWeek(w), light = E.isLight(w + 1);
  const xp = Object.entries(st.days).filter(([, d]) => E.weekOf(d.p) === w).reduce((a, [k]) => a + (R.days[k] || 0), 0);
  let c = sw === 12 ? `<div class="card"><b>Вершина ${Math.floor(w / 12) + 1} пройдена</b><p>Двенадцать недель позади. Время для настоящей награды: выберите её себе сами. Впереди следующая гора, норма продолжится с того места, где вы сейчас.</p></div>` : '';
  c += `<div class="card"><b>${camp ? (win ? 'Привал удался, +50' : 'Привал закончен') : win ? `${A.weekName(w)}: победа, +50` : `${A.weekName(w)} пока держит тропу`}</b><p>${win ? (camp ? 'Лёгкая неделя пройдена, силы восстановлены.' : C.BOSSES[E.bossIndex(w)][1]) : 'Для победы нужно пять засчитанных дней. На новой неделе будет новый шанс.'}</p></div>
<div class="nums"><div><b>${x.hits}</b>${pl(x.hits, 'засчитанный день', 'засчитанных дня', 'засчитанных дней')}</div><div><b>${xp}</b>опыта</div><div><b>${R.streak}</b>серия</div></div><h3 class="big">Норма на неделю ${E.seasonWeek(w + 1)}</h3>${light ? '<p class="note" style="margin:6px 0">Лёгкая неделя: тренировки короче, тело отдыхает.</p>' : ''}<ul class="chg">`;
  for (const h of ['sleep', 'water', 'strength', 'cardio', 'food', 'learning']) if (st.habits.includes(h)) { const a = norm(h, w), b = norm(h, w + 1), sc = E.weekScore(st, h, [w]); if (b) c += `<li><span>${C.HABITS[h].name}${sc == null ? '' : `<small>сделано ${Math.round(sc * 100)}%</small>`}</span><b>${a && a !== b ? `${a} → ${b}` : `${b}`}</b></li>`; }
  c += `</ul><p class="note" style="margin:10px 0 18px">Норма растёт, если за неделю сделано от 80%. Если выходит заметно меньше, она опускается до того, что получается на самом деле.</p>${measureForm((w + 1) % 2 === 0)}${(w + 1) % 4 === 0 ? '<p class="note">Раз в четыре недели полезно сделать фото при том же свете. Храните его в галерее телефона.</p>' : ''}<button class="btn" data-a="saveweek">Продолжить</button>`;
  panel(`Неделя ${sw} позади`, c, false);
}
const measureForm = waist => `<fieldset><legend>Замеры</legend><div class="fl"><label for="mw">Вес, кг<small>утром, можно пропустить</small></label><input id="mw" type="number" inputmode="decimal" step="0.1" min="30" max="300"></div>${waist ? '<div class="fl"><label for="mt2">Талия, см<small>раз в две недели</small></label><input id="mt2" type="number" inputmode="decimal" step="0.5" min="40" max="250"></div>' : ''}</fieldset>`;
const measurePanel = () => panel('Замеры', measureForm(true) + '<button class="btn" data-a="saveweek">Сохранить</button>');
function saveMeasure() {
  const v = (i, a, b) => { const n = parseFloat(($(i)?.value || '').replace(',', '.')); return n >= a && n <= b ? n : null; }, w = v('mw', 30, 300), t = v('mt2', 40, 250);
  if (!w && !t) return; const l = st.measures.at(-1), m = l?.d === today ? l : { d: today, w: l?.w ?? st.profile.weight }; if (w) { m.w = w; st.profile.weight = w; } if (t) m.t = t; if (m !== l) st.measures.push(m);
}

// ---------- первый запуск
const field = (id, label, small, input) => `<div class="fl"><label for="${id}">${label}${small ? `<small>${small}</small>` : ''}</label>${input}</div>`;
const n = (id, a, b, v = '', step = 1) => `<input id="${id}" type="number" inputmode="decimal" min="${a}" max="${b}" step="${step}" value="${v}" ${v === '' ? 'required' : ''}>`;
const sw = (id, on) => `<input id="${id}" type="checkbox" role="switch" ${on ? 'checked' : ''}>`;
function welcome() {
  A.sky(app, 20);
  panel('Life Reset', `<p class="lead">Каждый день несколько задач. Норма растёт понемногу и только когда получается. Гора берётся за 12 недель, за ней следующая.</p><form id="wf" novalidate>
<fieldset><legend>О вас</legend>${field('fh', 'Рост, см', '', n('fh', 120, 230))}${field('fw', 'Вес, кг', '', n('fw', 35, 250, '', .1))}${field('fa', 'Возраст', '', n('fa', 18, 90))}${field('fg', 'Цель', '', '<select id="fg"><option value="fit">Форма</option><option value="definition">Рельеф</option><option value="gain">Набрать вес</option><option value="lose">Сбросить вес</option></select>')}${field('fp', 'Отжиманий подряд', 'от пола, не до отказа', n('fp', 0, 200))}${field('fd', 'Гантель, кг', '0, если гантелей нет', n('fd', 0, 60, 0, .5))}${field('fs', 'Беречь плечо', 'нагрузка мягче, без рискованных вариантов', sw('fs', false))}</fieldset>
<fieldset><legend>Сейчас и цель</legend>${field('fk', 'Встаю сейчас в', '', '<input id="fk" type="time" value="08:30">')}${field('fq', 'Хочу вставать в', 'сдвиг по 15 минут за неделю', '<input id="fq" type="time" value="07:00">')}${field('fl', 'Воды в день, л', 'сколько пьёте сейчас', n('fl', .5, 3, 1, .25))}</fieldset>
<fieldset><legend>Привычки</legend>${C.CHOOSABLE.map(h => field('h-' + h, C.HABITS[h].name, h === 'learning' ? 'начнётся с третьей недели' : '', sw('h-' + h, true))).join('')}</fieldset>
<fieldset><legend>Старт</legend>${field('fz', 'Первый день', '', `<input id="fz" type="date" value="${today}" min="${today}">`)}</fieldset>
<p class="err" id="we" role="alert"></p><button class="btn">Начать путь</button><button type="button" class="btn q" data-a="demo" data-n="40">Посмотреть пример, день 40</button>
<p class="note">Все ответы и отметки хранятся только в этом браузере. Это не медицинская программа: при болезнях сердца, травмах или беременности сначала спросите врача.</p><button type="button" class="btn q" data-a="pick">Восстановить из копии</button></form>`, false);
  $('panel').insertAdjacentHTML('afterbegin', `<div class="wel"><svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="286" cy="150" r="46" fill="#ffd08a"/><path fill="#7b5f66" d="M-10 220C60 170 120 210 190 160 250 120 320 190 400 150V310H-10Z"/><path fill="#2c4451" d="M-10 260C80 220 160 262 240 226 300 204 350 232 400 214V310H-10Z"/><path fill="#08161d" d="M-10 284C100 266 280 268 400 286V310H-10Z"/><g transform="translate(120 280) scale(1.5)">${A.man(0, .7)}</g></svg></div>`);
}
function begin(e) {
  e.preventDefault(); const bad = (id, s) => { $('we').textContent = s; $(id).focus(); }; const v = (id, a, b) => { const x = parseFloat($(id).value.replace(',', '.')); return x >= a && x <= b ? x : null; };
  const L = [['fh', 120, 230, 'Укажите рост от 120 до 230 см.'], ['fw', 35, 250, 'Укажите вес от 35 до 250 кг.'], ['fa', 18, 90, 'Программа рассчитана на взрослых, от 18 лет.'], ['fp', 0, 200, 'Укажите, сколько отжиманий выходит подряд. Можно 0.'], ['fd', 0, 60, 'Укажите вес гантели или 0.'], ['fl', .5, 3, 'Укажите воду от 0,5 до 3 литров.']], o = {};
  for (const [id, a, b, s] of L) { const x = v(id, a, b); if (x == null) return bad(id, s); o[id] = x; }
  if (!$('fk').value) return bad('fk', 'Укажите время подъёма.'); if (!$('fq').value) return bad('fq', 'Укажите цель подъёма.');
  const hs = C.CHOOSABLE.filter(h => $('h-' + h).checked); if (hs.length < 3) return bad('h-sleep', 'Выберите хотя бы три привычки.');
  const start = $('fz').value || today; if (start < today) return bad('fz', 'Первый день не может быть в прошлом.');
  st = E.newState({ height: o.fh, weight: o.fw, age: o.fa, goal: $('fg').value, pushups: o.fp, dumbbell: o.fd, shoulder: $('fs').checked, wake: $('fk').value, wakeGoal: $('fq').value, water: o.fl }, start, hs);
  st.measures.push({ d: today, w: o.fw }); demo = 0; day = today; S.persist(); $('panel').hidden = true; $('panel').innerHTML = ''; sync(); show('today');
  if (E.bmi(st.profile) < 18.5) toast('Вес ниже нормы: перед нагрузкой лучше спросить врача');
}

// ---------- настройки
function settings() {
  const p = st.profile, paused = st.pauses.some(x => !x.to);
  panel('Настройки', `<fieldset><legend>Привычки</legend>${C.CHOOSABLE.map(h => field('s-' + h, C.HABITS[h].name, '', `<input id="s-${h}" data-s="h" data-h="${h}" type="checkbox" role="switch" ${st.habits.includes(h) ? 'checked' : ''}>`)).join('')}</fieldset>
<fieldset><legend>Нагрузка</legend>${field('sd', 'Гантель, кг', '0, если гантелей нет', `<input id="sd" data-s="dumbbell" type="number" inputmode="decimal" min="0" max="60" step=".5" value="${esc(p.dumbbell)}">`)}${field('ss', 'Беречь плечо', '', `<input id="ss" data-s="shoulder" type="checkbox" role="switch" ${p.shoulder ? 'checked' : ''}>`)}${field('sw', 'Цель подъёма', '', `<input id="sw" data-s="wakeGoal" type="time" value="${esc(p.wakeGoal)}">`)}${field('sm', 'Режим поддержания', 'одна силовая и два кардио, без роста', `<input id="sm" data-s="maintenance" type="checkbox" role="switch" ${st.settings.maintenance ? 'checked' : ''}>`)}${field('so', 'Звук', '', `<input id="so" data-s="sound" type="checkbox" role="switch" ${st.settings.sound ? 'checked' : ''}>`)}</fieldset>
<fieldset><legend>Пауза</legend><p class="note" style="margin:0 0 10px">Болезнь, поездка или просто нет сил. Серия и уровень не изменятся.</p><button class="btn q" data-a="${paused ? 'resume' : 'pause'}">${paused ? 'Продолжить путь' : 'Поставить на паузу'}</button></fieldset>
<fieldset><legend>Копия</legend><p class="note" style="margin:0 0 10px">${st.backupAt ? 'Последняя: ' + dmy(st.backupAt) + '.' : 'Копий пока нет.'} Отметки живут только в этом телефоне, удаление значка может их стереть.</p><button class="btn" data-a="backup">Сохранить в Файлы</button><button class="btn q" data-a="pick">Загрузить копию или личное меню</button></fieldset>
<button class="btn q" data-a="about">О сайте</button><button class="btn q" data-a="ask">Начать заново</button>`);
}
const about = () => panel('О сайте', `<p class="lead">Личный трекер привычек. Без рекламы, сервера и сбора данных: всё хранится в вашем браузере.</p>
<div class="card"><b>Герой</b><p>Пять фигур нарисовал владелец сайта.</p></div>
<div class="card"><b>Рисунки упражнений</b><p>Workout Guide, Bryl Lim, на основе Everkinetic: <a href="https://github.com/bryllim/workout-guide">github.com/bryllim/workout-guide</a></p><p>Open Exercise Art, Alex Mollard: <a href="https://github.com/AlexMollard/Open-Exercise-Art">github.com/AlexMollard/Open-Exercise-Art</a></p><p>Лицензия <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ru">CC BY-SA 4.0</a>. Файлы сжаты, у части изменён цвет линий.</p></div>
<div class="card"><b>Карта мышц</b><p>react-native-body-highlighter, ELABBASSI Hicham, лицензия MIT.</p></div>
<div class="card"><b>Шрифты</b><p>Golos Text и Sofia Sans Extra Condensed, лицензия SIL Open Font License 1.1.</p></div>
<div class="card"><b>Здоровье</b><p>Сайт не заменяет врача. При боли остановитесь, при сильной или долгой боли обратитесь за помощью.</p></div>`);

// ---------- пример: выдуманная история, ничего не сохраняет
function runDemo(N) {
  const start = E.addDays(today, 1 - N); let q = 9; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
  st = E.newState({ height: 180, weight: 80, age: 30, goal: 'fit', pushups: 5, dumbbell: 10, shoulder: false, wake: '08:30', wakeGoal: '07:00', water: 1 }, start); demo = N;
  for (let i = 0; i < N; i++) { const k = E.addDays(start, i); E.advance(st, k); if (i === N - 1) { E.mark(st, k, 'sleep', 1, k); E.setAmount(st, k, 'water', 1, k); E.setAmount(st, k, 'learning', 5, k); } else if (r() > .07) for (const t of st.days[k].t) { const z = r(); if (z > .05) E.mark(st, k, t.h, z > .15 ? 1 : .5, k); } if (i % 7 === 0) st.measures.push({ d: k, w: Math.round((80 - i * .04 + r() * .6) * 10) / 10 }); }
  R = E.compute(st, today); st.seen = { ...st.seen, rank: R.rank, star: R.stars, week: E.weekOf(N) }; day = today; $('panel').hidden = true; $('panel').innerHTML = ''; show('today');
}

// ---------- действия
const act = {
  day: e => { day = e.dataset.k; draw(); },
  open: e => openTask(e.dataset.h),
  tick: e => { const h = e.dataset.h, d = cur(), t = d.t.find(x => x.h === h); if (h === 'water' && d.m.water !== 1) put(h, E.amount(d, t) + .25, e); else if (d.m[h] === 1) unmark(h); else { const part = d.m[h]; keep(h); change(h, 1, e); if (part) toast('Отмечено полностью', true); } },
  undo: () => { const d = st.days[lost?.day]; $('toast').classList.remove('on'); if (!d || !E.canMark(st, lost.day, today)) return; const v = JSON.parse(lost.was); ['m', 'q', 'n', 'r', 'ex'].forEach((k, i) => { if (v[i] == null) delete d[k]; else d[k] = v[i]; }); E.mark(st, lost.day, lost.h, d.m[lost.h], today); lost = null; commit(); if (!$('panel').hidden && openH) openTask(openH, true); },
  amt: e => { const d = cur(); put(openH, E.amount(d, d.t.find(x => x.h === openH)) + +e.dataset.d); openTask(openH, true); },
  rep: e => { const i = +e.closest('.did').dataset.i, d = cur(); putRep(i, E.exDone(d, d.t.find(x => x.h === openH), i) + +e.dataset.d); },
  set: e => { const v = +e.dataset.v; if (v) change(openH, v); else unmark(openH); v ? closePanel() : openTask(openH, true); },
  ex: e => { const d = cur(), t = d.t.find(x => x.h === openH), i = +e.dataset.i, all = E.exTotal(t.ex[i]); putRep(i, E.exDone(d, t, i) >= all ? 0 : all); },
  pain: () => { const d = cur(); E.setPain(st, day, !d.pain); commit(); openTask(openH, true); },
  hard: () => { const d = cur(); if (d.hard) delete d.hard; else d.hard = true; commit(); openTask(openH, true); },
  timer: e => timer(e),
  guide: () => panel('Растяжка и техника', `<div class="lib">${G.library()}</div>`),
  close: () => (st ? closePanel() : welcome()),
  fin: () => { $('fin').classList.remove('on'); $('fin').innerHTML = ''; closePanel(); if (day === today && E.full(cur())) show('path'); else draw(); },
  week: weekPanel, measure: measurePanel, settings, about,
  saveweek: () => { saveMeasure(); st.seen.week = E.weekOf(P()); closePanel(); commit(); },
  retest: () => { const v = parseInt($('re').value, 10); E.applyTest(st, v >= 0 && v <= 200 ? v : 0, today); commit(); toast('Норма пересчитана'); },
  now: () => { st.start = today; sync(); },
  pause: () => { E.pause(st, today); closePanel(); commit(); toast(E.isPaused(st, today) ? 'Привал. Возвращайтесь, когда будете готовы' : 'Пауза начнётся завтра'); },
  resume: () => { E.resume(st, today); day = today; closePanel(); commit(); show('today'); },
  backup: async () => { if (demo) return toast('В примере копия не нужна'); if (await S.backup(st, menu, today)) { st.backupAt = today; commit(); if (!$('panel').hidden) settings(); } },
  pick: () => file.click(),
  ask: () => panel('Начать заново?', '<p class="lead">Все отметки, уровень и замеры на этом устройстве будут удалены. Сначала сохраните копию, если они могут пригодиться.</p><button class="btn" data-a="backup">Сохранить копию</button><button class="btn q" data-a="wipe">Удалить и начать заново</button>'),
  wipe: () => { if (!demo) S.wipe(); location.hash = ''; st = null; menu = demo ? menu : null; demo = 0; welcome(); },
  demo: e => runDemo(+e.dataset.n),
  leave: () => { demo = 0; location.hash = ''; st = S.load(); if (st) { sync(); show('today'); } else welcome(); },
};
const put = (h, v, el) => change(h, 0, el, () => E.setAmount(st, day, h, v, today));
function putRep(i, v, show = afterRep) { const was = cur().m[openH]; change(openH, 0, null, () => E.setReps(st, day, openH, i, v, today)); show(was); }
function afterRep(was) { if (cur().m[openH] === 1 && was !== 1 && openH !== 'strength') closePanel(); /* после силовой панель остаётся: внизу растяжка */ else openTask(openH, true); }

const file = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' });
file.onchange = async () => {
  const f = file.files[0]; file.value = ''; if (!f) return;
  try {
    const x = await S.readFile(f);
    if (x.state) { E.compute(x.state, today); st = x.state; demo = 0; if (x.menu) { menu = x.menu; S.saveMenu(menu); } $('panel').hidden = true; $('panel').innerHTML = ''; sync(); show('today'); toast('Копия загружена'); } else { menu = x.menu; S.saveMenu(menu); toast('Меню загружено, оно откроется в задаче «Питание»'); }
  } catch (e) { toast('Файл не подошёл: ' + (e instanceof SyntaxError ? 'он повреждён' : e.message)); }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a]?.(b); });
app.addEventListener('submit', e => e.target.id === 'wf' && begin(e));
app.addEventListener('focusin', e => e.target.dataset.n && e.target.select());
app.addEventListener('change', e => {
  const x = e.target, k = x.dataset.s;
  if (x.dataset.n) { const v = parseFloat(x.value.replace(',', '.')); if (!(v >= 0)) return openTask(openH, true); // перерисовка чуть позже, чтобы не пропало нажатие на соседнюю кнопку
    if (x.dataset.n === 'amt') { put(openH, v); later = setTimeout(() => openTask(openH, true), 300); } else putRep(+x.closest('.did').dataset.i, v, was => { later = setTimeout(() => afterRep(was), 300); }); return; }
  if (!k) return;
  if (k === 'h') { const left = st.habits.filter(h => h !== x.dataset.h); if (!x.checked && left.length < 3) { x.checked = true; return toast('Оставьте хотя бы три привычки'); } st.habits = x.checked ? [...left, x.dataset.h] : left; }
  else if (k === 'dumbbell') st.profile.dumbbell = Math.min(60, Math.max(0, parseFloat(x.value) || 0));
  else if (k === 'shoulder') st.profile.shoulder = x.checked; else if (k === 'wakeGoal') { if (x.value) st.profile.wakeGoal = x.value; } else st.settings[k] = x.checked;
  if (k !== 'sound') E.refresh(st, today); commit(); if (k === 'sound') chime();
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.n) return e.target.blur(); if (e.key !== 'Escape') return; if ($('fin').classList.contains('on')) act.fin(); else if (st && $('panel').querySelector('.x')) closePanel(); });
function show(v) {
  view = v; document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === v));
  document.querySelectorAll('nav button').forEach(x => { x.classList.toggle('on', x.dataset.v === v); x.setAttribute('aria-current', x.dataset.v === v ? 'page' : 'false'); });
  draw(); $(v).scrollTop = 0; if (v === 'path') { const e = $('path'); e.scrollTop = A.pt(A.seasonDay(P()))[1] * e.clientWidth / 390 - e.clientHeight * .5; }
}
$('nav').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.v); };
$('today').addEventListener('scroll', e => { const y = e.target.scrollTop; document.querySelectorAll('#scene [data-p]').forEach(l => { l.style.transition = 'none'; l.style.transform = `translateY(${y * (1 - l.dataset.p) * .35}px)`; }); }, { passive: true });
const wake = () => { if (st && !demo && !document.hidden && E.dayKey() !== today) { closePanel(); sync(); weekly(); } };
document.addEventListener('visibilitychange', wake); setInterval(wake, 60000);
const weekly = () => { if (st.days[today] && E.weekOf(P()) > st.seen.week) weekPanel(); };

const h = location.hash.match(/^#demo-(\d{1,4})$/);
if (h) runDemo(Math.min(1500, Math.max(1, +h[1]))); else if (st) { sync(); show('today'); weekly(); } else welcome();
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
