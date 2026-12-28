// Хранение только в этом браузере. Резервная копия это один файл JSON.
const KEY = 'voshozhdenie.state', MENU = 'voshozhdenie.menu';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const load = () => read(KEY);
export const save = s => write(KEY, s);
export const loadMenu = () => read(MENU);
export const saveMenu = m => write(MENU, m);
export const wipe = () => { try { localStorage.removeItem(KEY); localStorage.removeItem(MENU); } catch { /* хранилище закрыто */ } };
export const persist = () => navigator.storage?.persist?.().catch(() => {});

export async function backup(state, menu, day) { // true = сохранено, false = человек отменил
  const file = new File([JSON.stringify({ app: 'voshozhdenie', v: 1, state, menu })], `voshozhdenie-${day}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); return true;
}
const clean = v => { // в файле не должно быть ничего похожего на разметку
  if (typeof v === 'string') { if (/[<>"&]/.test(v)) throw Error('лишние знаки'); } else if (v && typeof v === 'object') for (const k in v) { clean(k); clean(v[k]); }
};
const isMenu = m => Array.isArray(m) && m.length === 7 && m.every(d => d && d.meals && Object.values(d.meals).every(x => x && x.grams && Number.isFinite(x.kcal)));
export async function readFile(file) { // { state?, menu? } или ошибка
  if (file.size > 2e7) throw Error('файл слишком большой');
  const j = JSON.parse(await file.text()); clean(j);
  if (isMenu(j.menu) && !j.state) return { menu: j.menu };
  const s = j.state; if (j.app !== 'voshozhdenie' || !s || s.v !== 1 || !s.days || !Array.isArray(s.weeks) || !s.profile || !/^\d{4}-\d\d-\d\d$/.test(s.start) || !Array.isArray(s.habits)) throw Error('это не копия трекера');
  return { state: s, menu: isMenu(j.menu) ? j.menu : null };
}
