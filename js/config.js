// Все числа игры и нагрузки в одном месте.
export const DAY_START_HOUR = 4;
export const SEASON_WEEKS = 12;
export const LIGHT_WEEKS = [4, 8, 12]; // номера недель внутри сезона
export const CAMP_WEEKS = [4, 8]; // привал без босса

export const XP = { day: 100, full: 20, comeback: 20, week: 50, bossHits: 5 };
export const levelCost = l => (l < 20 ? 40 + 30 * l : 640);
export const RANKS = [['Новичок', 1], ['Ученик', 5], ['Боец', 10], ['Мастер', 20], ['Легенда', 50]];
export const STAR_FROM = 75, STAR_EVERY = 25;
export const SHIELDS_PER_WEEK = 2;

// up: норма растёт, hold: стоит. Если в дни с записью сделано меньше fit, норма опускается до того, что получается.
export const GROW = { up: 0.8, hold: 0.5, fit: 0.6 };
export const FIT = ['water', 'cardio', 'learning'];
export const BREAK_SAME = 7, BREAK_BACK = 28; // дней перерыва

export const HABITS = {
  sleep: { name: 'Подъём', min: 'встать не позже чем на 30 минут от цели' },
  water: { name: 'Вода', min: 'стакан сразу после подъёма' },
  strength: { name: 'Силовая', min: 'один подход отжиманий' },
  warmup: { name: 'Разминка плеч и спины', min: 'одно упражнение из двух' },
  cardio: { name: 'Ходьба и бег', min: '10 минут пешком' },
  food: { name: 'Питание', min: '' },
  learning: { name: 'Чтение или учёба', min: '1 страница' },
  review: { name: 'Вечерний итог', min: 'просто отметить задачи' },
};
export const ORDER = ['sleep', 'water', 'strength', 'warmup', 'cardio', 'food', 'learning', 'review'];
export const CHOOSABLE = ['sleep', 'water', 'strength', 'cardio', 'food', 'learning', 'review'];
export const BODY = ['strength', 'cardio'];

export const CAPS = { water: 2, learning: 45, longRun: 60, otherRun: 45, plank: 60, sleepHours: 8 };
export const FLOORS = { water: 0.5, learning: 5, pushLadder: -3 };
export const MEALS = 3; // приёмов пищи с белком, когда питание считается по приёмам
export const LEARNING = [10, 10, 10, 15, 15, 20, 25, 25, 25]; // минуты по ступеням, дальше +5 за 3 ступени
export const LEARNING_FROM_WEEK = 3;

// После первого сезона: девять ступеней на каждый вариант упражнения, потом вариант сложнее.
export const STEPS = [[3, 8], [3, 10], [3, 12], [4, 10], [4, 11], [4, 12], [4, 13], [4, 14], [4, 15]];
export const LIGHT_SETS = [3, 8];
export const PUSH_VARIANTS = ['pushup', 'pushupslow', 'pushupnarrow', 'pushupfeet', 'pushupshift', 'pushuppack'];
export const SQUAT_VARIANTS = ['gobletslow', 'lunge', 'bulgarian', 'pistol', 'bulgarianpack'];
export const PLANK_VARIANTS = ['plank', 'sideplank', 'planktap', 'planklong'];
export const SHOULDER_SKIP = ['pushupshift', 'planktap'];

export const FOOD = [
  ['Обычная еда и белковый перекус', 'Калории не считаем', 'любой белок за день'],
  ['Три приёма пищи', 'Завтрак или обед, обычный приём и перекус', 'белок в одном приёме'],
  ['Три приёма по меню', 'Белок в каждом приёме, овощи и фрукты от 400 г', 'белок в двух приёмах'],
];

export const BOSSES = [
  ['Одеяло', 'Держало в тепле и шептало: ещё пять минут.'],
  ['Туман', 'Прятал тропу, пока не стало ясно, что шаг виден всегда.'],
  ['Сирена', 'Звала свернуть туда, где легче.'],
  ['Трясина', 'Тянула вниз тех, кто останавливался надолго.'],
  ['Буран', 'Проверял, выйдешь ли ты в плохую погоду.'],
  ['Зеркало', 'Показывало вчерашнего тебя и просило вернуться.'],
  ['Каменный страж', 'Стоял там, где заканчивается привычка и начинается сила.'],
  ['Двойник', 'Умел всё то же, но всегда завтра.'],
  ['Лавина', 'Обрушила планы, но тропа осталась на месте.'],
  ['Хозяин горы', 'Уступил вершину тому, кто дошёл шагом.'],
];
export const QUALITIES = {
  'Дисциплина': ['sleep', 'water', 'food'],
  'Фокус': ['review', 'learning'],
  'Уверенность': null, // доля засчитанных дней
  'Мудрость': ['learning'],
  'Сила': ['strength', 'cardio'],
};
export const BADGES = {
  first: ['Первый шаг', 'первая выполненная задача'],
  full: ['Полный день', 'закрыты все задачи дня'],
  d7: ['Неделя', '7 засчитанных дней'],
  d30: ['Месяц', '30 засчитанных дней'],
  d100: ['Сотня', '100 засчитанных дней'],
  d365: ['Год', '365 засчитанных дней'],
  season: ['Вершина', 'пройден сезон в 12 недель'],
  s14: ['Две недели подряд', 'серия 14 дней'],
  s100: ['Сто подряд', 'серия 100 дней'],
  back: ['Возвращение', 'день засчитан после пропуска'],
  boss: ['Первый босс', 'побеждён босс недели'],
  main: ['Хозяин горы', 'побеждён главный босс сезона'],
  q80: ['Качество 80', 'любое качество дошло до 80'],
  harder: ['Сложнее', 'открыт новый вариант упражнения'],
};
