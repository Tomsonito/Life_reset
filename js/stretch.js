// Разминка, растяжка, карта мышц и частые ошибки. Рисунки из img/ex, источники техники в img/ex/CREDITS.md
import { EX } from './exercises.js';
import { BODY } from './body.js';
const w = n => `workout-guide__${n}.svg`, o = n => `open-exercise-art__${n}.svg`;

// Динамическая разминка: до тренировки
export const WARM = {
  march: { name: 'Шаг на месте, колени выше', dose: '1 минута', sec: 60, mus: 'всё тело, сгибатели бедра', img: [w('high-knees__1'), w('high-knees__3')], how: ['Шагайте на месте, поднимая колени до удобной высоты. Прыгать не нужно.', 'Руки работают в такт, корпус прямой, дыхание ровное.', 'К концу минуты должно стать тепло, но не тяжело.'] },
  ankles: { name: 'Круги стопой', dose: '10 кругов в каждую сторону', mus: 'голеностоп, икры', img: [o('ankle-circles')], how: ['Держитесь за стул, одна стопа в воздухе.', 'Медленно рисуйте носком круги, сначала в одну сторону, потом в другую.', 'Голень неподвижна, движется только стопа. Потом другая нога.'] },
  legswing: { name: 'Махи ногой', dose: '10 на каждую ногу', mus: 'бёдра спереди и сзади, ягодицы', img: [w('leg-swings-stretch__1'), w('leg-swings-stretch__3')], cap: ['Вперёд', 'Назад'], how: ['Держитесь рукой за стену или спинку стула.', 'Качайте прямой ногой вперёд и назад, начните с малой высоты.', 'Корпус ровный, поясница не прогибается. Это мах без рывка, а не удар.'] },
  arms: { name: 'Круги руками', dose: '10 вперёд, 10 назад', mus: 'плечи, верх спины', img: [w('arm-circles__1')], how: ['Руки в стороны, рисуйте небольшие круги от плеча.', 'Плечи опущены, шея расслаблена.', 'Если плечо беспокоит, держите руки ниже уровня плеч и делайте круги меньше.'] },
  catcow: { name: 'Кошка и корова', dose: '8 раз медленно', mus: 'мышцы вдоль позвоночника, живот', img: [w('cat-cow-stretch__1'), o('cat-cow-stretch')], cap: ['Выдох: спина вверх', 'Вдох: грудь вперёд'], how: ['На четвереньках, ладони под плечами, колени под тазом.', 'На выдохе округлите спину, на вдохе мягко прогнитесь.', 'Двигайтесь в удобном диапазоне, голову не запрокидывайте.'] },
  twist: { name: 'Повороты корпуса', dose: '8 в каждую сторону', mus: 'косые мышцы живота, грудной отдел спины', img: [o('torso-twist-stretch')], how: ['Стопы на ширине плеч, руки скрещены перед грудью.', 'Поворачивайте грудь и плечи, таз смотрит вперёд.', 'Плавно, без рывка в крайней точке.'] },
  easysquat: { name: 'Приседания без веса', dose: '8 раз, неглубоко', mus: 'бёдра, ягодицы', img: [w('bodyweight-squat__3'), w('bodyweight-squat__1')], how: ['Первые повторы до половины глубины, потом ниже.', 'Колени идут в сторону носков, пятки на полу.', 'Темп спокойный: это разогрев, а не подход.'] },
  easypush: { name: 'Отжимания от стены', dose: '8 раз', mus: 'грудь, трицепсы, плечи', img: [w('wall-push-up__1'), w('wall-push-up__2')], how: ['Ладони на стене на уровне груди, тело прямое.', 'Локти назад, около 45 градусов к телу.', 'Должно быть легко. Если в плече больно, отжимания сегодня пропустите.'] },
};
// Статическая растяжка: после тренировки или отдельно, на разогретое тело
export const STRETCH = {
  chest: { name: 'Грудь в дверном проёме', dose: '30 секунд на сторону', sec: 30, mus: 'грудь, перед плеча', img: [o('doorway-chest-stretch')], how: ['Предплечье на косяке, локоть согнут и не выше плеча.', 'Шагните вперёд, пока грудь мягко не потянется.', 'Плечо не поднимайте к уху. Если в нём больно, опустите локоть ниже или пропустите.'] },
  cross: { name: 'Рука поперёк груди', dose: '30 секунд на сторону', sec: 30, mus: 'задняя часть плеча', img: [o('cross-body-shoulder-stretch')], how: ['Проведите прямую руку перед грудью.', 'Другой рукой прижмите её выше или ниже локтя, на сам сустав не давите.', 'Плечи опущены, корпус не поворачивается.'] },
  child: { name: 'Поза ребёнка', dose: '30 секунд', sec: 30, mus: 'широчайшие, поясница', img: [o('child-s-pose')], how: ['Сядьте тазом к пяткам, руки вытяните вперёд, лоб к полу.', 'Дышите в спину, с каждым выдохом опускайтесь чуть ниже.', 'Если тянет в плече, положите руки вдоль тела. Если больно в коленях, подложите подушку под таз.'] },
  hipflexor: { name: 'Выпад на колене', dose: '30 секунд на сторону', sec: 30, mus: 'сгибатели бедра, перед бедра', img: [o('kneeling-hip-flexor-stretch')], how: ['Одно колено на сложенном полотенце, другая стопа впереди.', 'Напрягите живот и подайте таз вперёд, пока не потянет спереди бедра.', 'Спина прямая, в пояснице не прогибайтесь.'] },
  quad: { name: 'Пятка к ягодице стоя', dose: '30 секунд на сторону', sec: 30, mus: 'перед бедра', img: [o('standing-quad-stretch')], how: ['Держитесь за стену, возьмитесь за щиколотку и подтяните пятку к ягодице.', 'Колени рядом, живот напряжён.', 'Если колену больно, отпустите пятку дальше от ягодицы.'] },
  ham: { name: 'Задняя часть бедра', dose: '30 секунд на сторону', sec: 30, mus: 'задняя часть бедра', img: [w('hamstring-stretch__3')], how: ['Пятка на низкой устойчивой опоре, колено чуть согнуто. Опора ниже, чем на рисунке, тоже подходит.', 'Наклоняйтесь от таза с ровной спиной, пока не потянет сзади бедра.', 'Тянуться рукой к носку не нужно: спина округлится, а бедро растянется слабее.'] },
  calf: { name: 'Икры у стены', dose: '30 секунд на сторону', sec: 30, mus: 'икры, ахиллово сухожилие', img: [w('wall-calf-stretch__1')], how: ['Руки на стене, одна нога сзади, колено прямое, пятка на полу.', 'Сгибайте переднее колено, пока не потянет икру.', 'Носки смотрят прямо. Согните заднее колено, и растяжка уйдёт ниже, к ахиллу.'] },
  butterfly: { name: 'Бабочка', dose: '30 секунд', sec: 30, mus: 'внутренняя часть бедра', img: [w('butterfly-stretch__1')], how: ['Сядьте, стопы вместе, спина прямая.', 'Колени сами опускаются к полу, руками на них не давите.', 'Не пружиньте. Если спина округляется, сядьте на подушку.'] },
};
const MUS = { chest: 'грудь', obliques: 'косые мышцы живота', abs: 'пресс', biceps: 'бицепс', triceps: 'трицепс', trapezius: 'трапеция', deltoids: 'плечи', adductors: 'внутренняя часть бедра', quadriceps: 'перед бедра', calves: 'икры', forearm: 'предплечья', 'upper-back': 'верх спины', 'lower-back': 'поясница', gluteal: 'ягодицы', hamstring: 'задняя часть бедра' };
// m: основные мышцы, s: помогают, b: размять перед, a: растянуть после, e: частые ошибки
const push = { m: ['chest', 'triceps'], s: ['deltoids', 'abs'], b: ['arms', 'easypush'], a: ['chest', 'cross'], e: ['Локти разведены в стороны: плечам тяжелее. Ведите их назад.', 'Таз провисает: напрягите живот и ягодицы.', 'Плечи поднимаются к ушам: опустите их перед каждым повтором.'] };
const squat = { m: ['quadriceps', 'gluteal'], s: ['adductors', 'hamstring', 'lower-back'], b: ['legswing', 'ankles', 'easysquat'], a: ['quad', 'butterfly', 'hipflexor'], e: ['Колени заваливаются внутрь: направляйте их к носкам.', 'Пятки отрываются: приседайте выше или поставьте стопы шире.', 'Спина круглая внизу: остановитесь раньше.'] };
const lunge = { ...squat, b: ['legswing', 'easysquat'], a: ['hipflexor', 'quad'], e: ['Переднее колено уходит внутрь: держите его над стопой.', 'Корпус падает вперёд: сделайте шаг длиннее и опускайтесь вниз.', 'Толчок задней ногой: вес держит передняя.'] };
const plank = { m: ['abs', 'obliques'], s: ['deltoids', 'gluteal', 'lower-back'], b: ['catcow', 'arms'], a: ['child'], e: ['Таз провисает и болит поясница: закончите подход или встаньте на колени.', 'Таз торчит вверх: вытянитесь в одну линию.', 'Задержка дыхания: дышите ровно всё время.'] };
export const GUIDE = {
  rot: { m: ['deltoids'], s: ['upper-back'], note: 'Главная работа у вращательной манжеты, маленьких мышц глубоко в плече. На карте показано место.', b: ['arms'], a: ['cross'], e: ['Локоть отходит от бока: зажмите под ним полотенце.', 'Слишком сильный нажим: достаточно половины силы.', 'Плечо поднимается к уху: опустите его и начните заново.'] },
  scapula: { m: ['trapezius', 'upper-back'], s: ['deltoids'], b: ['arms', 'catcow'], a: ['child', 'cross'], e: ['Плечи идут к ушам: сначала опустите, потом сведите.', 'Напряжена шея: лоб лежит на полотенце.', 'Прогиб в пояснице: живот слегка напряжён.'] },
  wall: push, incline: push, pushup: push, pushupslow: push,
  pushupnarrow: { ...push, m: ['triceps', 'chest'] }, pushupfeet: push, pushupshift: push, pushuppack: push,
  squat, squatslow: squat,
  goblet: { ...squat, s: [...squat.s, 'upper-back'], e: ['Гантель уходит от груди: держите её вплотную.', ...squat.e.slice(0, 2)] },
  gobletslow: { ...squat, s: [...squat.s, 'upper-back'], e: ['Гантель уходит от груди: держите её вплотную.', ...squat.e.slice(0, 2)] },
  lunge, bulgarian: lunge, pistol: lunge, bulgarianpack: lunge,
  plank, planklong: plank,
  sideplank: { ...plank, m: ['obliques'], s: ['abs', 'deltoids', 'gluteal'], e: ['Таз опускается: поднимите его или согните колени.', 'Плечо проваливается к уху: оттолкнитесь локтем от пола.', 'Корпус заваливается вперёд: плечи и таз друг над другом.'] },
  planktap: { ...plank, e: ['Таз качается: стопы шире, касания медленнее.', 'Плечо проваливается: отталкивайтесь от пола опорной рукой.', 'Спешка: одно касание примерно за две секунды.'] },
  row: { m: ['upper-back'], s: ['biceps', 'deltoids', 'forearm', 'trapezius'], b: ['catcow', 'arms', 'twist'], a: ['child', 'cross'], e: ['Корпус скручивается вслед за гантелью: грудь смотрит в пол.', 'Плечо тянется к уху: ведите локоть к поясу.', 'Рывок: вверх за секунду, вниз за две.'] },
  birddog: { m: ['lower-back', 'gluteal'], s: ['abs', 'deltoids', 'hamstring'], b: ['catcow'], a: ['child'], e: ['Нога слишком высоко, поясница прогибается: держите её на уровне таза.', 'Таз разворачивается: представьте на пояснице стакан воды.', 'Голова поднята: смотрите в пол.'] },
  bridge: { m: ['gluteal'], s: ['hamstring', 'lower-back', 'abs'], b: ['legswing', 'catcow'], a: ['hipflexor', 'ham'], e: ['Прогиб в пояснице вверху: остановитесь на прямой линии.', 'Сводит заднюю часть бедра: поставьте стопы ближе к тазу.', 'Колени расходятся: держите их на ширине таза.'] },
  rdl: { m: ['hamstring', 'gluteal'], s: ['lower-back', 'upper-back', 'forearm'], b: ['legswing', 'catcow'], a: ['ham', 'hipflexor'], e: ['Спина круглая: наклоняйтесь меньше, это важнее глубины.', 'Получается присед: колени почти не сгибаются, назад уходит таз.', 'Гантели далеко от ног: ведите их вдоль бёдер и голеней.'] },
};
const RUN = { b: ['march', 'ankles', 'legswing'], a: ['calf', 'ham', 'quad', 'hipflexor'] }, WALK = { b: ['ankles'], a: ['calf'] };

// ---------- вывод
const open = new Set(); // что раскрыто, чтобы отметка подхода не сворачивала список
if (typeof document !== 'undefined') document.addEventListener('toggle', e => { const k = e.target.dataset?.k; if (k) open[e.target.open ? 'add' : 'delete'](k); }, true);
const det = (k, cls, sum, html) => `<details class="${cls}" data-k="${k}"${open.has(k) ? ' open' : ''}><summary>${sum}</summary>${html}</details>`;
const ul = a => `<ul>${a.map(s => `<li>${s}</li>`).join('')}</ul>`;
const pics = x => (x.img.length ? `<div class="pics">${x.img.map((f, n) => `<figure><img src="img/ex/${f}" alt="${x.name}${x.cap ? ', ' + x.cap[n].toLowerCase() : x.img.length > 1 ? (n ? ', вторая точка' : ', начало') : ''}" loading="lazy">${x.cap ? `<figcaption>${x.cap[n]}</figcaption>` : ''}</figure>`).join('')}</div>` : '');
const move = (k, id, x) => det(`${k}-${id}`, 'mo', `<img src="img/ex/${x.img[x.img.length > 1 && STRETCH[id] ? 1 : 0]}" alt="" loading="lazy"><span><b>${x.name}</b><em>${x.dose}</em><em>${x.mus}</em></span>`,
  `${pics(x)}${ul(x.how)}${x.sec ? `<button class="btn q tm" data-a="timer" data-s="${x.sec}"><i></i><span>Засечь ${x.sec} секунд</span></button>` : ''}`);
const names = a => a.map(k => MUS[k]).join(', ');
const cap1 = s => s[0].toUpperCase() + s.slice(1);
export function muscles(m, s) {
  const side = (k, x) => `<svg viewBox="${x} 90 724 1270" aria-hidden="true">${Object.entries(BODY[k]).map(([g, d]) => `<path d="${d}"${m.includes(g) ? ' class="m1"' : s.includes(g) ? ' class="m2"' : ''}/>`).join('')}</svg>`;
  return `<div class="bm" role="img" aria-label="Работают: ${names(m)}. Помогают: ${names(s)}">${side('front', 0)}${side('back', 724)}<p><span class="k1">Работают</span>${cap1(names(m))}<span class="k2">Помогают</span>${cap1(names(s))}</p></div>`;
}
const order = (ids, set) => Object.keys(set).filter(k => ids.includes(k));
// Подробности упражнения: вставляются в «Как делать»
export function extra(id, k = 'x') {
  const g = GUIDE[id]; if (!g) return '';
  return `<h4>Частые ошибки</h4>${ul(g.e)}<h4>Какие мышцы работают</h4>${muscles(g.m, g.s)}${g.note ? `<p class="note">${g.note}</p>` : ''}
<h4>Размять перед этим упражнением</h4>${g.b.map(i => move(`${k}-${id}-b`, i, WARM[i])).join('')}<h4>Растянуть после тренировки</h4>${g.a.map(i => move(`${k}-${id}-a`, i, STRETCH[i])).join('')}`;
}
const plan = t => {
  if (t.h === 'cardio') return t.walk ? WALK : RUN;
  if (t.h !== 'strength' || !t.ex) return null;
  const all = k => t.ex.flatMap(e => GUIDE[e[0]]?.[k] || []);
  return { b: order(['march', ...all('b')], WARM), a: order(all('a'), STRETCH) };
};
const sides = x => (/сторону/.test(x.dose) ? 2 : 1);
export function before(t) {
  const p = plan(t); if (!p) return '';
  const min = t.h === 'strength' ? `, около ${Math.round(p.b.length * .8)} минут` : '';
  const lead = t.h === 'strength' ? 'Разминка в движении, без долгих удержаний: она греет мышцы и суставы и не отнимает силу.' : t.walk ? 'Первые три минуты идите медленно, этого хватит.' : 'Сначала пять минут шага из плана, потом эти движения, потом бег.';
  return det('before-' + t.h, 'gd', `<span><b>Разминка перед${min}</b><em>${p.b.length === 1 ? WARM[p.b[0]].name : `${p.b.length} ${p.b.length < 5 ? 'движения' : 'движений'} с картинками`}</em></span>`, `<p class="note">${lead}</p>${p.b.map(i => move('before', i, WARM[i])).join('')}`);
}
export function after(t) {
  const p = plan(t); if (!p) return '';
  const min = Math.max(1, Math.round(p.a.reduce((n, i) => n + sides(STRETCH[i]) * 35, 0) / 60));
  return det('after-' + t.h, 'gd', `<span><b>Растяжка после, около ${min} ${min === 1 ? 'минуты' : 'минут'}</b><em>${p.a.length === 1 ? STRETCH[p.a[0]].name : 'по мышцам, которые сегодня работали'}</em></span>`, `${RULE}${p.a.map(i => move('after', i, STRETCH[i])).join('')}`);
}
const RULE = '<p class="note">Держите 30 секунд до лёгкого натяжения, не до боли. Не пружиньте и дышите ровно.</p>';
// Справочник целиком, для отдельной кнопки
export function library() {
  const g = [['Отжимания', ['wall', 'incline', 'pushup', 'pushupslow', 'pushupnarrow', 'pushupfeet', 'pushupshift', 'pushuppack']], ['Ноги', ['squat', 'squatslow', 'goblet', 'gobletslow', 'rdl', 'bridge', 'lunge', 'bulgarian', 'pistol', 'bulgarianpack']], ['Спина и плечи', ['row', 'scapula', 'birddog', 'rot']], ['Живот', ['plank', 'sideplank', 'planktap', 'planklong']]];
  return `<h3 class="big">Растяжка</h3>${RULE}${Object.entries(STRETCH).map(([i, x]) => move('lib', i, x)).join('')}<h3 class="big">Разминка</h3>${Object.entries(WARM).map(([i, x]) => move('lib', i, x)).join('')}${g.map(([n, a]) => `<h3 class="big">${n}</h3>${a.map(i => det('lib-' + i, 'mo', `${EX[i].img.length ? `<img src="img/ex/${EX[i].img.at(i === 'rdl' || !EX[i].cap ? -1 : 0)}" alt="" loading="lazy">` : '<i>без рисунка</i>'}<span><b>${EX[i].name}</b><em>${names(GUIDE[i].m)}</em></span>`, `${pics(EX[i])}${ul(EX[i].how)}${extra(i, 'lib')}`)).join('')}`).join('')}`;
}
// Атрибуты для раскрытия, которое переживает перерисовку панели
export const keep = k => `data-k="${k}"${open.has(k) ? ' open' : ''}`;
