import * as L from './logic.js?v=1.32';
import { createStore, DEMO } from './store.js?v=1.32';
import * as DBX from './dropbox.js?v=1.32';
import { DEFAULT_CATEGORIES } from './seed.js';

export const VERSION = '1.32';
const store = createStore();
const S = { me: null, jobs: [], history: [], projects: [], events: [], goals: [], packs: [], packlists: [], doneJobs: [], tripinfo: [], passports: [], cal: null, edProj: null, edEv: null, settings: { categories: DEFAULT_CATEGORIES, defaultTime: '18:00' }, filter: 'all', search: null, loaded: false, sheet: null, pending: null, editing: null };
const $app = document.getElementById('app');

// ---------- icons ----------
const sv = (p, w = 2.2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  house: sv('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>'),
  car: sv('<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/>'),
  paw: sv('<circle cx="6" cy="10" r="2"/><circle cx="10" cy="5.5" r="2"/><circle cx="15" cy="5.5" r="2"/><circle cx="19" cy="10" r="2"/><path d="M7.5 18c0-3.5 2-6 5-6s5 2.5 5 6c0 1.8-2 2.6-5 2.6s-5-.8-5-2.6z"/>'),
  mask: sv('<path d="M4 12c0-4 3-7 8-7s8 3 8 7-3 7-8 7"/><circle cx="12" cy="12" r="2.5"/>'),
  battery: sv('<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M7 10l-1 4M11 10l-1 4"/>'),
  tag: sv('<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),
  tick: sv('<path d="M5 12l5 5L20 7"/>', 3),
  plus: sv('<path d="M12 5v14M5 12h14"/>', 2.4),
  back: sv('<path d="M15 18l-6-6 6-6"/>', 2.4),
  home: sv('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'),
  jobs: sv('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'),
  items: sv('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/>'),
  clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  search: sv('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
  edit: sv('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  starO: sv('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', 2),
  starF: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>`,
  sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 2),
  bell: sv('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>', 2),
  cal: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', 2),
  repeat: sv('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>', 2),
  user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', 2),
  camera: sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', 2),
  trash: sv('<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/>', 2),
  skip: sv('<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>', 2.4),
  ext: sv('<path d="M12 5v14M5 12h14"/>', 2.6),
  miss: sv('<circle cx="12" cy="12" r="8"/><path d="M9 9l6 6M15 9l-6 6"/>', 2.4),
  proj: sv('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 8v6M12 8v9M16 8v4"/>', 2),
  tool: sv('<path d="M14 7l3-3 3 3-3 3"/><path d="M17 7L5 19"/>'),
  film: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M17 9h4M3 15h4M17 15h4"/>'),
  plane: sv('<path d="M2 16l20-8-6 12-3-5z"/><path d="M13 15l-3 5"/>'),
  event: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 15h3"/>', 2),
  dollar: sv('<path d="M12 3v18M17 7H9.5a2.5 2.5 0 0 0 0 5h5a2.5 2.5 0 0 1 0 5H7"/>', 2),
  goal: sv('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', 2),
  trip: sv('<rect x="3.5" y="7" width="17" height="13" rx="2.5"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M3.5 12.5h17M10 12.5v2h4v-2"/>', 2),
  cloud: sv('<path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4.75 4.75 0 0 1-.5 9.5H7z"/><path d="M12 11v5M9.5 13.5 12 11l2.5 2.5"/>', 2),
  timer: sv('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>', 2),
  left: sv('<path d="M15 18l-6-6 6-6"/>', 2.4), right: sv('<path d="M9 6l6 6-6 6"/>', 2.4),
  gear: sv('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>', 2)
};
const COLORS = ['terra', 'slate', 'wattle', 'gum', 'ochre', 'ink'];
const COLOR_NAMES = { terra: 'Terracotta', slate: 'Slate', wattle: 'Wattle', gum: 'Gum leaf', ochre: 'Ochre', ink: 'Navy' };
const ICONS = ['house', 'car', 'paw', 'mask', 'battery', 'tag', 'tool', 'film', 'plane'];

export function shieldSvg(size = 40) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="24" fill="#FBF6EC"/><clipPath id="sh${size}"><path d="M50 12l34 12v28c0 20-16 32-34 38c-18-6-34-18-34-38V24z"/></clipPath><g clip-path="url(#sh${size})"><rect x="10" y="8" width="40" height="44" fill="#C8553D"/><rect x="50" y="8" width="40" height="44" fill="#6B8F47"/><rect x="10" y="52" width="40" height="44" fill="#E9C46A"/><rect x="50" y="52" width="40" height="44" fill="#3D5A6C"/></g><circle cx="50" cy="50" r="17" fill="#FBF6EC"/><path d="M42 51l6 6 11-12" fill="none" stroke="#2D2A26" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// ---------- helpers ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = () => L.today();
const nowIso = () => new Date().toISOString();
const clone = o => JSON.parse(JSON.stringify(o));
// v1.31: if the categories were never edited, also show any category the saved to-dos already use.
const defaultCats = () => { const ids = [...new Set(S.jobs.map(j => j.category))].filter(id => id && !DEFAULT_CATEGORIES.some(c => c.id === id));
  return ids.length ? [...DEFAULT_CATEGORIES, ...ids.map(id => ({ id, name: id.length <= 4 ? id.toUpperCase() : id[0].toUpperCase() + id.slice(1), color: 'gum', icon: 'mask' }))] : DEFAULT_CATEGORIES; };
const cats = () => (S.settings.categories?.length && S.settings.categories !== DEFAULT_CATEGORIES ? S.settings.categories : defaultCats());
// A new item starts in the category your other items use.
const itemCat = () => { const c = S.jobs.find(j => j.type === 'item' && cats().some(x => x.id === j.category))?.category; return c || (cats().some(x => x.id === 'parts') ? 'parts' : 'house'); };
const cat = id => cats().find(c => c.id === id) || { id, name: id || 'Other', color: 'ink', icon: 'tag' };
const person = k => (k === 'either' || !k) ? { key: 'either', name: 'Either' } : (store.people.find(p => p.key === k) || { key: k, name: k });
const isItem = j => j.type === 'item';
const intervalDays = j => ({ days: 1, weeks: 7, months: 30.44, years: 365.25 }[j.unit] || 1) * (Number(j.every) || 1);
const mine = j => !j.assignee || j.assignee === 'either' || j.assignee === S.me?.key;
const inMyDay = j => j.myDay && j.myDay[S.me?.key] === T();
const byDue = (a, b) => (a.nextDue || '9999').localeCompare(b.nextDue || '9999') || a.name.localeCompare(b.name);
const findJob = id => S.jobs.find(j => j.id === id) || S.doneJobs.find(j => j.id === id);

function badge(j, sm) {
  const c = cat(j.category);
  return `<span class="badge ${sm ? 'sm' : ''} c-${c.color}">${I[c.icon] || I.tag}</span>`;
}
function pill(j, t) {
  const n = L.daysUntil(j, t);
  const cls = n === null ? 'p-ok' : n < 0 ? 'p-late' : n <= 7 ? 'p-soon' : 'p-ok';
  return `<span class="pill ${cls}">${esc(L.relDue(j, t))}</span>`;
}
function subLine(j, t) {
  const bits = [];
  if (isItem(j)) bits.push(j.lastDone ? `Replace · ${L.daysBetween(j.lastDone, t)} days in` : 'Replace');
  else bits.push(L.repeatText(j));
  if (j.steps?.length) bits.push(`${j.steps.filter(s => s.done).length}/${j.steps.length} steps`);
  if (inMyDay(j)) bits.push('My Day');
  if (j.assignee && j.assignee !== 'either' && j.assignee !== S.me?.key) bits.push(person(j.assignee).name);
  return bits.join(' · ');
}
function jobCard(j, t) {
  return `<div class="card" data-act="open" data-id="${j.id}" role="button" tabindex="0">
    <button class="tick" data-act="quick" data-id="${j.id}" aria-label="${isItem(j) ? 'Mark replaced' : 'Mark done'}: ${esc(j.name)}">${I.tick}</button>
    ${badge(j)}
    <div class="ct"><div class="t">${esc(j.name)}${j.important ? ` <span class="star" aria-label="Important">★</span>` : ''}</div><div class="s">${esc(subLine(j, t))}</div></div>
    ${pill(j, t)}</div>`;
}
function ring(pct, size, color, track, label, sub) {
  const r = size * 0.4, c = 2 * Math.PI * r, d = Math.max(0, Math.min(1, pct)) * c;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(label)} ${esc(sub || '')}" style="flex:none">
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${size * 0.11}"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${size * 0.11}" stroke-linecap="round" stroke-dasharray="${d} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  <text x="50%" y="${sub ? '50%' : '55%'}" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="${size * 0.24}" fill="currentColor">${esc(label)}</text>
  ${sub ? `<text x="50%" y="${size * 0.68}" text-anchor="middle" font-family="DM Sans,sans-serif" font-weight="700" font-size="${size * 0.1}" fill="currentColor" opacity=".8">${esc(sub)}</text>` : ''}</svg>`;
}
const NAV = [['home', 'home', 'Home', ['home', 'settings']], ['jobs', 'jobs', 'To Do', ['jobs', 'items', 'history', 'job', 'edit', 'new']], ['projects', 'proj', 'Projects', ['projects', 'project', 'pedit', 'pnew']], ['trips', 'trip', 'Trips', ['trips', 'trip', 'goal', 'pack', 'plist', 'passports']], ['calendar', 'cal', 'Calendar', ['calendar', 'event']]];
const nav = () => { if (S.me?.kid) return ''; const v = route().parts[0] || 'home'; return `<nav class="nav" aria-label="Main">${NAV.map(([r, icon, label, owns]) => `<button class="${owns.includes(v) ? 'on' : ''}" data-act="go" data-to="#/${r}">${I[icon]}${label}</button>`).join('')}</nav>`; };
const jobsSeg = cur => `<div class="seg" style="margin:0 0 10px" role="tablist">${[['jobs', 'To Do', S.jobs.length], ['items', 'Items', S.jobs.filter(isItem).length], ['history', 'History', '']].map(([k, l, n]) => `<button class="${cur === k ? 'on' : ''}" role="tab" aria-selected="${cur === k}" data-act="go" data-to="#/${k}">${l}${n !== '' ? ' ' + n : ''}</button>`).join('')}</div>`;
const avatars = () => `<button class="avs" data-act="go" data-to="#/settings" aria-label="Settings" style="border:0;background:none;padding:0">${store.people.map(p => `<span class="av ${p.key}">${esc(p.name[0])}</span>`).join('')}</button>`;
function greeting() {
  const h = L.nowIn().hour;
  return h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
}

// ---------- views ----------
function viewHome() {
  const t = T(), jobs = S.jobs, s = L.summary(jobs, t), nd = L.nudge(s);
  const overdue = jobs.filter(j => L.isOverdue(j, t)).sort((a, b) => intervalDays(a) - intervalDays(b) || a.nextDue.localeCompare(b.nextDue));
  const coming = jobs.filter(j => !L.isOverdue(j, t)).sort(byDue).slice(0, 8);
  const itemCats = [...new Set(jobs.filter(isItem).map(j => j.category))];
  const dateTxt = new Intl.DateTimeFormat('en-AU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: L.TZ }).format(new Date());
  return `<div class="wrap">
  <div class="brand">${shieldSvg(34)}<span class="hd">TaskForce</span></div>
  <div class="top" style="padding-top:6px"><div><div class="sub">${esc(dateTxt)}</div><h1>${greeting()}, ${esc(S.me.name)}</h1></div>${avatars()}</div>${pushBanner()}
  ${DEMO ? `<div class="banner">Demo mode: data stays on this phone until Firebase is set up.</div>` : ''}
  <div class="hero" style="margin-top:10px">
    <svg class="deco" width="160" height="160" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="70" fill="none" stroke="#C8553D" stroke-width="22"/></svg>
    <span style="color:#fff">${ring(s.score / 100, 96, '#C8553D', '#343B63', s.score + '%')}</span>
    <div><div class="t1">Home score</div><div class="t2">${s.onTrack} of ${s.total} to-dos on track</div>
    ${nd ? `<span class="chipn">Knock off ${nd.n} to hit ${nd.score}%</span>` : `<span class="chipn">All on track. Nice!</span>`}</div>
  </div>
  <div class="stats">
    <button class="stat s-late" data-act="filter" data-f="overdue"><b>${s.overdue}</b><span>Overdue</span></button>
    <button class="stat s-week" data-act="filter" data-f="week"><b>${s.week}</b><span>7 days</span></button>
    <button class="stat s-month" data-act="filter" data-f="month"><b>${s.month}</b><span>30 days</span></button>
    <button class="stat s-later" data-act="filter" data-f="later"><b>${s.later}</b><span>Later</span></button>
  </div>
  ${custodyHome(t)}
  ${overdue.length ? `<div class="lab">Quick wins <button data-act="filter" data-f="overdue">All overdue</button></div>
  <div class="list">${overdue.slice(0, 3).map(j => jobCard(j, t)).join('')}</div>` : ''}
  ${homeTrip(t)}
  ${homeWeek(t)}
  ${homeProjects(t)}
  ${itemCats.map(c => {
    const its = jobs.filter(j => isItem(j) && j.category === c);
    const o = its.filter(j => L.isOverdue(j, t)).length, sn = its.filter(j => !L.isOverdue(j, t) && L.daysUntil(j, t) <= 7).length, f = its.length - o - sn;
    return `<div class="lab">${esc(cat(c).name)} parts</div><button class="health" data-act="go" data-to="#/items" style="border:0;width:100%;text-align:left">
      <div style="display:flex;justify-content:space-between;font-size:14px;width:100%"><b>${its.length} items</b><span class="hint">Tap to see</span></div>
      <div class="hbar" style="width:100%" role="img" aria-label="${o} overdue, ${sn} due soon, ${f} fine">${o ? `<span style="flex:${o};background:#C8553D"></span>` : ''}${sn ? `<span style="flex:${sn};background:#E9C46A"></span>` : ''}${f ? `<span style="flex:${f};background:#6B8F47"></span>` : ''}</div>
      <div class="legend"><span>${o} overdue</span><span>${sn} due soon</span><span>${f} fine</span></div></button>`;
  }).join('')}
  </div>${nav()}<button class="fab" data-act="go" data-to="#/new" aria-label="Add to-do">${I.plus}</button>`;
}

function filtered() {
  const t = T(); let list = S.jobs;
  const f = S.filter;
  if (f === 'myday') list = list.filter(inMyDay);
  else if (f === 'important') list = list.filter(j => j.important);
  else if (f === 'mine') list = list.filter(j => j.assignee === S.me.key);
  else if (['overdue', 'week', 'month', 'later'].includes(f)) list = list.filter(j => L.bucket(j, t) === f);
  else if (f.startsWith('cat:')) list = list.filter(j => j.category === f.slice(4));
  if (S.search) { const q = S.search.toLowerCase(); list = list.filter(j => j.name.toLowerCase().includes(q) || (j.notes || '').toLowerCase().includes(q)); }
  return list;
}
function viewJobs() {
  const t = T(), list = filtered().sort(byDue);
  const groups = [['overdue', 'Overdue'], ['week', 'Next 7 days'], ['month', 'Next 30 days'], ['later', 'Later']];
  const chip = (f, label, n) => `<button class="chip ${S.filter === f ? 'on' : ''}" data-act="filter" data-f="${f}">${esc(label)}${n !== undefined ? ' ' + n : ''}</button>`;
  const doneToday = S.history.filter(h => h.date === t && (h.kind === 'done' || h.kind === 'replaced'));
  const bucketChip = ['overdue', 'week', 'month', 'later'].includes(S.filter) ? chip(S.filter, { overdue: 'Overdue', week: 'Next 7 days', month: 'Next 30 days', later: 'Later' }[S.filter]) : '';
  return `<div class="wrap">
  <div class="top"><h1>To Do</h1><button class="iconbtn" data-act="search" aria-label="Search">${I.search}</button></div>
  ${jobsSeg('jobs')}
  ${S.search !== null ? `<div style="margin-bottom:8px"><input class="field" id="q" placeholder="Search to-dos" value="${esc(S.search)}" aria-label="Search to-dos" autofocus></div>` : ''}
  <div class="chips">${bucketChip}${chip('all', 'All', S.jobs.length)}${chip('myday', 'My Day', S.jobs.filter(inMyDay).length)}${chip('important', '★ Important', S.jobs.filter(j => j.important).length)}${chip('mine', 'Mine', S.jobs.filter(j => j.assignee === S.me.key).length)}
  ${cats().map(c => chip('cat:' + c.id, c.name, S.jobs.filter(j => j.category === c.id).length)).join('')}</div>
  ${list.length ? groups.map(([b, label]) => {
    const g = list.filter(j => L.bucket(j, t) === b);
    return g.length ? `<div class="lab">${label} · ${g.length}</div><div class="list">${g.map(j => jobCard(j, t)).join('')}</div>` : '';
  }).join('') : `<div class="empty">${S.filter === 'myday' ? 'Nothing in My Day yet. Open a to-do and tap “Add to My Day”.' : 'Nothing here.'}</div>`}
  ${doneToday.length && S.filter === 'all' && !S.search ? `<div class="lab">Done today · ${doneToday.length}</div><div class="list">${doneToday.map(h => `<div class="card done" data-act="open" data-id="${h.jobId}" role="button" tabindex="0"><span class="tick on">${I.tick}</span><div class="ct"><div class="t" style="text-decoration:line-through;color:var(--gum-d)">${esc(h.jobName)}</div><div class="s" style="color:var(--gum-d)">${esc(person(h.by).name)}${h.nextDue ? ' · next ' + esc(L.niceDate(h.nextDue, t)) : ''}</div></div></div>`).join('')}</div>` : ''}
  ${S.doneJobs.length && S.filter === 'all' && !S.search ? `<div class="lab">Completed one-offs · ${S.doneJobs.length} <button data-act="togdone">${S.showDone ? 'Hide' : 'Show'}</button></div>
  ${S.showDone ? `<div class="list">${[...S.doneJobs].sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt))).map(j => `<div class="card done" data-act="open" data-id="${j.id}" role="button" tabindex="0"><span class="tick on" aria-hidden="true">${I.tick}</span><div class="ct"><div class="t">${esc(j.name)}</div><div class="s">Done ${esc(L.niceDate(j.completedAt || j.lastDone, t))}</div></div></div>`).join('')}</div>` : ''}` : ''}
  </div>${nav()}<button class="fab" data-act="go" data-to="#/new" aria-label="Add to-do">${I.plus}</button>`;
}

function viewItems() {
  const t = T(), items = S.jobs.filter(isItem).sort(byDue);
  const cs = [...new Set(items.map(j => j.category))];
  return `<div class="wrap">
  <div class="top"><div><div class="sub">Things that wear out</div><h1>To Do</h1></div></div>
  ${jobsSeg('items')}
  ${cs.map(c => `<div class="lab">${esc(cat(c).name)} · ${items.filter(j => j.category === c).length}</div><div class="list">${items.filter(j => j.category === c).map(j => {
    const used = j.lastDone ? L.daysBetween(j.lastDone, t) : 0, life = j.lastDone && j.nextDue ? Math.max(1, L.daysBetween(j.lastDone, j.nextDue)) : intervalDays(j);
    const pct = Math.min(1, used / life), n = L.daysUntil(j, t);
    const col = n < 0 ? '#C8553D' : n <= 7 ? '#E9C46A' : '#6B8F47';
    return `<button class="card" data-act="open" data-id="${j.id}" style="flex-direction:column;align-items:stretch;gap:8px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="t" style="font-weight:700">${esc(j.name)}</span>${pill(j, t)}</div>
      <div class="hbar"><span style="width:${Math.round(pct * 100)}%;background:${col}"></span></div>
      <div class="s" style="font-size:12px;color:var(--muted)">${j.lastDone ? 'Fitted ' + esc(L.shortDate(j.lastDone, t)) + ' · ' : ''}life ${esc(L.intervalText(j.every, j.unit))}</div></button>`;
  }).join('')}</div>`).join('') || `<div class="empty">No items yet. Add one with + and choose “Item to replace”.</div>`}
  <div class="lab"></div><button class="card" data-act="go" data-to="#/new?type=item" style="justify-content:center;color:var(--terra-d);font-weight:700;border:1.5px dashed #CFC6B4;box-shadow:none;background:transparent">+ Add an item</button>
  </div>${nav()}`;
}

const KIND = {
  done: { icon: 'tick', cls: 'c-gum', verb: 'ticked off' },
  replaced: { icon: 'tick', cls: 'c-gum', verb: 'replaced' },
  skipped: { icon: 'skip', cls: 'c-ink', verb: 'skipped' },
  extended: { icon: 'ext', cls: 'c-wattle', verb: 'extended' },
  created: { icon: 'plus', cls: 'c-slate', verb: 'added' }
};
function histRow(h, withJob) {
  const k = KIND[h.kind] || KIND.done, t = T();
  const who = person(h.by).name;
  let title = withJob ? `${who} ${k.verb} ${h.jobName}` : ({ done: 'Done', replaced: 'Replaced', skipped: 'Skipped', extended: `Extended +${h.amount || ''}`, created: 'Added' }[h.kind] || h.kind);
  const bits = [L.niceDate(h.date, t)];
  if (!withJob) bits.push(who);
  if (h.steps) bits.push(h.steps + ' steps');
  if (h.lasted) bits.push('old one lasted ' + L.spanText(h.lasted));
  if (h.late > 0) bits.push(h.late + ' d late');
  if (withJob && h.kind === 'extended' && h.amount) title += ` (+${h.amount})`;
  return `<div class="ev"><span class="dot ${k.cls}">${I[k.icon]}</span><div><div class="et">${esc(title)}</div><div class="es">${esc(bits.join(' · '))}${h.note ? ' · “' + esc(h.note) + '”' : ''}</div></div></div>`;
}
function viewHistory() {
  const groups = {};
  for (const h of S.history) (groups[h.date] = groups[h.date] || []).push(h);
  const t = T();
  return `<div class="wrap"><div class="top"><div><div class="sub">Who did what</div><h1>To Do</h1></div></div>
  ${jobsSeg('history')}
  ${Object.keys(groups).sort().reverse().slice(0, 60).map(d => `<div class="lab">${d === t ? 'Today' : esc(L.niceDate(d, t))}</div><div class="box">${groups[d].map(h => histRow(h, true)).join('')}</div>`).join('') || '<div class="empty">Nothing yet. Ticks, skips and extensions show up here.</div>'}
  </div>${nav()}`;
}

function viewDetail(id) {
  const j = findJob(id), t = T();
  if (!j) return `<div class="wrap"><div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button></div><div class="empty">That to-do has been deleted.</div></div>${nav()}`;
  const c = cat(j.category), n = L.daysUntil(j, t), late = L.isOverdue(j, t), missed = L.missedDates(j, t);
  const hist = S.history.filter(h => h.jobId === j.id);
  const next = L.nextDueAfter(j, t);
  const lasted = hist.filter(h => h.lasted).map(h => h.lasted);
  const avg = lasted.length ? Math.round(lasted.reduce((a, b) => a + b, 0) / lasted.length) : null;
  let head;
  if (isItem(j)) {
    const used = j.lastDone ? L.daysBetween(j.lastDone, t) : 0, life = j.lastDone && j.nextDue ? Math.max(1, L.daysBetween(j.lastDone, j.nextDue)) : intervalDays(j);
    const pct = n === null ? 0 : n <= 0 ? 1 : used / life;
    const label = n === null ? '–' : n < 0 ? `${-n}` : n === 0 ? 'Due' : `${n}`;
    const sub = n === null ? '' : n < 0 ? 'DAYS OVER' : n === 0 ? 'TODAY' : 'DAYS LEFT';
    head = `<div style="display:flex;align-items:center;gap:16px"><span style="color:var(--ink);background:#fff;border-radius:50%">${ring(pct, 104, n !== null && n <= 0 ? '#B5462F' : '#4A6B2E', '#fff', label, sub)}</span>
      <div><div class="sub" style="font-weight:700">${esc(c.name)}</div><h1 class="hd" style="margin:0;font-size:30px;line-height:1.05">${esc(j.name)}</h1>
      <div style="font-size:13px;margin-top:6px">${j.lastDone ? `Fitted <b>${esc(L.niceDate(j.lastDone, t))}</b><br>` : ''}Next swap <b>${esc(L.niceDate(j.nextDue, t))}</b></div></div></div>
      <div class="btns"><button class="btn" data-act="complete" data-id="${j.id}" data-kind="replaced">Replaced</button><button class="btn alt" style="box-shadow:none" data-act="extend" data-id="${j.id}">Still good…</button></div>`;
  } else {
    head = `<div class="dtitle"><button class="tick" style="width:34px;height:34px;margin-top:2px" data-act="complete" data-id="${j.id}" data-kind="done" aria-label="Mark done">${I.tick}</button><div><h1>${esc(j.name)}</h1><div class="sub" style="margin-top:4px">${esc(c.name)} · ${esc(L.repeatText(j))}</div></div></div>
      ${j.completed ? `<div class="banner" style="background:var(--gum-l);color:var(--gum-d);display:flex;align-items:center;gap:10px"><span style="flex:1">✓ Completed ${esc(L.niceDate(j.completedAt || j.lastDone || t, t))}</span><button class="chip" data-act="restore" data-id="${j.id}">Restore</button></div>`
      : j.once ? (late ? `<div class="late"><div><div class="t">${-n} days late</div><div class="s">A one-off. Once it's done it moves to Completed.</div></div>
      <div class="btns"><button class="btn" data-act="complete" data-id="${j.id}" data-kind="done">Done today<small>one-off, won't repeat</small></button><button class="btn alt" style="box-shadow:none" data-act="doneon" data-id="${j.id}">Done another day</button></div></div>`
        : `<div class="btns"><button class="btn" data-act="complete" data-id="${j.id}" data-kind="done">Mark done<small>one-off, won't repeat</small></button><button class="btn alt" style="box-shadow:none" data-act="doneon" data-id="${j.id}">Done another day</button></div>`)
      : late ? `<div class="late"><div><div class="t">${-n} days late${missed.length > 1 ? ` · missed ${missed.slice(-3).map(d => L.shortDate(d, t)).join(', ')}` : ''}</div><div class="s">One to-do, not a pile of copies. Pick what happens next:</div></div>
      <div class="btns"><button class="btn" data-act="complete" data-id="${j.id}" data-kind="done">Done today<small>next ${esc(L.niceDate(next, t))}</small></button><button class="btn alt" style="box-shadow:inset 0 0 0 2px var(--late-d);color:#7A2406" data-act="complete" data-id="${j.id}" data-kind="skipped">Skip it<small>logged as skipped</small></button></div></div>`
      : `<div class="btns"><button class="btn" data-act="complete" data-id="${j.id}" data-kind="done">Mark done<small>next ${esc(L.niceDate(next, t))}</small></button><button class="btn alt" style="box-shadow:none" data-act="doneon" data-id="${j.id}">Done another day</button></div>`}`;
  }
  const remindTxt = { due: 'On the due day', '1d': '1 day before', '3d': '3 days before', '1w': '1 week before', none: 'No reminder' }[j.remindWhen || 'due'];
  const againTxt = { never: 'once', daily: 'then daily until done', '2d': 'then every 2 days until done', '3d': 'then every 3 days until done', weekly: 'then weekly until done' }[j.remindAgain || '2d'];
  return `<div class="wrap">
  <div class="dhead c-${c.color}" style="color:var(--ink)">
    <div class="dtop"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button>
    <div style="display:flex;gap:8px"><button class="iconbtn" data-act="star" data-id="${j.id}" aria-label="${j.important ? 'Remove from important' : 'Mark important'}" style="color:${j.important ? '#B9832A' : 'var(--ink)'}">${j.important ? I.starF : I.starO}</button>
    <button class="iconbtn" data-act="go" data-to="#/edit/${j.id}" aria-label="Edit">${I.edit}</button></div></div>
    ${head}
  </div>
  ${isItem(j) ? `<div class="minis" style="margin-top:14px"><div class="mini"><b>${esc(L.intervalText(j.every, j.unit).replace(' months', ' m').replace(' month', ' m'))}</b><span>Normal life</span></div><div class="mini"><b style="color:var(--gum-d)">${avg ? esc(L.spanText(avg)) : '–'}</b><span>Your average</span></div><div class="mini"><b>${hist.filter(h => h.kind === 'replaced').length + (j.lastDone ? 1 : 0)}</b><span>Logged</span></div></div>` : ''}
  ${isItem(j) && !late ? `<div style="margin-top:8px"><button class="btn ghost" style="min-height:40px;font-size:13px" data-act="doneon" data-id="${j.id}">Replaced on another day…</button></div>` : ''}
  ${!isItem(j) || (j.steps && j.steps.length) ? `<div class="lab">Steps${j.steps?.length ? ` · ${j.steps.filter(s => s.done).length}/${j.steps.length}` : ''}</div>
  <div class="box">${(j.steps || []).map((s, i) => `<div class="step ${s.done ? 'on' : ''}"><button class="cb ${s.done ? 'on' : ''}" data-act="step" data-id="${j.id}" data-i="${i}" aria-label="Tick step">${I.tick}</button><button class="tasktxt" data-act="stepedit" data-id="${j.id}" data-i="${i}"><span>${esc(s.text)}</span></button><button class="pen" data-act="stepedit" data-id="${j.id}" data-i="${i}" aria-label="Edit step">${I.edit}</button></div>`).join('')}
  <form class="addstep" data-form="step" data-id="${j.id}"><input name="text" placeholder="Add step" aria-label="Add step" maxlength="500"><button class="iconbtn" aria-label="Add step" style="box-shadow:none;background:var(--soft)">${I.plus}</button></form></div>` : ''}
  <div class="lab"></div>
  <div class="box">
    <button class="row" data-act="myday" data-id="${j.id}">${I.sun.replace('<svg', '<svg class="ri"')}<span class="rt" style="${inMyDay(j) ? 'color:var(--gum-d);font-weight:700' : ''}">${inMyDay(j) ? 'Added to My Day' : 'Add to My Day'}</span>${inMyDay(j) ? '<span class="end">×</span>' : ''}</button>
  </div>
  <div class="lab"></div>
  <div class="box">
    <button class="row" data-act="go" data-to="#/edit/${j.id}">${I.bell.replace('<svg', '<svg class="ri"')}<div><div class="rt">${esc(remindTxt)}${j.remindWhen !== 'none' ? ', ' + esc(j.remindTime || '18:00') : ''}</div>${j.remindWhen !== 'none' ? `<div class="rs">${esc(againTxt)}</div>` : ''}</div></button>
    <label class="row">${I.cal.replace('<svg', '<svg class="ri" style="color:' + (late ? 'var(--late-d)' : 'var(--muted)') + '"')}<div style="flex:1"><div class="rt" style="${late ? 'color:var(--late-d)' : ''}">Due ${esc(L.niceDate(j.nextDue, t))}</div><div class="rs">Tap to change</div></div><input type="date" value="${esc(j.nextDue || '')}" data-change="due" data-id="${j.id}" aria-label="Change due date" style="opacity:0;width:1px;height:1px;position:absolute"></label>
    <button class="row" data-act="go" data-to="#/edit/${j.id}">${I.repeat.replace('<svg', '<svg class="ri"')}<div><div class="rt">${esc(L.repeatText(j))}</div><div class="rs">${j.countFrom === 'fixed' ? 'Fixed schedule' : 'Counted from when it’s done'}</div></div></button>
    <button class="row" data-act="go" data-to="#/edit/${j.id}">${I.user.replace('<svg', '<svg class="ri"')}<span class="rt">${j.assignee && j.assignee !== 'either' ? 'Assigned to ' + esc(person(j.assignee).name) : 'Shaun or Lyndsey'}</span></button>
  </div>
  <div class="lab"></div>
  <div class="box">
    ${j.photo ? `<div style="padding:10px"><img class="photo" src="${j.photo}" alt="Photo for ${esc(j.name)}"></div><button class="row" data-act="delphoto" data-id="${j.id}">${I.trash.replace('<svg', '<svg class="ri"')}<span class="rt">Remove photo</span></button>`
      : `<label class="row">${I.camera.replace('<svg', '<svg class="ri"')}<span class="rt" style="color:var(--muted)">Add photo</span><input type="file" accept="image/*" data-change="photo" data-id="${j.id}" style="display:none"></label>`}
    <textarea class="notes" placeholder="Add note" data-change="notes" data-id="${j.id}" aria-label="Notes">${esc(j.notes || '')}</textarea>
  </div>
  <div class="lab">History</div>
  <div class="box">${hist.map(h => histRow(h, false)).join('') || '<div class="empty" style="padding:16px">Each tick will log who, when and how many steps were done.</div>'}
  ${isItem(j) && j.lastDone && !hist.some(h => h.kind === 'replaced' && h.date === j.lastDone) ? `<div class="ev"><span class="dot c-gum">${I.tick}</span><div><div class="et">Replaced</div><div class="es">${esc(L.niceDate(j.lastDone, t))} · first entry</div></div></div>` : ''}</div>
  <div class="meta"><span>Added by ${esc(person(j.createdBy).name)}${j.createdAt ? ' on ' + esc(L.niceDate(j.createdAt.slice(0, 10), t)) : ''}</span><button class="iconbtn" style="box-shadow:none;background:none" data-act="delete" data-id="${j.id}" aria-label="Delete to-do">${I.trash}</button></div>
  </div>${nav()}`;
}

function viewEdit(id, params) {
  const t = T();
  if (!S.editing || S.editing._for !== (id || 'new')) {
    const src = id ? findJob(id) : null;
    S.editing = src ? clone(src) : { name: '', type: params.get('type') === 'item' ? 'item' : 'job', category: params.get('type') === 'item' ? itemCat() : 'house', every: 1, unit: params.get('type') === 'item' ? 'months' : 'weeks', countFrom: params.get('type') === 'item' ? 'done' : 'fixed', onDay: null, nextDue: t, lastDone: params.get('type') === 'item' ? t : null, remindWhen: 'due', remindAgain: '2d', remindTime: S.settings.defaultTime || '18:00', assignee: 'either', important: false, steps: [], notes: '' };
    S.editing._for = id || 'new';
  }
  const e = S.editing;
  if (!e.mode) e.mode = e.once ? 'once' : 'repeat';
  const once = e.type !== 'item' && e.mode === 'once';
  const opt = (v, label, cur) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(label)}</option>`;
  const segB = (field, v, label) => `<button type="button" class="${e[field] === v ? 'on' : ''}" data-act="seg" data-field="${field}" data-v="${v}">${esc(label)}</button>`;
  return `<div class="wrap"><form data-form="edit" data-id="${id || ''}" class="form" novalidate>
  <div class="fbar"><button type="button" data-act="back">Cancel</button><span class="hd" style="font-size:17px">${id ? 'Edit' : 'New'} ${e.type === 'item' ? 'item' : 'to-do'}</span><button class="save" type="submit">Save</button></div>
  <div class="grp"><label for="f-name">Name</label><input id="f-name" class="field" name="name" value="${esc(e.name)}" required maxlength="80" placeholder="${e.type === 'item' ? 'e.g. Water filter' : 'e.g. Clean bathroom'}"><div class="err" id="name-err" hidden>Give it a name first</div></div>
  <div class="grp"><span class="l">Type</span><div class="seg">${segB('type', 'job', 'To-do')}${segB('type', 'item', 'Item to replace')}</div></div>
  <div class="grp"><label for="f-cat">Category</label><select id="f-cat" class="field" name="category">${cats().map(c => opt(c.id, c.name, e.category)).join('')}</select></div>
  ${e.type !== 'item' ? `<div class="grp"><span class="l">How often</span><div class="seg">${segB('mode', 'repeat', 'Repeats')}${segB('mode', 'once', 'One-off')}</div></div>` : ''}
  ${once ? `<div class="grp"><label for="f-due">Due date</label><input id="f-due" class="field" type="date" name="nextDue" value="${esc(e.nextDue || '')}"><span class="hint">Done once, then it moves to Completed. It won't come back.</span></div>` : `
  <div class="grp"><span class="l">${e.type === 'item' ? 'Suggested life' : 'Repeat every'}</span><div class="inline"><input class="field" style="width:80px;text-align:center;font-weight:700" type="number" min="${e.type === 'item' ? 1 : 0}" max="99" name="every" value="${esc(e.every)}" aria-label="Number" data-recalc><select class="field" name="unit" aria-label="Unit" data-recalc>${['days', 'weeks', 'months', 'years'].map(u => opt(u, u, e.unit)).join('')}</select></div></div>
  <div class="grp box" style="padding:8px 12px;gap:0"><span class="l" style="padding-top:4px">Next due is counted from</span>
    <label class="radio"><input type="radio" name="countFrom" value="done" data-recalc ${e.countFrom !== 'fixed' ? 'checked' : ''}><span>When it’s done<br><span class="hint">Done late? The next date moves with you.</span></span></label>
    <label class="radio"><input type="radio" name="countFrom" value="fixed" data-recalc ${e.countFrom === 'fixed' ? 'checked' : ''}><span>Fixed schedule<br><span class="hint">Stays on its set dates, however late it’s done.</span></span></label></div>
  <div class="grp"><label for="f-day">On day</label><select id="f-day" class="field" name="onDay" data-recalc>${opt('', 'Any day', e.onDay ?? '')}${L.DAY_NAMES.map((d, i) => opt(i, d, e.onDay ?? '')).join('')}</select></div>
  <div class="inline"><div class="grp" style="flex:1"><label for="f-due">Next due</label><input id="f-due" class="field" type="date" name="nextDue" value="${esc(e.nextDue || '')}"></div>
  <div class="grp" style="flex:1"><label for="f-last">${e.type === 'item' ? 'Last replaced' : 'Last done'}</label><input id="f-last" class="field" type="date" name="lastDone" value="${esc(e.lastDone || '')}" data-recalc></div></div>
  <div class="hint" id="due-hint" aria-live="polite" style="margin-top:-6px"></div>`}
  <div class="grp"><label for="f-rw">Remind me</label><select id="f-rw" class="field" name="remindWhen">${opt('due', 'On the due day', e.remindWhen)}${opt('1d', '1 day before', e.remindWhen)}${opt('3d', '3 days before', e.remindWhen)}${opt('1w', '1 week before', e.remindWhen)}${opt('none', 'No reminder', e.remindWhen)}</select></div>
  <div class="grp"><label for="f-ra">If not done, remind again</label><div class="pair"><select id="f-ra" class="field" name="remindAgain">${opt('never', 'Never', e.remindAgain)}${opt('daily', 'Daily', e.remindAgain)}${opt('2d', 'Every 2 days', e.remindAgain)}${opt('3d', 'Every 3 days', e.remindAgain)}${opt('weekly', 'Weekly', e.remindAgain)}</select><div class="pairat"><span>at</span><input id="f-rt" class="field" type="time" step="3600" name="remindTime" value="${esc(e.remindTime || '18:00')}" aria-label="Reminder time"></div></div></div>
  <div class="grp"><span class="l">Whose to-do</span><div class="seg">${store.people.map(p => segB('assignee', p.key, p.name)).join('')}${segB('assignee', 'either', 'Either')}</div><span class="hint">Reminders go to that person. “Either” reminds you both.</span></div>
  <label class="check"><input type="checkbox" name="important" ${e.important ? 'checked' : ''}> Important (star)</label>
  <div class="grp"><label for="f-notes">Notes</label><textarea id="f-notes" class="field" name="notes">${esc(e.notes || '')}</textarea></div>
  <button class="btn terra" type="submit">Save</button>
  </form></div>`;
}

// ---------- Dropbox backup (v1.08) ----------
const DROPBOX_KEY = 'enijr7cppabdid5'; // TaskForce Dropbox app (not secret)
const backupText = () => JSON.stringify({ app: 'TaskForce', version: VERSION, exported: nowIso(), jobs: [...S.jobs, ...S.doneJobs], history: S.history, projects: S.projects, events: S.events, goals: S.goals, packs: S.packs, packlists: S.packlists, tripinfo: S.tripinfo, passports: S.passports, settings: S.settings }, null, 1);
const dataHash = () => { const x = { ...S.settings }; delete x.dropboxLast; const str = JSON.stringify([S.jobs, S.doneJobs, S.history, S.projects, S.events, S.goals, S.packs, S.packlists, S.tripinfo, S.passports, x]); let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return String(h) + ':' + str.length; };
let dbxTimer = null, dbxBusy = false;
async function runBackup(manual) {
  if (dbxBusy || !DBX.status().connected || !S.loaded) return;
  const h = dataHash();
  if (!manual && h === localStorage.getItem('tf-dbx-hash')) return;
  dbxBusy = true;
  try {
    const at = await DBX.backup(backupText(), T());
    localStorage.setItem('tf-dbx-hash', h);
    await store.saveSettings({ dropboxLast: { at, by: S.me.key } });
    if (manual) toast('Backed up to Dropbox', 'Apps › TaskForce');
  } catch (e) { console.warn('Dropbox backup', e); if (manual) toast('Dropbox backup failed', e.message); }
  dbxBusy = false;
  if (location.hash.startsWith('#/settings')) rerender();
}
// Back up automatically a minute after changes stop, if this phone is connected.
function scheduleBackup() { if (!DBX.status().connected) return; clearTimeout(dbxTimer); dbxTimer = setTimeout(() => runBackup(false), 60000); }
function dropboxRows() {
  const st = DBX.status(), t = T(), shared = S.settings.dropboxLast;
  const when = iso => { if (!iso) return 'never'; const d = new Date(iso); const day = L.nowIn(L.TZ).date; return `${L.niceDate(new Intl.DateTimeFormat('en-CA', { timeZone: L.TZ }).format(d), day)}, ${d.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: L.TZ })}`; };
  if (!st.connected && DBX.pending()) return `<div class="row" style="flex-wrap:wrap;gap:10px">${I.cloud.replace('<svg', '<svg class="ri"')}<div style="flex:1;min-width:200px"><div class="rt">Connect Dropbox: step 2</div><div class="rs">In the Dropbox window, tap <b>Allow</b>. Dropbox then shows a code. Copy it, come back here and paste it below.</div></div></div>
    <form class="addstep" data-form="dbxcode"><input name="code" placeholder="Paste the Dropbox code" aria-label="Dropbox code" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn terra" style="flex:none;min-height:42px;font-size:13px;padding:0 14px">Finish</button></form>
    <div class="row" style="gap:8px"><button class="btn alt" style="min-height:40px;font-size:13px;box-shadow:none" data-act="dbxagain">Open Dropbox again</button><button class="btn ghost" style="flex:none;min-height:40px;font-size:13px" data-act="dbxcancel">Cancel</button></div>`;
  if (!st.connected) return `<div class="row" style="flex-wrap:wrap;gap:10px">${I.cloud ? I.cloud.replace('<svg', '<svg class="ri"') : ''}<div style="flex:1;min-width:200px"><div class="rt">Dropbox backup</div><div class="rs">${shared ? `Last Dropbox backup ${esc(when(shared.at))} by ${esc(person(shared.by).name)}. ` : ''}${st.error ? esc(st.error) + ' ' : ''}Connect once on this phone and TaskForce backs itself up automatically.</div></div></div>
    <form class="addstep" data-form="dbx"><input name="key" placeholder="Dropbox App key" value="${esc(S.settings.dropboxKey || DROPBOX_KEY)}" aria-label="Dropbox App key" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn terra" style="flex:none;min-height:42px;font-size:13px;padding:0 14px">Connect</button></form>`;
  return `<div class="row">${I.cloud ? I.cloud.replace('<svg', '<svg class="ri"') : ''}<div style="flex:1"><div class="rt">Dropbox backup <span class="pill p-ok" style="margin-left:4px">On</span></div><div class="rs">${st.account ? esc(st.account) + ' · ' : ''}Last backup ${esc(when(st.last || shared?.at))}. Backs up a minute after changes, keeps 30 daily copies in Apps › TaskForce.</div></div></div>
    <div class="row" style="gap:8px"><button class="btn" style="min-height:40px;font-size:13px" data-act="dbxnow">Back up now</button><button class="btn alt" style="min-height:40px;font-size:13px;box-shadow:none" data-act="dbxrestore">Restore…</button><button class="btn ghost" style="flex:none;min-height:40px;font-size:13px;color:var(--late-d)" data-act="dbxoff">Disconnect</button></div>`;
}

// v1.30: is this phone still linked for reminders? Only nags a phone that has been linked before.
let pushFailed = false;
const stamp = iso => { const d = new Date(iso); return `${L.niceDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, T())}, ${time12(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)}`; };
const pushOff = () => !DEMO && !!localStorage.getItem('tf-push-token') && (store.pushStatus() !== 'granted' || pushFailed);
const pushBanner = () => pushOff() ? `<div class="box alerts" style="margin-top:12px"><div class="row alert bad"><span style="flex:1">Reminders are off on this phone.</span><button class="chip" data-act="push">Turn on</button></div></div>` : '';
const pushLog = () => { try { return JSON.parse(localStorage.getItem('tf-push-log') || '[]').filter(x => Date.now() - Date.parse(x.at) < 14 * 864e5); } catch { return []; } };
async function checkPush() {
  const was = pushOff(), ok = await store.syncPush?.();
  if (ok === null || ok === undefined) return;
  pushFailed = !ok && navigator.onLine && store.pushStatus() === 'granted';
  if (S.loaded && (was !== pushOff() || location.hash.startsWith('#/settings'))) rerender();
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || DEMO || !S.me || S.me.kid || S.me.key === 'unknown') return;
  setTimeout(checkPush, 2500);
});

function viewSettings() {
  const ps = store.pushStatus();
  const pushOk = localStorage.getItem('tf-push-ok'), relinks = pushLog();
  const pushTxt = { granted: pushOk ? `On for this phone · checked ${stamp(pushOk)}` : 'Allowed, but not linked yet. Tap Refresh', denied: 'Blocked in phone settings', default: 'Not turned on yet', demo: 'Available once Firebase is set up', unsupported: 'Not supported in this browser' }[ps] || ps;
  return `<div class="wrap"><div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button><h1 style="flex:1;margin-left:8px">Settings</h1></div>
  <div class="lab">You</div><div class="box">
    <div class="row"><span class="av ${S.me.key}" style="border:0">${esc(S.me.name[0])}</span><div><div class="rt">${esc(S.me.name)}</div><div class="rs">${DEMO ? 'Demo mode' : esc(S.me.email || '')}</div></div></div>
    ${DEMO ? `<div class="row"><span class="rt" style="flex:1">Try as</span><div class="seg" style="flex:1">${store.people.map(p => `<button class="${S.me.key === p.key ? 'on' : ''}" data-act="as" data-k="${p.key}">${esc(p.name)}</button>`).join('')}</div></div>`
      : `<button class="row" data-act="signout"><span class="rt" style="color:var(--late-d)">Sign out</span></button>`}
  </div>
  <div class="lab">Reminders</div><div class="box">
    <div class="row">${I.bell.replace('<svg', '<svg class="ri"')}<div style="flex:1"><div class="rt">Push reminders</div><div class="rs" id="pushst">${esc(pushTxt)}</div>${S.push?.lastOk ? `<div class="rs">Last reminder delivered ${esc(stamp(S.push.lastOk))}</div>` : ''}${relinks.length ? `<div class="rs" style="color:var(--late-d)">Link lost and restored ${relinks.length} time${relinks.length === 1 ? '' : 's'} in 2 weeks, last ${esc(stamp(relinks[relinks.length - 1].at))}. In Android Settings › Apps, allow notifications for every one of our home-made apps on this phone.</div>` : ''}</div><button class="btn" style="flex:none;min-height:40px;font-size:13px" data-act="push">${ps === 'granted' ? 'Refresh' : 'Turn on'}</button></div>
    <label class="row"><span class="rt" style="flex:1">Project day (hours)</span><input class="field" style="width:80px;text-align:center" type="number" min="1" max="24" step="0.5" value="${perDay()}" data-change="perday"></label>
    <label class="row"><span class="rt" style="flex:1">Project week (days)</span><input class="field" style="width:80px;text-align:center" type="number" min="1" max="7" value="${perWeek()}" data-change="perweek"></label>
    <label class="row"><span class="rt" style="flex:1">Default reminder time</span><input class="field" style="width:120px" type="time" step="3600" value="${esc(S.settings.defaultTime || '18:00')}" data-change="deftime"></label>
  </div>
  <div class="lab">Family</div><div class="box">
    <div class="row"><div style="flex:1"><div class="rt">Custody weeks</div><div class="rs">Shows week-on/week-off on Home and the Calendar</div></div><button class="switch ${custody().on ? 'on' : ''}" data-act="custon" aria-label="Custody weeks" aria-pressed="${!!custody().on}"><i></i></button></div>
    ${custody().on ? `<label class="row"><span class="rt" style="flex:1">Who</span><input class="field" style="width:150px" maxlength="30" value="${esc(kidsName())}" data-change="custnames"></label>
    <label class="row"><span class="rt" style="flex:1">A day they arrive at yours<div class="rs">Any changeover day; it repeats every 2 weeks</div></span><input class="field" style="width:150px" type="date" value="${esc(custody().start || '')}" data-change="custstart"></label>
    <label class="row"><span class="rt" style="flex:1">Other house</span><input class="field" style="width:150px" maxlength="20" value="${esc(custody().other || 'Heidi')}" data-change="custother"></label>` : ''}
    <div class="row"><div style="flex:1"><div class="rt">Daylight saving to-do</div><div class="rs">Test the smoke alarms when the clocks change</div></div><button class="switch ${S.settings.dstTodo === false ? '' : 'on'}" data-act="dston" aria-label="Daylight saving to-do" aria-pressed="${S.settings.dstTodo !== false}"><i></i></button></div>
    <div class="row"><div style="flex:1"><div class="rt">Sunday night summary</div><div class="rs">A 6pm push with your week ahead</div></div><button class="switch ${(S.settings.summary || {})[S.me.key] === false ? '' : 'on'}" data-act="sumon" aria-label="Sunday night summary" aria-pressed="${(S.settings.summary || {})[S.me.key] !== false}"><i></i></button></div>
  </div>
  <div class="lab">Hobbies <span>for hobby projects</span></div>
  <div class="box">${hobbies().map((h, i) => `<div class="row"><button class="grpbtn" data-act="editgrp" data-g="hob" data-i="${i}" aria-label="Edit ${esc(h.name)}"><span class="badge sm c-${h.color}">${I[h.icon] || I.film}</span><span class="rt">${esc(h.name)}</span>${I.edit.replace('<svg', '<svg class="pen"')}</button><span class="end">${S.projects.filter(p => p.hobby === h.id).length}</span>${S.projects.some(p => p.hobby === h.id) ? '' : `<button class="x iconbtn" style="box-shadow:none;background:none;width:36px;height:36px" data-act="delhobby" data-i="${i}" aria-label="Remove ${esc(h.name)}">×</button>`}</div>`).join('')}
    <button class="row" data-act="newhobby"><span class="rt" style="color:var(--terra-d);font-weight:700">+ New hobby</span></button></div>
  <div class="lab">Categories</div><div class="box">
    ${cats().map((c, i) => `<div class="row"><button class="grpbtn" data-act="editgrp" data-g="cat" data-i="${i}" aria-label="Edit ${esc(c.name)}"><span class="badge sm c-${c.color}">${I[c.icon] || I.tag}</span><span class="rt">${esc(c.name)}</span>${I.edit.replace('<svg', '<svg class="pen"')}</button><span class="end">${catUse(c.id)}</span>${catUse(c.id) ? '' : `<button class="x iconbtn" style="box-shadow:none;background:none;width:36px;height:36px" data-act="delcat" data-i="${i}" aria-label="Remove ${esc(c.name)}">×</button>`}</div>`).join('')}
    <form class="addstep" data-form="cat" style="flex-wrap:wrap"><input name="name" placeholder="New category" maxlength="20" aria-label="New category name" style="flex-basis:100%"><select name="color" class="field" style="width:auto;min-height:42px" aria-label="Colour">${COLORS.map(c => `<option value="${c}">${COLOR_NAMES[c]}</option>`).join('')}</select><select name="icon" class="field" style="width:auto;min-height:42px" aria-label="Icon">${ICONS.map(c => `<option value="${c}">${c}</option>`).join('')}</select><button class="iconbtn" aria-label="Add category" style="box-shadow:none;background:var(--soft)">${I.plus}</button></form>
  </div>
  <div class="lab">Your data</div><div class="box">
    ${dropboxRows()}
    <button class="row" data-act="export"><span class="rt">Back up to a file</span><span class="end">.json</span></button>
    <label class="row"><span class="rt">Restore from a backup file</span><input type="file" accept=".json,application/json" data-change="import" style="display:none"></label>
    ${!S.jobs.length ? `<button class="row" data-act="starter"><span class="rt" style="color:var(--terra-d);font-weight:700">Load my starter list (22 to-dos)</span></button>` : ''}
    ${DEMO ? `<button class="row" data-act="resetdemo"><span class="rt" style="color:var(--late-d)">Reset demo data</span></button>` : ''}
  </div>
  <div style="display:flex;align-items:center;gap:12px;justify-content:center;padding:24px 0;color:var(--muted);font-size:13px">${shieldSvg(36)}<div><b class="hd" style="color:var(--ink);font-size:16px">TaskForce</b><br>Version ${VERSION}</div></div>
  </div>`;
}

function viewLogin(err) {
  return `<div class="login">${shieldSvg(88)}<div style="text-align:center"><div class="hd" style="font-size:30px">TaskForce</div><div class="sub">Your home, sorted.</div></div>
  <form class="box" data-form="login"><div class="grp"><label for="l-e">Email</label><input id="l-e" class="field" type="email" name="email" autocomplete="username" required></div>
  <div class="grp"><label for="l-p">Password</label><input id="l-p" class="field" type="password" name="pw" autocomplete="current-password" required></div>
  ${err ? `<div class="err">${esc(err)}</div>` : ''}<button class="btn terra">Sign in</button></form></div>`;
}

// ---------- projects & calendar (v1.04) ----------
const PSTATUS = { idea: 'Idea', planned: 'Planned', active: 'In progress', hold: 'On hold', done: 'Done' };
const perDay = () => Number(S.settings.hoursPerDay) || 6;
const perWeek = () => Number(S.settings.daysPerWeek) || 5;
const hrs = (h, p) => L.hoursText(h, (p && p.unitPref) || 'hours', perDay(), perWeek());
const hrsBoth = (h, p) => { const u = (p && p.unitPref) || 'hours'; return u === 'hours' ? `${L.hoursText(h)}` : `${L.hoursText(h)} · ${hrs(h, p)}`; };
const findProj = id => S.projects.find(p => p.id === id);
const findEv = id => S.events.find(e => e.id === id);
const pLogged = p => (p.timeLog || []).reduce((a, x) => a + (Number(x.hours) || 0), 0);
const pBooked = p => (p.sessions || []).reduce((a, x) => a + (Number(x.hours) || 0), 0);
const pSpent = p => (p.materials || []).reduce((a, x) => a + (Number(x.cost) || 0), 0);
const pStepsEst = p => (p.steps || []).reduce((a, x) => a + (Number(x.hours) || 0), 0);
const pNext = p => (p.sessions || []).filter(x => x.date >= T()).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))[0];
const money = n => n || n === 0 ? '$' + Number(n).toLocaleString('en-AU', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : '';
const time12 = t => { if (!t) return ''; let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; };
const visibleEvents = () => S.events.filter(e => e.visibility !== 'private' || e.owner === S.me?.key);
// v1.32: Day Trip is a built-in type, so it's added after Holiday even if you've saved your own types.
const isDayType = x => /^day[\s-]?trips?$/i.test(String(x || '').trim());
const evTypes = () => {
  const list = S.settings.eventTypes && S.settings.eventTypes.length ? S.settings.eventTypes : ['Holiday', 'Leave', 'Hobby', 'Appointment'];
  if (list.some(isDayType)) return list;
  const i = list.indexOf('Holiday') + 1;
  return [...list.slice(0, i), 'Day Trip', ...list.slice(i)];
};
const evIcon = e => isDayType(e.type) ? 'car' : ({ Holiday: 'plane', Leave: 'plane', Hobby: 'film', Appointment: 'event' }[e.type] || 'event');
// ---------- trips (v1.11) ----------
const IDEA_KINDS = [['do', 'Do'], ['eat', 'Eat'], ['stay', 'Stay'], ['day', 'Day trip'], ['other', 'Other']];
const isDay = e => isDayType(e?.type);
const isTrip = e => e.type === 'Holiday' || isDay(e);
const trips = () => visibleEvents().filter(isTrip);
const tripEnd = e => e.endDate && e.endDate > e.date ? e.endDate : e.date;
const tripDays = e => L.daysBetween(e.date, tripEnd(e)) + 1;
const tripWhen = (e, t) => {
  if (t < e.date) { const n = L.daysBetween(t, e.date); return n === 1 ? 'Tomorrow!' : `${n} days to go`; }
  if (t === e.date && tripDays(e) === 1) return 'Today!';
  if (t <= tripEnd(e)) return `On now · day ${L.daysBetween(e.date, t) + 1} of ${tripDays(e)}`;
  return 'Finished';
};
const tripDates = (e, t) => tripEnd(e) > e.date ? `${L.shortDate(e.date, t)} – ${L.shortDate(tripEnd(e), t)} · ${tripDays(e)} days` : L.niceDate(e.date, t);
const ideaCost = e => (e.trip?.ideas || []).reduce((a, x) => a + (Number(x.cost) || 0), 0);
async function saveTrip(e, patch) { await store.saveDoc('events', e.id, { trip: { ...(e.trip || {}), ...patch } }); }

function tripCard(e, t) {
  const ideas = e.trip?.ideas || [], live = t >= e.date && t <= tripEnd(e);
  return `<button class="card" data-act="go" data-to="#/trip/${e.id}" style="flex-direction:column;align-items:stretch;gap:8px">
    <div style="display:flex;gap:12px;align-items:center">${tripBadge(e)}<div class="ct"><div class="t">${esc(e.title)}${e.visibility === 'private' ? ' <span class="hint">· just me</span>' : ''}</div><div class="s">${esc(e.trip?.where ? e.trip.where + ' · ' : '')}${esc(tripDates(e, t))}</div></div>
    <span class="pill ${live ? 'p-ok' : t > tripEnd(e) ? '' : 'p-soon'}" style="${t > tripEnd(e) ? 'background:#E3E5EE;color:var(--ink)' : ''}">${esc(tripWhen(e, t))}</span></div>
    ${tripEnd(e) >= t && insMissing(e) ? '<div class="inswarn">⚠️ No travel insurance added</div>' : ''}
    ${tripEnd(e) >= t && ppProblems(e).length ? `<div class="inswarn">⚠️ Passport check: ${esc(ppProblems(e).map(p => PEOPLE_ALL[p.k]).join(', '))}</div>` : ''}
    ${(() => { const more = tripAlerts(e).filter(a => a.text !== 'No travel insurance added' && !a.k); return more.length ? `<div class="inswarn">⚠️ ${esc(more[0].text)}${more.length > 1 ? ` · +${more.length - 1} more` : ''}</div>` : ''; })()}
    ${ideas.length ? `<div class="hint">${ideas.length} idea${ideas.length > 1 ? 's' : ''}${ideas.some(x => x.done) ? ` · ${ideas.filter(x => x.done).length} done` : ''}${ideaCost(e) ? ' · ' + money(ideaCost(e)) + ' estimated' : ''}</div>` : ''}</button>`;
}

function viewTrips() {
  const t = T(), f = S.tfilter || 'up';
  const all = trips().sort((a, b) => a.date.localeCompare(b.date));
  const up = all.filter(e => tripEnd(e) >= t), past = all.filter(e => tripEnd(e) < t).reverse();
  const list = f === 'up' ? up : past;
  const seg = (k, l, n) => `<button class="${f === k ? 'on' : ''}" data-act="tfilter" data-f="${k}">${l}${n ? `<small class="cnt">${n}</small>` : ''}</button>`;
  const segs = `<div class="seg seg4" style="margin-bottom:12px">${seg('up', 'Upcoming', up.length)}${seg('goals', 'Goals', visibleGoals().length)}<button class="${f === 'pack' ? 'on' : ''}" data-act="tfilter" data-f="pack">Packing</button>${seg('past', 'Past', past.length)}</div>`;
  if (f === 'pack') return `<div class="wrap"><div class="top"><div><div class="sub">Travel essentials</div><h1>Trips</h1></div></div>${segs}${packingBody()}</div>${nav()}`;
  if (f === 'goals') return `<div class="wrap"><div class="top"><div><div class="sub">Where to next?</div><h1>Trips</h1></div></div>
  ${segs}
  ${goalsBody()}
  </div>${nav()}<button class="fab" data-act="newgoal" aria-label="Add goal">${I.plus}</button>`;
  return `<div class="wrap"><div class="top"><div><div class="sub">Holidays, day trips &amp; ideas</div><h1>Trips</h1></div></div>
  ${segs}
  ${list.length ? `<div class="list">${list.map(e => tripCard(e, t)).join('')}</div>` : `<div class="empty">${f === 'up' ? 'No trips planned yet. Tap + to add one. Any Calendar event set as a Holiday or Day Trip shows up here too.' : 'Past trips will show here.'}</div>`}
  </div>${nav()}<button class="fab" data-act="go" data-to="#/event/new?type=Holiday" aria-label="Add trip">${I.plus}</button>`;
}

function viewTrip(id) {
  if (S.ttabFor !== id) { S.ttab = 'Overview'; S.ttabFor = id; }
  const e = findEv(id), t = T();
  if (!e || !canSee(e)) return `<div class="wrap"><div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button></div><div class="empty">That trip has been deleted.</div></div>${nav()}`;
  // v1.32: day trips get a simpler page (Days and Bookings only show if something is booked).
  const simple = isDay(e) && !bookingsOf(e.id).length, tabs = simple ? ['Overview', 'Ideas', 'Pack'] : ['Overview', 'Days', 'Bookings', 'Ideas', 'Pack'];
  if (!tabs.includes(S.ttab)) S.ttab = 'Overview';
  const tr = e.trip || {}, ideas = tr.ideas || [], f = S.ifilter || 'all', me = S.me.key;
  const shown = ideas.map((x, i) => ({ ...x, i })).filter(x => f === 'all' || x.kind === f);
  const cost = ideaCost(e), budget = Number(tr.budget) || 0;
  const thumbs = x => store.people.map(pp => `<button class="thumb ${x.votes?.[pp.key] ? 'on' : ''} ${pp.key === me ? 'mine' : ''}" ${pp.key === me ? `data-act="ivote" data-id="${e.id}" data-i="${x.i}"` : 'disabled'} aria-label="${esc(pp.name)} likes this">👍<small>${esc(pp.name[0])}</small></button>`).join('');
  const row = x => `<div class="step ${x.done ? 'on' : ''}"><button class="cb ${x.done ? 'on' : ''}" data-act="idone" data-id="${e.id}" data-i="${x.i}" aria-label="Did it">${I.tick}</button>
    <button class="tasktxt" data-act="iedit" data-id="${e.id}" data-i="${x.i}"><span>${esc(x.text)}</span><small>${esc([IDEA_KINDS.find(k => k[0] === x.kind)?.[1] || 'Other', x.cost ? money(x.cost) : '', x.link ? 'link' : '', x.note ? 'note' : ''].filter(Boolean).join(' · '))}</small></button>
    <div class="thumbs">${thumbs(x)}</div></div>`;
  const chip = (k, l) => { const n = k === 'all' ? ideas.length : ideas.filter(x => x.kind === k).length; return `<button class="chip ${f === k ? 'on' : ''}" data-act="ifilter" data-f="${k}">${l}${n ? ' ' + n : ''}</button>`; };
  return `<div class="wrap">
  <div class="dhead c-slate" style="color:var(--ink)">
    <div class="dtop"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button><div style="display:flex;gap:8px">${simple ? '' : `<button class="iconbtn" data-act="printopts" data-id="${e.id}" aria-label="Print or save PDF" style="font-size:20px">🖨</button>`}<button class="iconbtn" data-act="go" data-to="#/event/${e.id}" aria-label="Edit trip dates">${I.edit}</button></div></div>
    <div><div class="sub" style="font-weight:700">${esc(tripDates(e, t))}</div><h1 class="hd" style="margin:2px 0 0;font-size:28px;line-height:1.08">${esc(e.title)}</h1></div>
    ${isDay(e) && !tripFlag(e) ? '' : `<button class="tflag" data-act="flagedit" data-id="${e.id}" aria-label="Trip flag">${tripFlag(e) ? `<span>${esc(tripFlag(e))}</span>` : '<span class="noflag">🏳️ Add a flag</span>'}</button>`}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="pill" style="background:#fff;color:var(--ink)">${esc(tripWhen(e, t))}</span>${e.visibility === 'private' ? '<span class="pill" style="background:#fff;color:var(--ink)">Just me</span>' : ''}${e.away ? '<span class="pill" style="background:#fff;color:var(--ink)">Reminders paused</span>' : ''}</div>
  </div>
  <div class="seg tripseg" style="margin-top:12px">${tabs.map(x => `<button class="${(S.ttab || 'Overview') === x ? 'on' : ''}" data-act="ttab" data-v="${x}">${x}</button>`).join('')}</div>
  ${(S.ttab || 'Overview') === 'Overview' ? `<div class="box" style="margin-top:14px"><label class="row"><span class="rt" style="flex:0 0 auto">Where</span><input class="field" style="flex:1;margin-left:10px" value="${esc(tr.where || '')}" placeholder="${isDay(e) ? 'e.g. Bathurst' : 'e.g. Tokyo &amp; Kyoto'}" maxlength="60" data-change="twhere" data-id="${e.id}"></label>
  <label class="row"><span class="rt" style="flex:0 0 auto">Budget</span><input class="field" style="flex:1;margin-left:10px" type="number" min="0" step="1" value="${budget || ''}" placeholder="$" data-change="tbudget" data-id="${e.id}"></label></div>` : ''}
  ${tripTabs(e)}
  </div>${nav()}`;
}

function homeTrip(t) {
  const nx = trips().filter(e => tripEnd(e) >= t).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (!nx || L.daysBetween(t, nx.date) > 180) return '';
  return `<div class="lab">Next trip <button data-act="go" data-to="#/trips">Trips</button></div>${tripCard(nx, t)}`;
}

// ---------- ideas board shared by trips and goals (v1.12) ----------
const findGoal = id => S.goals.find(g => g.id === id);
const hostObj = (h, id) => h === 'goal' ? findGoal(id) : findEv(id);
const hostIdeas = (h, o) => (h === 'goal' ? o?.ideas : o?.trip?.ideas) || [];
async function hostSave(h, o, ideas) { if (h === 'goal') await store.saveDoc('goals', o.id, { ideas }); else await saveTrip(o, { ideas }); }
function ideasBoard(h, o) {
  const ideas = hostIdeas(h, o), f = S.ifilter || 'all', me = S.me.key;
  const shown = ideas.map((x, i) => ({ ...x, i })).filter(x => f === 'all' || x.kind === f);
  const dh = `data-h="${h}" data-id="${o.id}"`;
  const thumbs = x => store.people.map(pp => `<button class="thumb ${x.votes?.[pp.key] ? 'on' : ''} ${pp.key === me ? 'mine' : ''}" ${pp.key === me ? `data-act="ivote" ${dh} data-i="${x.i}"` : 'disabled'} aria-label="${esc(pp.name)} likes this">👍<small>${esc(pp.name[0])}</small></button>`).join('');
  const row = x => `<div class="step ${x.done ? 'on' : ''}"><button class="cb ${x.done ? 'on' : ''}" data-act="idone" ${dh} data-i="${x.i}" aria-label="Done">${I.tick}</button>
    <button class="tasktxt" data-act="iedit" ${dh} data-i="${x.i}"><span>${esc(x.text)}</span><small>${esc([IDEA_KINDS.find(k => k[0] === x.kind)?.[1] || 'Other', x.cost ? money(x.cost) : '', x.link ? 'link' : '', x.note ? 'note' : ''].filter(Boolean).join(' · '))}</small></button>
    <div class="thumbs">${thumbs(x)}</div></div>`;
  const chip = (k, l) => { const n = k === 'all' ? ideas.length : ideas.filter(x => x.kind === k).length; return `<button class="chip ${f === k ? 'on' : ''}" data-act="ifilter" data-f="${k}">${l}${n ? ' ' + n : ''}</button>`; };
  return `<div class="lab">Ideas <span>tap 👍 if you're keen</span></div>
  ${ideas.length ? `<div class="chips">${chip('all', 'All')}${IDEA_KINDS.map(([k, l]) => chip(k, l)).join('')}</div>` : ''}
  <div class="box">${shown.map(row).join('') || (ideas.length ? '<div class="empty" style="padding:14px">None in this group yet.</div>' : '')}
  <form class="addstep" data-form="idea" ${dh} style="flex-wrap:wrap"><input name="text" placeholder="${h === 'goal' ? 'Add an idea, e.g. Cherry blossom season' : 'Add an idea, e.g. Fushimi Inari at sunrise'}" aria-label="Idea" maxlength="200" style="flex-basis:100%"><select name="kind" class="field" aria-label="Type" style="flex:1;min-height:42px">${IDEA_KINDS.map(([k, l]) => `<option value="${k}" ${k === (f === 'all' ? 'do' : f) ? 'selected' : ''}>${l}</option>`).join('')}</select><input name="cost" type="number" min="0" step="1" placeholder="$" aria-label="Cost" style="flex:0 0 76px"><button class="iconbtn" aria-label="Add idea" style="box-shadow:none;background:var(--soft)">${I.plus}</button></form></div>`;
}

// ---------- goals (v1.12) ----------
const FAMILY = [['shaun', 'Shaun'], ['lyndsey', 'Lyndsey'], ['brooke', 'Brooke'], ['emma', 'Emma'], ['alex', 'Alex']];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SCORES = [['exp', 'Experience', 'How amazing would it be?'], ['value', 'Value for money', 'Worth what it costs?'], ['ease', 'Ease', 'How easy to plan and do?'], ['timing', 'Timing', 'Does it suit our life right now?']];
const visibleGoals = () => S.goals.filter(canSee);
const worth = g => { const v = SCORES.map(([k]) => Number(g.scores?.[k]) || 0); return v.some(x => x) ? Math.round(v.reduce((a, b) => a + b, 0) / 20 * 100) : null; };
const worthLabel = n => n == null ? 'Not scored' : n >= 80 ? 'Must do' : n >= 60 ? 'Worth it' : n >= 40 ? 'Maybe' : 'Not yet';
const worthColor = n => n == null ? 'var(--muted)' : n >= 80 ? 'var(--gum-d)' : n >= 60 ? '#6B8F47' : n >= 40 ? 'var(--ochre-d, #8A5A2B)' : 'var(--late-d)';
const isBooked = g => g.status === 'booked' && !!(g.tripId && findEv(g.tripId));
const goalPct = g => Number(g.cost) ? Math.min(100, Math.round((Number(g.saved) || 0) / Number(g.cost) * 100)) : 0;

function goalCard(g) {
  const w = worth(g), trip = g.tripId ? findEv(g.tripId) : null;
  const bits = [g.when, g.months?.length ? g.months.map(m => MONTHS[m]).join('/') : '', g.days ? g.days + ' days' : '', g.who?.length ? g.who.length + ' going' : ''].filter(Boolean).join(' · ');
  return `<button class="card" data-act="go" data-to="#/goal/${g.id}" style="flex-direction:column;align-items:stretch;gap:8px">
    <div style="display:flex;gap:12px;align-items:center"><span class="badge c-gum">${I.goal}</span><div class="ct"><div class="t">${esc(g.name)}</div><div class="s">${esc(bits || 'Tap to add details')}</div></div>
    ${isBooked(g) ? `<span class="pill p-ok">Booked</span>` : `<span class="worth" style="color:${worthColor(w)}"><b>${w == null ? '–' : w + '%'}</b><small>${worthLabel(w)}</small></span>`}</div>
    ${Number(g.cost) ? `<div style="display:flex;align-items:center;gap:10px"><div class="hbar" style="flex:1"><span style="width:${goalPct(g)}%;background:var(--gum-d)"></span></div><span class="hint" style="font-weight:700;color:var(--ink)">${money(Number(g.saved) || 0)} / ${money(g.cost)}</span></div>` : ''}
    ${trip ? `<div class="hint">Trip: ${esc(trip.title)} · ${esc(L.niceDate(trip.date, T()))}</div>` : ''}</button>`;
}

function goalsBody() {
  const gs = visibleGoals(), dream = gs.filter(g => !isBooked(g)).sort((a, b) => (worth(b) ?? -1) - (worth(a) ?? -1)), booked = gs.filter(isBooked);
  return (dream.length ? `<div class="lab">Dream trips · ${dream.length} <span>best first</span></div><div class="list">${dream.map(goalCard).join('')}</div>` : `<div class="empty">No goals yet. Tap + to add a dream trip, like Japan.</div>`) +
    (booked.length ? `<div class="lab">Booked · ${booked.length}</div><div class="list">${booked.map(goalCard).join('')}</div>` : '');
}

function viewGoal(id) {
  const g = findGoal(id), t = T();
  if (!g || !canSee(g)) return `<div class="wrap"><div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button></div><div class="empty">That goal has been deleted.</div></div>${nav()}`;
  const w = worth(g), trip = g.tripId ? findEv(g.tripId) : null;
  const dh = `data-id="${g.id}"`;
  const fld = (k, label, attrs = '', val = g[k]) => `<label class="row"><span class="rt" style="flex:0 0 96px">${label}</span><input class="field" style="flex:1" value="${esc(val ?? '')}" data-change="gfield" data-k="${k}" ${dh} ${attrs}></label>`;
  const stars = (k) => [1, 2, 3, 4, 5].map(n => `<button class="star ${(Number(g.scores?.[k]) || 0) >= n ? 'on' : ''}" data-act="gscore" ${dh} data-k="${k}" data-n="${n}" aria-label="${n} of 5">●</button>`).join('');
  return `<div class="wrap">
  <div class="dhead c-gum" style="color:var(--ink)">
    <div class="dtop"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button><button class="iconbtn" data-act="gdelete" ${dh} aria-label="Delete goal">${I.trash}</button></div>
    <div><div class="sub" style="font-weight:700">Goal${g.when ? ' · ' + esc(g.when) : ''}</div><h1 class="hd" style="margin:2px 0 0;font-size:28px;line-height:1.08">${esc(g.name)}</h1></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="pill" style="background:#fff;color:${worthColor(w)}">Worth it: ${w == null ? 'not scored' : w + '% · ' + worthLabel(w)}</span>${g.visibility === 'private' ? '<span class="pill" style="background:#fff;color:var(--ink)">Just me</span>' : ''}</div>
    <div class="btns">${trip ? `<button class="btn" data-act="go" data-to="#/trip/${trip.id}">Open trip</button>` : `<button class="btn terra" data-act="go" data-to="#/event/new?type=Holiday&goal=${g.id}">Make it a trip</button>`}</div>
  </div>
  <div class="box" style="margin-top:14px">${fld('name', 'Goal', 'maxlength="60"')}${fld('where', 'Where', 'maxlength="60" placeholder="e.g. Tokyo, Kyoto, Osaka"')}${fld('when', 'Target', 'maxlength="30" placeholder="e.g. 2028, or after Brooke\'s HSC"')}${fld('days', 'Days', 'type="number" min="1" max="120" placeholder="how long"')}</div>

  <div class="lab">Best months</div>
  <div class="box" style="padding:12px"><div class="months">${MONTHS.map((m, i) => `<button class="${g.months?.includes(i) ? 'on' : ''}" data-act="gmonth" ${dh} data-m="${i}">${m}</button>`).join('')}</div></div>

  <div class="lab">Who's going</div>
  <div class="chips" style="flex-wrap:wrap">${FAMILY.map(([k, n]) => `<button class="chip ${g.who?.includes(k) ? 'on' : ''}" data-act="gwho" ${dh} data-k="${k}">${n}</button>`).join('')}</div>

  <div class="lab">Cost &amp; savings</div>
  <div class="box">${fld('cost', 'Est. cost', 'type="number" min="0" step="100" placeholder="$ all up"')}${fld('saved', 'Saved', 'type="number" min="0" step="50" placeholder="$ so far"')}
  ${Number(g.cost) ? `<div class="row" style="flex-direction:column;align-items:stretch;gap:6px"><div class="hbar"><span style="width:${goalPct(g)}%;background:var(--gum-d)"></span></div><div class="hint">${goalPct(g)}% saved · ${money(Math.max(0, Number(g.cost) - (Number(g.saved) || 0)))} to go${Number(g.days) && Number(g.cost) ? ' · about ' + money(Math.round(Number(g.cost) / Number(g.days))) + ' a day' : ''}</div></div>` : ''}</div>

  <div class="lab">Worth it? <span>${w == null ? 'rate each out of 5' : w + '% · ' + worthLabel(w)}</span></div>
  <div class="box">${SCORES.map(([k, l, hint]) => `<div class="row"><div style="flex:1"><div class="rt">${l}</div><div class="rs">${hint}</div></div><div class="stars">${stars(k)}</div></div>`).join('')}</div>

  ${ideasBoard('goal', g)}

  <div class="lab">Why we want to go</div>
  <div class="box"><textarea class="notes" placeholder="What makes it worthwhile, what we'd love to see" data-change="gfield" data-k="notes" ${dh} aria-label="Notes">${esc(g.notes || '')}</textarea></div>
  <div class="meta"><span>Added by ${esc(person(g.createdBy).name)}</span><button class="chip" data-act="gvis" ${dh}>${g.visibility === 'private' ? 'Share with both' : 'Make just me'}</button></div>
  </div>${nav()}`;
}

// ---------- packing lists (v1.13) ----------
const PACK_CATS = ['Documents', 'Clothes', 'Toiletries', 'Health', 'Tech', 'Fun', 'Shelter & seating', 'Sleeping', 'Kitchen', 'Cooking & food', 'Power & lighting', 'Fire & tools', 'Other'];
const TRAVEL_CATS = ['Documents', 'Clothes', 'Toiletries', 'Health', 'Tech', 'Fun', 'Other'];
const CAMP_CATS = ['Shelter & seating', 'Sleeping', 'Kitchen', 'Cooking & food', 'Power & lighting', 'Fire & tools', 'Health', 'Other'];
// ---------- camping lists (v1.15) ----------
const ci = (cat, power, ...names) => names.map(text => ({ text, cat, ...(power ? { power } : {}) }));
const CAMP_STARTER = {
  camp: [
    ...ci('Shelter & seating', '', 'Campers fly (if needed)', 'Poles for campers fly (if needed)', 'Blackwolf Turbo 300 tent', 'Blackwolf Turbo 210 tent', 'Ground sheets for both tents', 'CGEAR ground sheet', 'Camping chairs × 3'),
    ...ci('Sleeping', '', 'Blackwolf sleeping bags', 'Sleeping mats for all', 'Pillows', 'Alex: Darche swag', 'Alex: camp chair & pillow', 'Emma: tent', 'Emma: mattress & pillow'),
    ...ci('Kitchen', '', 'Box of kitchen items', 'Wipes', 'Chopping board', 'Kitchen knife', 'Plates, bowls, cups', 'Saucepan set', 'Salt & pepper', 'Paper towels', 'Hand sanitiser', 'Fly spray', 'Rid (insect repellent)'),
    ...ci('Kitchen', 'on', 'Portable 240V kettle'),
    ...ci('Cooking & food', '', 'Expedition food boxes × 2 (pink/purple)', 'Coleman Roadtrip grill & accessories', 'Gas bottle (check if it needs filling)', 'Gas hose', 'Bushmaster fridge 32–52L & cable'),
    ...ci('Power & lighting', '', 'Black box of electrical & tent accessories', 'Olight torches'),
    ...ci('Power & lighting', 'off', 'Bluetti power station & bag (with MM)', '120Ah Kings battery', 'Bluetti solar panels × 2', '12V battery station (optional)', '12V charging cables'),
    ...ci('Power & lighting', 'on', '15A extension lead (powered site)', 'Power board'),
    ...ci('Health', '', 'Personal health items'),
    ...ci('Fire & tools', '', 'Snow Peak firepit & accessories', 'Axe', 'Firewood (check if allowed / supplied)'),
    ...ci('Other', 'off', 'Water jerry cans')]
};
// All camping gear (including the kids' swag, tent etc.) is on Shaun's list; everyone else packs only their own things.
const CAMP_WHO = [{ key: 'camp', name: 'Camping gear', packer: 'shaun' }];
// ---------- gear lists (v1.32): Day trips & picnics, plus any lists you add ----------
const GEAR_CATS = ['Cooking', 'Power & cooling', 'Picnic gear', 'Comfort', 'Health', 'Food', 'Before we go', 'Other'];
const DAY_LIST = { key: 'day', name: 'Day trips & picnics', packer: 'shaun' };
const DAY_STARTER = [
  ...ci('Cooking', '', 'Nomadiq BBQ', '4kg gas bottle (for the Nomadiq)', 'Gas hose & regulator', 'Single burner gas BBQ', 'Butane gas canisters (for the single burner)', 'Lighter', 'Tongs & BBQ tools', 'BBQ cleaning gear'),
  ...ci('Power & cooling', '', 'Bushmaster fridge & cable', 'Bluetti power station & bag', '12V charging cables', 'Ice bricks'),
  ...ci('Picnic gear', '', 'Plates', 'Cups', 'Cutlery', 'Chopping board & knife', 'Paper towels', 'Wipes', 'Rubbish bags'),
  ...ci('Comfort', '', 'Picnic rug', 'Camping chairs', 'Shade shelter', 'Jumpers'),
  ...ci('Health', '', 'Sunscreen', 'Hats', 'Insect repellent', 'First aid kit', 'Medications'),
  ...ci('Food', '', 'Food and drinks packed (Lyndsey, see LyndSync)'),
  ...ci('Before we go', '', 'Check for a total fire ban', 'Check gas levels', 'Bluetti charged', 'Fridge cold')];
const gearLists = () => S.packlists.filter(x => x.kind === 'gear').sort((a, b) => (b.listKey === 'day') - (a.listKey === 'day') || String(a.name).localeCompare(String(b.name)));
// A fixed id, so two phones setting it up at once can't make two copies.
async function ensureDayList() { if (!listFor('day', 'gear')) await store.saveDoc('packlists', 'gear-day', { listKey: 'day', kind: 'gear', name: DAY_LIST.name, packer: DAY_LIST.packer, items: DAY_STARTER }); }
const listStyle = x => x.listKey === 'camp' || (x.kind === 'camping' && !x.tripId) ? 'camping' : x.kind === 'gear' ? 'gear' : '';
const powerOk = (i, power) => !i.power || i.power === power;
const POWER_TXT = { on: 'On-grid only', off: 'Off-grid only' };
async function ensureCampLists() { for (const w of CAMP_WHO) if (!listFor(w.key, 'camping')) await store.saveDoc('packlists', null, { listKey: w.key, kind: 'camping', name: w.name, packer: w.packer, items: CAMP_STARTER[w.key] }); }
const PACK_WHO = [
  { key: 'sl', name: 'Shaun & Lyndsey', packer: 'lyndsey' },
  { key: 'brooke', name: 'Brooke', packer: 'lyndsey' },
  { key: 'emma', name: 'Emma', packer: 'emma' },
  { key: 'alex', name: 'Alex', packer: 'alex' }];
const PEOPLE_ALL = { shaun: 'Shaun', lyndsey: 'Lyndsey', brooke: 'Brooke', emma: 'Emma', alex: 'Alex' };
const it = (cat, ...names) => names.map(text => ({ text, cat }));
const STARTER_PACKS = {
  sl: [...it('Documents', 'Passports', 'Travel insurance', 'Wallets & cards', 'Bookings & tickets', 'Drivers licences'), ...it('Clothes', 'T-shirts', 'Shorts / pants', 'Underwear', 'Socks', 'Pyjamas', 'Swimmers', 'Jacket', 'Comfortable shoes', 'Hats'),
    ...it('Toiletries', 'Toothbrushes & toothpaste', 'Deodorant', 'Shampoo & conditioner', 'Hairbrush', 'Razor', 'Sunscreen'), ...it('Health', 'Medications', 'Personal health items', 'Glasses / contacts', 'First aid basics'),
    ...it('Tech', 'Phones & chargers', 'Power bank', 'Travel adapter', 'Headphones'), ...it('Other', 'Sunglasses', 'Water bottles', 'Snacks for the trip')],
  brooke: [...it('Clothes', 'T-shirts', 'Shorts / pants', 'Underwear', 'Socks', 'Pyjamas', 'Swimmers', 'Jumper', 'Shoes', 'Hat'), ...it('Toiletries', 'Toothbrush', 'Hairbrush & hair ties', 'Sunscreen'),
    ...it('Health', 'Medications'), ...it('Fun', 'Favourite toy', 'Books', 'Tablet & charger', 'Headphones'), ...it('Other', 'Water bottle', 'Snacks')],
  emma: [...it('Documents', 'Passport / ID', 'Wallet'), ...it('Clothes', 'T-shirts', 'Shorts / pants', 'Underwear', 'Socks', 'Pyjamas', 'Swimmers', 'Jumper', 'Shoes', 'Hat'),
    ...it('Toiletries', 'Toothbrush', 'Hairbrush & hair ties', 'Deodorant', 'Skincare', 'Sunscreen'), ...it('Tech', 'Phone & charger', 'Headphones'), ...it('Other', 'Sunglasses', 'Water bottle')],
  alex: [...it('Documents', 'Passport / ID', 'Wallet'), ...it('Clothes', 'T-shirts', 'Shorts / pants', 'Underwear', 'Socks', 'Pyjamas', 'Swimmers', 'Jumper', 'Shoes', 'Cap'),
    ...it('Toiletries', 'Toothbrush', 'Deodorant', 'Sunscreen'), ...it('Tech', 'Phone & charger', 'Headphones', 'Gaming / Switch'), ...it('Other', 'Sunglasses', 'Water bottle')]
};
const findPack = id => S.packs.find(x => x.id === id);
const findList = id => S.packlists.find(x => x.id === id);
const listFor = (key, kind = 'travel') => S.packlists.find(x => x.listKey === key && (x.kind || 'travel') === kind);
const tripPacks = tid => S.packs.filter(x => x.tripId === tid).sort((a, b) => PACK_WHO.findIndex(w => w.key === a.listKey) - PACK_WHO.findIndex(w => w.key === b.listKey));
const packDone = x => (x.items || []).filter(i => i.done && !i.skip).length;
const packTotal = x => (x.items || []).filter(i => !i.skip).length;
// v1.19: master-list tags. Untagged items always come; tagged ones only when the trip matches.
const WHEN_TXT = { overseas: 'Overseas only', warm: 'Warm weather', cold: 'Cold weather' };
const whenOk = (i, scope) => !i.when || (i.when === 'overseas' ? !!scope?.intl : (scope?.weather || 'any') === 'any' || scope.weather === i.when);
const itemFits = (i, scope, power) => whenOk(i, scope) && (!power || powerOk(i, power));
const AUTO_TAGS = [[/passport(s)?$|^passports|travel insurance|travel adapter|foreign cash|currency|visa/i, 'overseas'], [/swimmers|sunscreen|^hats?$|^cap$|thongs|beach/i, 'warm'], [/jacket|jumper|beanie|thermal|gloves|scarf/i, 'cold']];
const packerName = k => PEOPLE_ALL[k] || person(k).name;

// Groups in a list: the standard ones in order, then any of your own groups, then Other.
function packGroups(items, style) {
  const cats = style === 'camping' ? CAMP_CATS : style === 'gear' ? GEAR_CATS : TRAVEL_CATS;
  const custom = [...new Set(items.map(x => x.cat).filter(c => c && !PACK_CATS.includes(c) && !cats.includes(c)))].sort();
  const order = [...cats.filter(c => c !== 'Other'), ...PACK_CATS.filter(c => !cats.includes(c) && c !== 'Other'), ...custom, 'Other'];
  return { cats: [...cats.filter(c => c !== 'Other'), ...custom, 'Other'], order };
}
function packItems(host, kind, id, items, checkable, style) {
  const camp = style === 'camping', { cats, order } = packGroups(items, style);
  const all = items.map((x, i) => ({ ...x, i })), skipped = checkable ? all.filter(x => x.skip) : [];
  const groups = order.map(c => ({ c, list: all.filter(x => !(checkable && x.skip)).filter(x => (x.cat && order.includes(x.cat) ? x.cat : 'Other') === c) })).filter(g => g.list.length);
  const dk = `data-k="${kind}" data-id="${id}"`;
  return groups.map(g => `<div class="lab">${esc(g.c)}${g.c !== 'Other' ? ` <button class="grppen" data-act="pgroupren" ${dk} data-c="${esc(g.c)}" aria-label="Rename group ${esc(g.c)}">${I.edit}</button>` : ''} <span>${checkable ? g.list.filter(x => x.done).length + '/' : ''}${g.list.length}</span></div>
    <div class="box">${g.list.map(x => `<div class="step ${checkable && x.done ? 'on' : ''}">${checkable ? `<button class="cb ${x.done ? 'on' : ''}" data-act="ptick" ${dk} data-i="${x.i}" aria-label="Packed">${I.tick}</button>` : '<span class="dot"></span>'}
      <button class="tasktxt" data-act="pitemedit" ${dk} data-i="${x.i}"><span>${esc(x.text)}${x.qty ? ` <span class="hint">× ${esc(x.qty)}</span>` : ''}${!checkable && x.power ? ` <span class="ptag ${x.power}">${POWER_TXT[x.power]}</span>` : ''}${!checkable && x.when ? ` <span class="ptag w-${x.when}">${WHEN_TXT[x.when]}</span>` : ''}</span></button>
      <button class="pen" data-act="pitemedit" ${dk} data-i="${x.i}" aria-label="Edit ${esc(x.text)}">${I.edit}</button></div>`).join('')}</div>`).join('')
    + (skipped.length ? `<div class="lab">Not needed this trip <span>${skipped.length}</span></div><div class="box skipbox">${skipped.map(x => `<div class="step"><span class="dot"></span><span style="flex:1">${esc(x.text)}</span><button class="chip" data-act="pskip" ${dk} data-i="${x.i}">Bring back</button></div>`).join('')}</div>` : '')
    + `<div class="lab">Add item</div><div class="box"><form class="addstep addgrid" data-form="pitem" ${dk}>
      <input name="text" placeholder="e.g. Beach towel" aria-label="Item" maxlength="120" class="ag-text">
      <select name="cat" class="field ag-sel" aria-label="Group">${cats.map(c => `<option ${c === (cats.includes(S.lastCat) ? S.lastCat : cats[style ? 0 : 1]) ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <input name="qty" placeholder="Qty" aria-label="Quantity" maxlength="6" class="ag-qty">
      <button class="iconbtn ag-add" aria-label="Add item" style="box-shadow:none;background:var(--soft)">${I.plus}</button>
      ${camp && !checkable ? `<select name="power" class="field ag-text" aria-label="Power"><option value="">Both on-grid and off-grid</option><option value="on">On-grid only (powered site)</option><option value="off">Off-grid only</option></select>` : ''}</form></div>`;
}

function packingBody() {
  const t = T();
  if (!S.packlists.length) return `<div class="empty">No saved packing lists yet.</div><button class="btn terra" data-act="packsetup">Set up our lists</button><div class="hint" style="margin:10px 6px;text-align:center">Creates a starter list each for Shaun &amp; Lyndsey, Brooke, Emma and Alex. Edit them any time.</div>`;
  const upcoming = trips().filter(e => tripEnd(e) >= t).sort((a, b) => a.date.localeCompare(b.date));
  const nx = upcoming[0], nxp = nx ? tripPacks(nx.id) : [];
  return `${nx ? `<div class="lab">Next trip</div>${nxp.length ? `<div class="list">${nxp.map(x => packCard(x)).join('')}</div>` : `<button class="card" data-act="go" data-to="#/trip/${nx.id}"><span class="badge c-slate">${I.trip}</span><div class="ct"><div class="t">${esc(nx.title)}</div><div class="s">No packing lists yet. Tap to add them.</div></div></button>`}` : ''}
  <div class="lab">Saved lists <span>used for each new trip</span></div>
  <div class="box">${PACK_WHO.map(w => { const l = listFor(w.key); return l ? `<button class="row" data-act="go" data-to="#/plist/${l.id}"><span class="badge sm c-wattle">${I.trip}</span><div style="flex:1"><div class="rt">${esc(l.name)}</div><div class="rs">${(l.items || []).length} items · packed by ${esc(packerName(l.packer))}</div></div><span class="end">${I.right.replace('<svg', '<svg width="16" height="16"')}</span></button>` : ''; }).join('')}</div>
  <div class="lab">Day trips &amp; picnics <span>gear lists</span></div>
  <div class="box">${listFor('day', 'gear') ? '' : `<button class="row" data-act="daysetup"><span class="badge sm c-terra">🧺</span><div style="flex:1"><div class="rt">Set up day trip list</div><div class="rs">BBQs, fridge, Bluetti, picnic gear and more</div></div><span class="end">${I.plus.replace('<svg', '<svg width="16" height="16"')}</span></button>`}${gearLists().map(l => `<button class="row" data-act="go" data-to="#/plist/${l.id}"><span class="badge sm c-terra">🧺</span><div style="flex:1"><div class="rt">${esc(l.name)}</div><div class="rs">${(l.items || []).length} items · packed by ${esc(packerName(l.packer))}</div></div><span class="end">${I.right.replace('<svg', '<svg width="16" height="16"')}</span></button>`).join('')}
  <button class="row" data-act="gearnew" style="color:var(--terra-d);font-weight:700">+ New list</button></div>
  <div class="lab">Camping <span>on-grid / off-grid</span></div>
  ${listFor('camp', 'camping') ? `<div class="box">${CAMP_WHO.map(w => { const l = listFor(w.key, 'camping'); return l ? `<button class="row" data-act="go" data-to="#/plist/${l.id}"><span class="badge sm c-gum">⛺</span><div style="flex:1"><div class="rt">${esc(l.name)}</div><div class="rs">${(l.items || []).length} items${w.key === 'camp' ? ` · ${(l.items || []).filter(i => i.power === 'off').length} off-grid only, ${(l.items || []).filter(i => i.power === 'on').length} on-grid only` : ''} · packed by ${esc(packerName(l.packer))}</div></div><span class="end">${I.right.replace('<svg', '<svg width="16" height="16"')}</span></button>` : ''; }).join('')}</div>`
    : `<button class="btn alt" style="box-shadow:none" data-act="campsetup">Set up camping lists</button><div class="hint" style="margin:8px 6px;text-align:center">Uses your old camp list: tents, kitchen box, Bluetti, fridge, firepit and more.</div>`}`;
}
const packCard = x => { const n = packTotal(x), d = packDone(x); return `<button class="card" data-act="go" data-to="#/pack/${x.id}" style="flex-direction:column;align-items:stretch;gap:8px"><div style="display:flex;gap:12px;align-items:center"><span class="badge c-wattle">${I.trip}</span><div class="ct"><div class="t">${esc(x.name)}</div><div class="s">Packed by ${esc(packerName(x.packer))} · ${d}/${n} packed</div></div>${n && d === n ? '<span class="pill p-ok">All packed</span>' : ''}</div><div class="hbar"><span style="width:${n ? Math.round(d / n * 100) : 0}%;background:var(--gum-d)"></span></div></button>`; };

function tripPackSection(e) {
  const ps = tripPacks(e.id);
  return `<div class="lab">Packing ${ps.length ? `<span>${ps.reduce((a, x) => a + packDone(x), 0)}/${ps.reduce((a, x) => a + packTotal(x), 0)} packed</span>` : ''}</div>
  ${ps.length ? `<div class="list">${ps.map(packCard).join('')}</div>` : ''}
  <button class="row" data-act="packadd" data-id="${e.id}" style="color:var(--terra-d);font-weight:700;margin-top:${ps.length ? 8 : 0}px">${ps.length ? isDay(e) ? '+ Add another list' : '+ Add another person\'s list' : '+ Add packing lists'}</button>`;
}

function viewPack(id) {
  const x = findPack(id), t = T();
  if (!x) return `<div class="wrap"><div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button></div><div class="empty">That packing list has been removed.</div></div>${nav()}`;
  const e = findEv(x.tripId), trip = e ? { title: e.title, date: e.date, endDate: tripEnd(e), where: e.trip?.where } : { title: x.tripTitle, date: x.tripDate, endDate: x.tripEnd, where: x.where };
  const n = packTotal(x), d = packDone(x);
  const tr = { date: trip.date, endDate: trip.endDate };
  return `<div class="wrap">
  <div class="dhead c-wattle" style="color:var(--ink)">
    <div class="dtop"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button>${S.me?.kid ? '' : `<button class="iconbtn" data-act="packdel" data-id="${x.id}" aria-label="Remove this list">${I.trash}</button>`}</div>
    <div><div class="sub" style="font-weight:700">${tripFlag(e) ? esc(tripFlag(e)) + ' ' : ''}${esc(trip.title || 'Trip')}${trip.where ? ' · ' + esc(trip.where) : ''}</div><h1 class="hd" style="margin:2px 0 0;font-size:28px;line-height:1.08">${esc(x.name)}</h1></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${trip.date ? `<span class="pill" style="background:#fff;color:var(--ink)">${esc(tripDates(tr, t))}</span><span class="pill" style="background:#fff;color:var(--ink)">${esc(tripWhen(tr, t))}</span>` : ''}<span class="pill" style="background:#fff;color:var(--ink)">Packed by ${esc(packerName(x.packer))}</span>${x.kind === 'camping' ? `<span class="pill" style="background:#fff;color:var(--ink)">⛺ Camping · ${x.power === 'off' ? 'Off-grid' : 'On-grid'}</span>` : ''}${x.scope && !(isDay(e) && (x.scope.weather || 'any') === 'any') ? `<span class="pill" style="background:#fff;color:var(--ink)">${[isDay(e) ? '' : x.scope.intl ? '✈️ Overseas' : 'Domestic', x.scope.weather === 'warm' ? '☀️ Warm' : x.scope.weather === 'cold' ? '❄️ Cold' : ''].filter(Boolean).join(' · ')}</span>` : ''}</div>
  </div>
  <div class="box" style="margin-top:14px;padding:14px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>${d} of ${n} packed</b>${n && d === n ? '<span class="pill p-ok">All packed 🎉</span>' : ''}</div><div class="hbar"><span style="width:${n ? Math.round(d / n * 100) : 0}%;background:var(--gum-d)"></span></div></div>
  ${packItems('pack', 'pack', x.id, x.items || [], true, listStyle(x))}
  <div class="btns" style="margin-top:14px"><button class="btn alt" style="box-shadow:none" data-act="packreset" data-id="${x.id}">Untick all</button><button class="btn" data-act="packsave" data-id="${x.id}">Save as my list</button></div>
  ${S.me?.kid ? kidItinerary(e) + kidTripIdeas(e) : ''}
  ${S.me?.kid ? '' : `<div class="grp" style="margin-top:12px"><label for="pk-p">Who packs this list</label><select id="pk-p" class="field" data-change="packer" data-k="pack" data-id="${x.id}">${Object.entries(PEOPLE_ALL).map(([k, v]) => `<option value="${k}" ${x.packer === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`}
  </div>${nav()}`;
}

function viewPlist(id) {
  const l = findList(id);
  if (!l) return `<div class="wrap"><div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button></div><div class="empty">That list has been removed.</div></div>${nav()}`;
  return `<div class="wrap">
  <div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button><div style="flex:1;margin-left:12px"><div class="sub">Saved packing list</div><h1 style="font-size:24px">${esc(l.name)}</h1></div></div>
  <div class="hint" style="margin:0 6px 4px">${(l.items || []).length} items. Each new trip gets a fresh copy of this list.</div>
  ${l.kind === 'camping' ? `<div class="hint" style="margin:0 6px 6px">All the family's camping gear, packed by ${esc(packerName(l.packer))}. Items marked on-grid or off-grid only appear on trips of that type. Everyone else packs their own clothes and toiletries on their own list.</div>` : ''}
  ${l.kind === 'gear' ? `<div class="hint" style="margin:0 6px 6px">Gear for a Day Trip. You can add it to a Holiday too. Food is planned in LyndSync.</div>` : ''}
  ${!l.kind || l.kind === 'travel' ? `<div class="box" style="padding:12px 14px;margin-top:8px"><div class="rt" style="font-weight:700">Tags: only pack what the trip needs</div><div class="rs" style="margin:4px 0 10px">Tag items as <b>Overseas only</b>, <b>Warm</b> or <b>Cold</b> with the pencil. When you add lists to a trip you pick Domestic/Overseas and the weather, and tagged items that don't fit are left off.</div><button class="chip" data-act="autotag" data-id="${l.id}">Auto-tag common items</button></div>` : ''}
  ${packItems('plist', 'plist', l.id, l.items || [], false, listStyle(l))}
  <div class="grp" style="margin-top:12px"><label for="pl-p">Who packs this list</label><select id="pl-p" class="field" data-change="packer" data-k="plist" data-id="${l.id}">${Object.entries(PEOPLE_ALL).map(([k, v]) => `<option value="${k}" ${l.packer === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
  ${l.kind === 'gear' ? `<div class="btns" style="margin-top:14px"><button class="btn alt" style="box-shadow:none" data-act="gearren" data-id="${l.id}">Rename list</button>${l.listKey === 'day' ? '' : `<button class="btn alt" style="box-shadow:none;color:var(--late-d)" data-act="geardel" data-id="${l.id}">Delete list</button>`}</div>` : ''}
  </div>${nav()}`;
}

// ---------- kids' view (v1.14): Emma and Alex see only their own packing lists ----------
function viewKidHome() {
  const t = T(), mine = [...S.packs].sort((a, b) => String(a.tripDate).localeCompare(String(b.tripDate)));
  const up = mine.filter(x => (x.tripEnd || x.tripDate || t) >= t), past = mine.filter(x => (x.tripEnd || x.tripDate || t) < t).reverse();
  const card = x => { const e = findEv(x.tripId), tr = { date: e?.date || x.tripDate, endDate: e ? tripEnd(e) : x.tripEnd }, n = packTotal(x), d = packDone(x);
    return `<button class="card" data-act="go" data-to="#/pack/${x.id}" style="flex-direction:column;align-items:stretch;gap:8px"><div style="display:flex;gap:12px;align-items:center"><span class="badge c-slate">${I.trip}</span><div class="ct"><div class="t">${esc(e?.title || x.tripTitle || 'Trip')}</div><div class="s">${tr.date ? esc(tripDates(tr, t)) : ''}</div></div>${tr.date ? `<span class="pill ${tr.date <= t && t <= tr.endDate ? 'p-ok' : 'p-soon'}">${esc(tripWhen(tr, t))}</span>` : ''}</div>
    <div style="display:flex;align-items:center;gap:10px"><div class="hbar" style="flex:1"><span style="width:${n ? Math.round(d / n * 100) : 0}%;background:var(--gum-d)"></span></div><span class="hint" style="font-weight:700;color:var(--ink)">${d}/${n} packed</span></div></button>`; };
  return `<div class="wrap" style="padding-bottom:40px">
  <div class="top"><div><div class="sub">TaskForce</div><h1>Hi ${esc(S.me.name)} 👋</h1></div><button class="chip" data-act="signout">Sign out</button></div>
  <div class="lab">My packing</div>
  ${up.length ? `<div class="list">${up.map(card).join('')}</div>` : `<div class="empty">No packing lists yet. When you're added to a trip, your list shows up here.</div>`}
  ${past.length ? `<div class="lab">Past trips</div><div class="list" style="opacity:.75">${past.map(card).join('')}</div>` : ''}
  <div class="hint" style="margin:18px 6px;text-align:center">Tick things off as you pack. Add anything that's missing, and tap “Save as my list” so it's there next time.</div>
  </div>`;
}
function kidTripIdeas(e) {
  const ideas = (e?.trip?.ideas || []).filter(x => x.text);
  if (!ideas.length) return '';
  return `<div class="lab">What we're planning</div><div class="box">${ideas.map(x => `<div class="row"><span class="badge sm c-slate" style="font-size:11px;font-weight:800">${esc((IDEA_KINDS.find(k => k[0] === x.kind)?.[1] || 'Idea').slice(0, 3))}</span><div style="flex:1"><div class="rt" style="${x.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(x.text)}</div>${x.note ? `<div class="rs">${esc(x.note)}</div>` : ''}</div></div>`).join('')}</div>`;
}
let kidTripSubs = {};
function startKid(me) {
  S.events = []; S.packs = []; S.packlists = []; kidTripSubs = {};
  let first = true;
  const syncTrips = () => {
    for (const tid of new Set(S.packs.map(x => x.tripId).filter(Boolean))) if (!kidTripSubs[tid]) {
      kidTripSubs[tid] = store.onOne('events', tid, ev => { S.events = S.events.filter(x => x.id !== tid).concat(ev ? [ev] : []); if (S.loaded) rerender(); });
      unsubs.push(kidTripSubs[tid]);
    }
  };
  unsubs.push(store.onWhere('packs', 'listKey', me.key, list => { S.packs = list; syncTrips(); if (first) { first = false; S.loaded = true; render(); } else rerender(); }));
  unsubs.push(store.onWhere('packlists', 'listKey', me.key, list => { S.packlists = list; }));
  render();
}

// ---------- trip flights, insurance and documents (v1.23) ----------
// Kept in their own "tripinfo" collection (adults only), so the kids' logins never see
// booking references or policy numbers. Boarding passes / policy PDFs live in "tripfiles".
const INS_TYPES = { card: 'Credit card complimentary', paid: 'Paid policy', none: 'Not needed for this trip' };
const tinfo = tid => S.tripinfo.find(x => x.id === tid) || { id: tid };
const legsOf = tid => [...(tinfo(tid).legs || [])].sort((a, b) => ((a.depDate || '') + (a.depTime || '')).localeCompare((b.depDate || '') + (b.depTime || '')));
const insMissing = e => !isDay(e) && !tinfo(e.id).insurance?.type;
async function saveInfo(tid, patch) { await store.saveDoc('tripinfo', tid, patch); }
const telLink = n => n ? `<a href="tel:${esc(String(n).replace(/[^\d+]/g, ''))}" class="tel">${I.bell ? '📞 ' : ''}${esc(n)}</a>` : '';
const webLink = u => u ? `<a href="${esc(/^https?:/i.test(u) ? u : 'https://' + u)}" target="_blank" rel="noopener" class="tel">🌐 ${esc(u.replace(/^https?:\/\//i, '').slice(0, 40))}</a>` : '';
const fileChips = (tid, list, forKey) => `<div class="filechips">${(list || []).map(f => `<span class="fchip"><button data-act="tfopen" data-fid="${f.id}" data-name="${esc(f.name)}">${f.type === 'application/pdf' ? '📄' : '🖼️'} ${esc(f.name.length > 22 ? f.name.slice(0, 20) + '…' : f.name)}</button><button class="fx" data-act="tfdel" data-id="${tid}" data-for="${forKey}" data-fid="${f.id}" aria-label="Remove ${esc(f.name)}">×</button></span>`).join('')}
  <label class="fchip add">📎 ${forKey === 'ins' ? 'Attach certificate of currency / policy' : forKey === 'pp' ? 'Add photo page' : forKey.startsWith('bk:') ? 'Attach ticket / voucher' : 'Add boarding pass'}<input type="file" accept="image/*,application/pdf" data-change="tfile" data-id="${tid}" data-for="${forKey}" hidden></label></div>`;

function flightSection(e) {
  const t = T(), legs = legsOf(e.id);
  const row = l => { const arrNext = l.arrDate && l.depDate && l.arrDate !== l.depDate;
    return `<div class="leg"><button class="legmain" data-act="legedit" data-id="${e.id}" data-lid="${l.id}">
      <div class="rt">✈️ ${esc([l.airline, l.flightNo].filter(Boolean).join(' ') || 'Flight')}${l.from || l.to ? ` · ${esc(l.from || '?')} → ${esc(l.to || '?')}` : ''}</div>
      <div class="rs">${l.depDate ? esc(L.niceDate(l.depDate, t)) : 'Date not set'}${l.depTime ? ' · ' + esc(time12(l.depTime)) : ''}${l.arrTime ? ` → ${esc(time12(l.arrTime))}${arrNext ? ` (${esc(L.shortDate(l.arrDate, t))})` : ''}` : ''}</div>
      ${l.ref || l.notes ? `<div class="rs">${esc([l.ref ? 'Ref ' + l.ref : '', l.notes].filter(Boolean).join(' · '))}</div>` : ''}</button>
      ${fileChips(e.id, l.files, 'leg:' + l.id)}</div>`; };
  return `<div class="lab">Flights ${legs.length ? `<span>${legs.length}</span>` : ''}</div>
  <div class="box">${legs.map(row).join('')}<button class="row" data-act="legedit" data-id="${e.id}" style="color:var(--terra-d);font-weight:700">+ Add flight</button></div>`;
}

function insuranceSection(e) {
  const ins = tinfo(e.id).insurance || {};
  if (!ins.type) return `<div class="lab">Travel insurance <span class="req">required</span></div>
  <div class="box insmissing"><div class="row" style="flex-direction:column;align-items:stretch;gap:10px"><div class="rt">⚠️ No travel insurance added yet</div><div class="rs">Add how you're covered and the emergency number, so it's on hand if something goes wrong.</div>
  <div class="chips" style="flex-wrap:wrap;margin:0"><button class="chip" data-act="insedit" data-id="${e.id}" data-v="card">💳 Credit card cover</button><button class="chip" data-act="insedit" data-id="${e.id}" data-v="paid">🧾 Paid policy</button><button class="chip" data-act="insnone" data-id="${e.id}">Not needed</button></div></div></div>`;
  if (ins.type === 'none') return `<div class="lab">Travel insurance</div><div class="box"><div class="row"><div style="flex:1"><div class="rt">Not needed for this trip</div>${ins.notes ? `<div class="rs">${esc(ins.notes)}</div>` : ''}</div><button class="chip" data-act="insedit" data-id="${e.id}" data-v="card">Add cover</button></div></div>`;
  const who = (ins.who || []).map(k => PEOPLE_ALL[k]).filter(Boolean).join(', ');
  return `<div class="lab">Travel insurance <button data-act="insedit" data-id="${e.id}">Edit</button></div>
  <div class="box"><div class="row" style="flex-direction:column;align-items:stretch;gap:6px">
    <div class="rt">${ins.type === 'card' ? '💳' : '🧾'} ${esc(INS_TYPES[ins.type])}</div>
    <div class="rs">${esc([ins.insurer, ins.type === 'card' ? ins.card : '', ins.policy ? (ins.type === 'card' ? 'Cert/ref ' : 'Policy ') + ins.policy : ''].filter(Boolean).join(' · ') || 'Add the insurer and policy details')}</div>
    ${ins.emergency ? `<div><span class="hint">Emergency assistance (24/7)</span><br>${telLink(ins.emergency)}</div>` : '<div class="rs" style="color:var(--late-d)">Add the emergency assistance number</div>'}
    ${ins.claims ? `<div><span class="hint">Claims</span><br>${/@/.test(ins.claims) ? `<a class="tel" href="mailto:${esc(ins.claims)}">✉️ ${esc(ins.claims)}</a>` : telLink(ins.claims)}</div>` : ''}
    ${ins.website ? `<div>${webLink(ins.website)}</div>` : ''}
    ${who ? `<div class="rs">Covers: ${esc(who)}</div>` : ''}
    ${ins.cost ? `<div class="rs">Cost ${money(ins.cost)}</div>` : ''}
    ${ins.notes ? `<div class="rs">${esc(ins.notes)}</div>` : ''}
    ${fileChips(e.id, ins.files, 'ins')}
  </div></div>`;
}

function legSheet(sh) {
  const l = sh.leg;
  const f = (k, label, attrs = '') => `<div class="grp" style="flex:1"><label for="lg-${k}">${label}</label><input id="lg-${k}" class="field" value="${esc(l[k] || '')}" ${attrs}></div>`;
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Flight" data-stop>
  <div class="grab"></div><h2>${sh.lid ? 'Edit flight' : 'Add flight'}</h2>
  <div class="inline">${f('airline', 'Airline', 'maxlength="40" placeholder="e.g. Qantas"')}${f('flightNo', 'Flight no.', 'maxlength="12" placeholder="e.g. QF1" autocapitalize="characters"')}</div>
  <div class="inline">${f('from', 'From', 'maxlength="30" placeholder="e.g. SYD"')}${f('to', 'To', 'maxlength="30" placeholder="e.g. SIN"')}</div>
  <div class="inline">${f('depDate', 'Departs', 'type="date"')}${f('depTime', 'Time', 'type="time"')}</div>
  <div class="inline">${f('arrDate', 'Arrives', 'type="date"')}${f('arrTime', 'Time', 'type="time"')}</div>
  <div class="inline">${f('ref', 'Booking ref', 'maxlength="20" autocapitalize="characters"')}</div>
  <div class="grp"><label for="lg-notes">Notes</label><textarea id="lg-notes" class="field" maxlength="300" style="min-height:70px" placeholder="Seats, baggage, terminal…">${esc(l.notes || '')}</textarea></div>
  <div class="hint">Add boarding passes from the flight on the trip page (📎).</div>
  <div class="btns">${sh.lid ? '<button class="btn alt" data-act="legdel" style="color:var(--late-d)">Delete</button>' : '<button class="btn alt" data-act="closesheet">Cancel</button>'}<button class="btn terra" style="flex:2" data-act="dolegsave">Save</button></div></div></div>`;
}
function syncLegSheet() { if (S.sheet?.type !== 'leg') return; for (const k of ['airline', 'flightNo', 'from', 'to', 'depDate', 'depTime', 'arrDate', 'arrTime', 'ref', 'notes']) { const el = document.getElementById('lg-' + k); if (el) S.sheet.leg[k] = el.value.trim(); } }

function insSheet(sh) {
  const i = sh.ins, card = i.type === 'card';
  const f = (k, label, attrs = '') => `<div class="grp"><label for="in-${k}">${label}</label><input id="in-${k}" class="field" value="${esc(i[k] ?? '')}" ${attrs}></div>`;
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Travel insurance" data-stop>
  <div class="grab"></div><h2>Travel insurance</h2>
  <div class="seg"><button class="${card ? 'on' : ''}" data-act="instype" data-v="card">💳 Credit card</button><button class="${i.type === 'paid' ? 'on' : ''}" data-act="instype" data-v="paid">🧾 Paid policy</button></div>
  ${card ? f('card', 'Which card', 'maxlength="40" placeholder="e.g. ANZ Black Visa (not the card number)"') : ''}
  ${f('insurer', 'Insurer', `maxlength="50" placeholder="${card ? 'e.g. Allianz (card cover)' : 'e.g. Cover-More'}"`)}
  ${f('policy', card ? 'Certificate / reference no.' : 'Policy number', 'maxlength="40"')}
  ${f('emergency', 'Emergency assistance phone (24/7)', 'type="tel" maxlength="30" placeholder="+61 2 …"')}
  ${f('claims', 'Claims phone or email', 'maxlength="60"')}
  ${f('website', 'Website', 'maxlength="100" autocapitalize="off" placeholder="e.g. allianz.com.au"')}
  ${!card ? f('cost', 'Cost ($)', 'type="number" min="0" step="1"') : ''}
  <div class="grp"><span class="l">Who's covered</span><div class="chips" style="flex-wrap:wrap">${FAMILY.map(([k, n]) => `<button type="button" class="chip ${(i.who || []).includes(k) ? 'on' : ''}" data-act="inswho" data-k="${k}">${n}</button>`).join('')}</div></div>
  <div class="grp"><label for="in-notes">${card ? 'Conditions' : 'Notes'}</label><textarea id="in-notes" class="field" maxlength="400" style="min-height:70px" placeholder="${card ? 'e.g. Flights must be paid on the card; activate cover online before leaving' : 'Excess, what’s covered…'}">${esc(i.notes || '')}</textarea></div>
  <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="doinssave">Save</button></div></div></div>`;
}
function syncInsSheet() { if (S.sheet?.type !== 'ins') return; for (const k of ['card', 'insurer', 'policy', 'emergency', 'claims', 'website', 'cost', 'notes']) { const el = document.getElementById('in-' + k); if (el) S.sheet.ins[k] = el.value.trim(); } }

async function readFileAsDataURL(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }); }
async function openTripFile(fid, name) {
  try {
    const f = await store.getOne('tripfiles', fid); if (!f?.data) throw new Error('File not found');
    if ((f.type || '').startsWith('image/')) {
      // Full-screen viewer inside the app: handy for showing a boarding pass at the gate.
      const v = document.createElement('div'); v.className = 'viewer'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', f.name || 'File');
      v.innerHTML = `<img src="${f.data}" alt="${esc(f.name || '')}"><button class="vclose" aria-label="Close">×</button><a class="vsave" href="${f.data}" download="${esc(f.name || 'file.jpg')}">Save</a>`;
      v.addEventListener('click', ev => { if (!ev.target.closest('.vsave')) v.remove(); });
      document.body.appendChild(v); return;
    }
    // PDFs: hand to the phone's PDF viewer.
    const bin = atob(f.data.split(',')[1]), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([arr], { type: f.type || 'application/pdf' }));
    const a = document.createElement('a'); a.href = url; a.download = name || f.name || 'file.pdf'; document.body.appendChild(a); a.click(); a.remove();
    toast('Opening…', 'If it doesn’t open, check your downloads');
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  } catch (err) { toast('Couldn’t open the file', err.message); }
}

// ---------- passports (v1.23) ----------
const ppOf = k => S.passports.find(x => x.id === k) || { id: k };
const monthsBetween = (a, b) => (Date.parse(b) - Date.parse(a)) / (864e5 * 30.44);
const ppStatus = (pp, t) => { if (!pp.expiry) return { cls: 'warn', txt: 'No details' }; const m = monthsBetween(t, pp.expiry);
  return m < 0 ? { cls: 'bad', txt: 'Expired' } : m < 6 ? { cls: 'bad', txt: `Expires in ${Math.max(1, Math.round(m))} mth` } : m < 9 ? { cls: 'warn', txt: `Expires in ${Math.round(m)} mths` } : { cls: 'ok', txt: `Valid to ${L.shortDate(pp.expiry, t)}` }; };
const SL_KEYS = { sl: ['shaun', 'lyndsey'], brooke: ['brooke'], emma: ['emma'], alex: ['alex'] };
const isOverseas = e => { const i = tinfo(e.id); return i.overseas != null ? !!i.overseas : (e.trip?.countries || []).some(c => c !== 'AU') || tripPacks(e.id).some(x => x.scope?.intl); };
const travellers = e => { const i = tinfo(e.id); if (i.who?.length) return i.who; const fromPacks = [...new Set(tripPacks(e.id).flatMap(x => SL_KEYS[x.listKey] || []))]; return fromPacks.length ? fromPacks : ['shaun', 'lyndsey']; };
// Problems for a trip: missing passport, or it expires within 6 months after the return date.
const ppProblems = e => { if (isDay(e) || !isOverseas(e)) return []; const back = tripEnd(e);
  return travellers(e).map(k => { const pp = ppOf(k), n = PEOPLE_ALL[k];
    if (!pp.expiry) return { k, msg: `${n}: no passport details` };
    const after = monthsBetween(back, pp.expiry);
    if (after < 6) return { k, msg: `${n}: passport expires ${L.niceDate(pp.expiry, T())}${after < 0 ? ', before you get back' : ', less than 6 months after you get back'}` };
    return null; }).filter(Boolean); };

// A passport with an expiry gets a linked one-off to-do: "Renew X's passport", due 9 months before
// it expires (time to apply, and still clear of the 6-month rule). Renewing updates or replaces it.
const ppTodo = k => S.jobs.find(j => j.passportFor === k);
async function syncPassportTodo(k, pp) {
  if (!pp.expiry) return null;
  const t = T(), dueRaw = L.addMonths(pp.expiry, -9), due = dueRaw < t ? t : dueRaw, name = `Renew ${PEOPLE_ALL[k]}'s passport`;
  const cur = ppTodo(k);
  if (cur) { if (cur.nextDue !== due || cur.ppExpiry !== pp.expiry) await store.saveJob(cur.id, { nextDue: due, ppExpiry: pp.expiry, name, notify: null }); return cur.id; }
  const done = S.doneJobs.find(j => j.passportFor === k && j.ppExpiry === pp.expiry);
  if (done) return done.id; // already renewed for this expiry
  return store.saveJob(null, { name, type: 'job', category: 'house', once: true, every: 1, unit: 'weeks', countFrom: 'fixed', onDay: null, nextDue: due, lastDone: null,
    remindWhen: '1w', remindAgain: '3d', remindTime: S.settings.defaultTime || '18:00', assignee: 'either', important: true, passportFor: k, ppExpiry: pp.expiry,
    notes: `Passport expires ${L.niceDate(pp.expiry, t)}. Many countries need 6 months left on it when you travel.`,
    steps: ['Start the renewal application online (passports.gov.au)', 'Get new passport photos', 'Lodge it at Australia Post with the old passport', 'Enter the new number and expiry in TaskForce (Trips › Passports)'].map(text => ({ text, done: false })),
    createdBy: S.me.key, createdAt: nowIso() });
}

function passportSection(e) {
  const t = T(), over = isOverseas(e);
  const toggle = `<div class="row"><span class="rt" style="flex:1">Overseas trip</span><button class="switch ${over ? 'on' : ''}" data-act="tripover" data-id="${e.id}" aria-label="Overseas trip" aria-pressed="${over}"><i></i></button></div>`;
  if (!over) return `<div class="box" style="margin-top:14px">${toggle}</div>`;
  const who = travellers(e), probs = ppProblems(e);
  return `<div class="lab">Passports <button data-act="go" data-to="#/passports">Manage</button></div>
  <div class="box">${toggle}
  <div class="row" style="flex-direction:column;align-items:stretch;gap:8px"><span class="hint">Who's travelling</span><div class="chips" style="flex-wrap:wrap;margin:0">${FAMILY.map(([k, n]) => `<button class="chip ${who.includes(k) ? 'on' : ''}" data-act="tripwho" data-id="${e.id}" data-k="${k}">${n}</button>`).join('')}</div></div>
  ${who.map(k => { const pp = ppOf(k), back = tripEnd(e), after = pp.expiry ? monthsBetween(back, pp.expiry) : null, bad = after == null || after < 6;
    return `<button class="row" data-act="ppedit" data-k="${k}"><div style="flex:1"><div class="rt">${esc(PEOPLE_ALL[k])}</div><div class="rs">${pp.expiry ? `Expires ${esc(L.niceDate(pp.expiry, t))}` : 'No passport details yet'}</div>${permitRows(k, t, false)}</div><span class="pill ${bad ? 'p-late' : 'p-ok'}">${after == null ? 'Add' : after < 0 ? 'Expired by then' : after < 6 ? '< 6 months' : 'OK'}</span></button>`; }).join('')}
  <div class="row"><div class="hint">🛃 Visas / ESTA: add them on the Passports page. Waivers don't apply to every country.</div></div>
  ${probs.length ? `<div class="row ppwarn"><div>⚠️ Many countries need at least 6 months left on a passport after you travel. Check before booking.<br>${probs.map(p => '• ' + esc(p.msg)).join('<br>')}</div></div>` : ''}
  </div>`;
}

function viewPassports() {
  const t = T();
  return `<div class="wrap"><div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button><div style="flex:1;margin-left:12px"><div class="sub">Family travel documents</div><h1 style="font-size:26px">Passports</h1></div></div>
  <div class="hint" style="margin:0 6px 10px">Only you and Lyndsey can see these. Trips check them against the 6-month rule. Saving an expiry date adds a “Renew passport” to-do, due 9 months before it expires.</div>
  <div class="list">${FAMILY.map(([k, n]) => { const pp = ppOf(k), st = ppStatus(pp, t);
    return `<div class="card" style="flex-direction:column;align-items:stretch;gap:8px"><div style="display:flex;align-items:center;gap:12px;cursor:pointer" data-act="ppedit" data-k="${k}" role="button" aria-label="Edit ${esc(n)}'s passport"><span class="badge c-slate">🛂</span><div class="ct"><div class="t">${esc(n)}</div><div class="s">${pp.number ? `No. ${esc(pp.number)}${pp.country ? ' · ' + esc(pp.country) : ''}` : 'Tap to add passport details'}${pp.expiry ? ` · expires ${esc(L.niceDate(pp.expiry, t))}` : ''}</div></div><span class="pill p-${st.cls === 'ok' ? 'ok' : st.cls === 'bad' ? 'late' : 'soon'}">${esc(st.txt)}</span></div>
    ${ppTodo(k) ? `<button class="row pplink" data-act="go" data-to="#/job/${ppTodo(k).id}">🔁 To-do: ${esc(ppTodo(k).name)} · due ${esc(L.niceDate(ppTodo(k).nextDue, t))}</button>` : ''}
    ${permitRows(k, t, true)}
    <div style="display:flex;gap:8px;align-items:flex-start">${fileChips('pp:' + k, pp.files, 'pp')}<div style="margin-left:auto;flex:none;display:flex;gap:6px"><button class="chip" data-act="permitedit" data-k="${k}">+ Visa / ESTA</button><button class="chip" data-act="ppedit" data-k="${k}">Edit</button></div></div></div>`; }).join('')}</div>
  <div class="hint" style="margin:10px 6px">🛃 Visa waivers (ESTA, eTA, NZeTA and similar) don't apply to every country or every passport. Always check entry rules for each country on the trip.</div>
  </div>${nav()}`;
}
const PERMIT_TYPES = ['Visa', 'ESTA (USA)', 'eTA (Canada)', 'NZeTA', 'ETA', 'Arrival card', 'Other'];
const permitTxt = (x, t) => `${x.type || 'Permit'}${x.country ? ' · ' + x.country : ''}${x.expiry ? ' · to ' + L.shortDate(x.expiry, t) : ''}`;
function permitRows(k, t, edit) {
  const list = ppOf(k).permits || [];
  return list.map((x, i) => { const bad = x.expiry && x.expiry < t;
    return edit ? `<button class="row pplink" data-act="permitedit" data-k="${k}" data-i="${i}">🛃 ${esc(permitTxt(x, t))}${bad ? ' <span class="pill p-late">Expired</span>' : ''}</button>`
      : `<div class="rs">🛃 ${esc(permitTxt(x, t))}${bad ? ' · expired' : ''}</div>`; }).join('');
}
function permitSheet(sh) {
  const x = sh.x;
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Visa or entry permit" data-stop><div class="grab"></div><h2>${esc(PEOPLE_ALL[sh.k])} · visa / entry permit</h2>
  <div class="hint ppwarn" style="margin-top:6px;padding:10px 12px;border-radius:12px">Visa waivers like ESTA, eTA or NZeTA only apply to some countries and some passports. Check the official government site for each country you're going to.</div>
  <div class="inline"><div class="grp"><label for="pm-type">Type</label><select id="pm-type" class="field">${PERMIT_TYPES.map(o => `<option ${x.type === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div><div class="grp"><label for="pm-country">Country</label><input id="pm-country" class="field" value="${esc(x.country || '')}" maxlength="30" placeholder="e.g. USA"></div></div>
  <div class="inline"><div class="grp"><label for="pm-number">Number</label><input id="pm-number" class="field" value="${esc(x.number || '')}" maxlength="30" autocapitalize="characters"></div><div class="grp"><label for="pm-expiry">Valid until</label><input id="pm-expiry" class="field" type="date" value="${esc(x.expiry || '')}"></div></div>
  <div class="grp"><label for="pm-notes">Notes</label><input id="pm-notes" class="field" value="${esc(x.notes || '')}" maxlength="120" placeholder="e.g. Multiple entry, 90 days per visit"></div>
  <div class="btns">${sh.i != null ? '<button class="btn alt" data-act="permitdel" style="color:var(--late-d)">Delete</button>' : '<button class="btn alt" data-act="closesheet">Cancel</button>'}<button class="btn terra" style="flex:2" data-act="dopermitsave">Save</button></div></div></div>`;
}
function ppSheet(sh) {
  const p = sh.pp;
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Passport" data-stop>
  <div class="grab"></div><h2>${esc(PEOPLE_ALL[sh.k])}'s passport</h2>
  <div class="grp"><label for="pp-number">Passport number</label><input id="pp-number" class="field" value="${esc(p.number || '')}" maxlength="20" autocapitalize="characters"></div>
  <div class="inline"><div class="grp"><label for="pp-country">Country</label><input id="pp-country" class="field" value="${esc(p.country || 'Australia')}" maxlength="30"></div><div class="grp"><label for="pp-expiry">Expiry date</label><input id="pp-expiry" class="field" type="date" value="${esc(p.expiry || '')}"></div></div>
  <div class="grp"><label for="pp-notes">Notes</label><input id="pp-notes" class="field" value="${esc(p.notes || '')}" maxlength="120" placeholder="e.g. Name exactly as on passport"></div>
  <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="doppsave">Save</button></div></div></div>`;
}

// ---------- trip itinerary: bookings + day by day (v1.24) ----------
const BK = {
  flight: { ic: '✈️', label: 'Flight', name: 'Airline', start: 'Departs', end: 'Arrives', from: 'From', to: 'To' },
  car: { ic: '🚗', label: 'Car hire', name: 'Company', start: 'Pick up', end: 'Drop off', from: 'Pick-up place', to: 'Drop-off place' },
  stay: { ic: '🏨', label: 'Stay', name: 'Hotel / place', start: 'Check in', end: 'Check out', from: 'Address / area' },
  tickets: { ic: '🎢', label: 'Attractions', name: 'What', hint: 'Theme park, tour, show, museum…', start: 'Date', end: 'Until (optional)', from: 'Where', qty: true },
  cruise: { ic: '🚢', label: 'Cruise', name: 'Cruise line / ship', start: 'Departs', end: 'Returns', from: 'From port', to: 'To port' },
  food: { ic: '🍽️', label: 'Restaurant', name: 'Restaurant', start: 'Booked for', from: 'Where' },
  transfer: { ic: '🚆', label: 'Transfer', name: 'Company / service', start: 'Departs', end: 'Arrives', from: 'From', to: 'To' },
  other: { ic: '📌', label: 'Other', name: 'What', start: 'Starts', end: 'Ends (optional)', from: 'Where' }
};
const BK_STATUS = { tobook: ['To book', 'p-late'], booked: ['Booked', 'p-soon'], deposit: ['Deposit paid', 'p-soon'], paid: ['Paid', 'p-ok'] };
const CURRENCIES = ['AUD', 'USD', 'EUR', 'GBP', 'NZD', 'SGD', 'JPY', 'PHP', 'THB', 'IDR', 'CAD', 'Other'];
const legToBk = l => ({ id: l.id, kind: 'flight', name: l.airline || '', flightNo: l.flightNo || '', from: l.from || '', to: l.to || '', start: l.depDate || '', startTime: l.depTime || '', end: l.arrDate || l.depDate || '', endTime: l.arrTime || '', ref: l.ref || '', notes: l.notes || '', files: l.files || [], status: 'booked', currency: 'AUD' });
// Older trips kept flights as "legs"; they show here as bookings and are converted on the next save.
const bookingsOf = tid => { const i = tinfo(tid); return [...(i.bookings || []), ...(i.legs || []).map(legToBk)]; };
const bkSort = (a, b) => ((a.start || '9') + (a.startTime || '99')).localeCompare((b.start || '9') + (b.startTime || '99'));
async function saveBookings(tid, list) { await saveInfo(tid, { bookings: list, legs: [] }); const e = findEv(tid); if (e) await syncKidItin(e); }
const bkTitle = b => b.kind === 'flight' ? [b.name, b.flightNo].filter(Boolean).join(' ') + (b.from || b.to ? ` · ${b.from || '?'} → ${b.to || '?'}` : '') : (b.name || BK[b.kind]?.label || 'Booking') + (b.kind === 'tickets' && b.qty ? ` × ${b.qty}` : '');
const fmtMoney = (n, cur) => { if (n == null || n === '' || isNaN(n)) return ''; const v = Number(n); const s = v.toLocaleString('en-AU', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); return cur === 'AUD' || !cur ? '$' + s : `${cur} ${s}`; };
const bkAud = b => b.currency === 'AUD' || !b.currency ? Number(b.cost) || 0 : Number(b.aud) || 0;
// Balance left in AUD: AUD bookings as entered; other currencies scaled by the ≈ AUD rate you gave for the full cost.
const bkBalAud = b => { const bal = Number(b.balance) || 0; if (b.currency === 'AUD' || !b.currency) return bal; return Number(b.cost) && Number(b.aud) ? bal * Number(b.aud) / Number(b.cost) : 0; };
const bkOwing = b => b.status === 'paid' || b.status === 'tobook' ? 0 : b.status === 'deposit' ? bkBalAud(b) : bkAud(b);
const bkWhen = (b, t) => { const s = b.start ? L.shortDate(b.start, t) + (b.startTime ? ' ' + time12(b.startTime) : '') : 'No date';
  const e = b.end && (b.end !== b.start || (b.endTime && b.endTime !== b.startTime)) ? ` → ${b.end !== b.start ? L.shortDate(b.end, t) + ' ' : ''}${b.endTime ? time12(b.endTime) : ''}` : '';
  const nights = (b.kind === 'stay' || b.kind === 'cruise') && b.start && b.end && b.end > b.start ? ` · ${L.daysBetween(b.start, b.end)} night${L.daysBetween(b.start, b.end) > 1 ? 's' : ''}` : '';
  return s + e + nights; };

const bagTxt = b => [b.checkedBag && `${b.checkedBag} checked`, b.cabinBag && `${b.cabinBag} cabin`].filter(Boolean).join(' · ');
function baggageSection(e) {
  const fl = bookingsOf(e.id).filter(b => b.kind === 'flight').sort(bkSort);
  if (!fl.length) return '';
  return `<div class="lab">🧳 Baggage allowance</div><div class="box">${fl.map(b => `<div class="row"><div style="flex:1;min-width:0"><div class="rt" style="font-size:14px">${esc([b.flightNo || b.name, b.from && b.to ? b.from + ' → ' + b.to : ''].filter(Boolean).join(' · '))}</div><div class="rs">${b.start ? esc(L.shortDate(b.start, T())) + ' · ' : ''}${esc(b.cabinClass || '')}${b.pax ? ' · ' + esc(b.pax) : ''}</div></div><div class="bag">${b.checkedBag ? `<span>🧳 ${esc(b.checkedBag)}</span>` : ''}${b.cabinBag ? `<span>🎒 ${esc(b.cabinBag)}</span>` : ''}${!b.checkedBag && !b.cabinBag ? `<button class="chip" data-act="bkedit" data-id="${e.id}" data-bid="${b.id}">Add</button>` : ''}</div></div>`).join('')}
  <div class="hint" style="padding:8px 14px 12px">Per person. 🧳 checked · 🎒 cabin. Check the airline site for size limits.</div></div>`;
}

function bookingsView(e) {
  const t = T(), all = bookingsOf(e.id).sort(bkSort), f = S.bkview || 'date';
  const total = all.reduce((a, b) => a + bkAud(b), 0), owing = all.reduce((a, b) => a + bkOwing(b), 0), toBook = all.filter(b => b.status === 'tobook').length;
  const card = b => { const st = BK_STATUS[b.status || 'booked'];
    return `<div class="bk"><button class="bkmain" data-act="bkedit" data-id="${e.id}" data-bid="${b.id}"><span class="bkic">${BK[b.kind]?.ic || '📌'}</span>
      <div style="flex:1;min-width:0"><div class="rt">${esc(bkTitle(b))}</div><div class="rs">${esc(bkWhen(b, t))}</div>
      ${b.from && b.kind !== 'flight' ? `<div class="rs">${esc(b.from)}${b.to ? ' → ' + esc(b.to) : ''}</div>` : ''}
      ${b.kind === 'flight' && (b.cabinClass || bagTxt(b) || b.depTerminal) ? `<div class="rs">${esc([b.cabinClass, bagTxt(b), b.depTerminal && 'Terminal ' + b.depTerminal].filter(Boolean).join(' · '))}</div>` : ''}${b.pax ? `<div class="rs">👥 ${esc(b.pax)}</div>` : ''}
      ${b.ref ? `<div class="rs">Ref ${esc(b.ref)}</div>` : ''}${b.notes ? `<div class="rs">${esc(b.notes)}</div>` : ''}</div>
      <div class="bkr"><span class="pill ${st[1]}">${st[0]}</span>${b.cost ? `<span class="bkcost">${esc(fmtMoney(b.cost, b.currency))}</span>${b.currency && b.currency !== 'AUD' && b.aud ? `<span class="hint">≈ $${Number(b.aud).toLocaleString('en-AU')}</span>` : ''}` : ''}</div></button>
      ${b.status === 'deposit' && (b.balance || b.balanceDue) ? `<div class="bkdue">Balance ${esc(fmtMoney(b.balance, b.currency))}${b.balanceDue ? ' due ' + esc(L.niceDate(b.balanceDue, t)) : ''}</div>` : ''}
      ${fileChips(e.id, b.files, 'bk:' + b.id)}</div>`; };
  let body;
  if (!all.length) body = `<div class="empty">No bookings yet. Tap + to add flights, car hire, stays, tickets, cruises and more.</div>`;
  else if (f === 'type') body = Object.keys(BK).map(k => { const l = all.filter(b => b.kind === k); return l.length ? `<div class="lab">${BK[k].ic} ${BK[k].label} <span>${l.length}</span></div><div class="box">${l.map(card).join('')}</div>` : ''; }).join('');
  else if (f === 'unpaid') { const l = all.filter(b => b.status !== 'paid'); body = l.length ? `<div class="box" style="margin-top:8px">${l.map(card).join('')}</div>` : '<div class="empty">Everything is paid. 🎉</div>'; }
  else body = `<div class="box" style="margin-top:8px">${all.map(card).join('')}</div>`;
  return `<div class="minis" style="margin-top:12px"><div class="mini"><b>${all.length}</b><span>bookings</span></div><div class="mini"><b>${money(Math.round(total))}</b><span>≈ AUD total</span></div><div class="mini"><b style="color:${owing ? 'var(--late-d)' : 'var(--gum-d)'}">${money(Math.round(owing))}</b><span>still to pay${toBook ? ` · ${toBook} to book` : ''}</span></div></div>
  <div class="seg" style="margin-top:10px">${[['date', 'By date'], ['type', 'By type'], ['unpaid', 'Unpaid']].map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-act="bkview" data-v="${k}">${l}</button>`).join('')}</div>
  ${body}
  ${baggageSection(e)}
  <button class="chip" style="margin:12px 6px 0" data-act="bkimport" data-id="${e.id}">⤵ Import bookings</button>
  <div class="hint" style="margin:10px 6px">Costs in other currencies: add the ≈ AUD amount when you book, so totals add up.</div>`;
}

// Build the day-by-day plan from bookings. Used for the Days tab, the kids' view and (later) the PDF.
function buildDays(e, bookings, dayNotes = {}) {
  const items = {}, nights = {}, push = (d, x) => { if (d) (items[d] = items[d] || []).push(x); };
  for (const b of bookings) {
    const ic = BK[b.kind]?.ic || '📌', name = b.name || BK[b.kind]?.label;
    if (b.kind === 'flight') {
      push(b.start, { time: b.startTime, ic, text: `${[b.flightNo || b.name].filter(Boolean).join(' ')} ${b.from || ''} → ${b.to || ''}`.trim(), sub: [b.depTerminal && 'T' + b.depTerminal, b.endTime && `Arrive ${time12(b.endTime)}${b.end && b.end !== b.start ? ' (' + L.shortDate(b.end, T()) + ')' : ''}`, bagTxt(b) && '🧳 ' + bagTxt(b)].filter(Boolean).join(' · '), bid: b.id });
      if (b.end && b.end !== b.start) push(b.end, { time: b.endTime, ic: '🛬', text: `Arrive ${b.to || ''}`.trim(), sub: b.flightNo || '', bid: b.id });
    } else if (b.kind === 'stay' || b.kind === 'cruise') {
      push(b.start, { time: b.startTime, ic, text: `${b.kind === 'cruise' ? 'Board' : 'Check in'}: ${name}`, sub: b.from || '', bid: b.id });
      if (b.end && b.end !== b.start) push(b.end, { time: b.endTime, ic, text: `${b.kind === 'cruise' ? 'Disembark' : 'Check out'}: ${name}`, sub: b.to || '', bid: b.id });
      for (let d = b.start; b.end && d < b.end; d = L.addDays(d, 1)) nights[d] = b.kind === 'cruise' ? `On board · ${name}` : name;
    } else if (b.kind === 'car' || b.kind === 'transfer') {
      push(b.start, { time: b.startTime, ic, text: `${b.kind === 'car' ? 'Pick up' : ''} ${name}`.trim(), sub: [b.from, b.to].filter(Boolean).join(' → '), bid: b.id });
      if (b.kind === 'car' && b.end && b.end !== b.start) push(b.end, { time: b.endTime, ic, text: `Return ${name}`, sub: b.to || b.from || '', bid: b.id });
    } else {
      for (let d = b.start; d && d <= (b.end && b.end > b.start ? b.end : b.start); d = L.addDays(d, 1)) push(d, { time: d === b.start ? b.startTime : '', ic, text: name + (b.kind === 'tickets' && b.end && b.end > b.start ? ` (day ${L.daysBetween(b.start, d) + 1})` : ''), sub: b.from || '', bid: b.id });
    }
  }
  const dates = [e.date, tripEnd(e), ...Object.keys(items)].filter(Boolean).sort();
  const first = dates[0], last = dates[dates.length - 1], out = [];
  for (let d = first, n = 1; d <= last; d = L.addDays(d, 1), n++) out.push({ date: d, n: d >= e.date ? L.daysBetween(e.date, d) + 1 : 0, items: (items[d] || []).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')), night: nights[d] || '', last: d >= tripEnd(e), plan: dayNotes[d] || '' });
  return out;
}
function dayCard(day, e, opts = {}) {
  const t = T(), today = day.date === t;
  return `<div class="day ${today ? 'today' : ''}" id="day-${day.date}"><div class="dayh"><span>${day.n ? 'Day ' + day.n + ' · ' : ''}${esc(L.niceDate(day.date, t))}</span>${today ? '<span class="pill p-ok">Today</span>' : ''}</div>
  ${day.items.map(x => `<div class="tl"><span class="tlt">${x.time ? esc(time12(x.time)) : ''}</span><span class="tli">${x.ic}</span><div style="flex:1;min-width:0"><div class="rt" style="font-size:14px">${esc(x.text)}</div>${x.sub ? `<div class="rs">${esc(x.sub)}</div>` : ''}</div></div>`).join('')}
  ${day.plan ? `<div class="dplan">📝 ${esc(day.plan)}</div>` : ''}
  ${!opts.kid ? `<button class="dplanbtn" data-act="dayplan" data-id="${e.id}" data-d="${day.date}">${day.plan ? 'Edit plan' : '+ Add a plan for this day'}</button>` : ''}
  ${!day.last ? `<div class="night ${day.night ? '' : 'none'}">🌙 ${day.night ? 'Tonight: ' + esc(day.night) : 'No bed booked for tonight'}</div>` : ''}</div>`;
}
function daysView(e) {
  const info = tinfo(e.id), days = buildDays(e, bookingsOf(e.id), info.dayNotes || {}), t = T();
  const jump = days.length > 3 ? `<div class="chips daychips">${days.map(d => `<button class="chip ${d.date === t ? 'on' : ''}" data-act="dayjump" data-d="${d.date}">${d.n ? 'Day ' + d.n : L.shortDate(d.date, t)}</button>`).join('')}</div>` : '';
  return `${jump}${days.map(d => dayCard(d, e)).join('')}<div class="hint" style="margin:10px 6px">Built from your bookings. Add flights, stays and tickets in Bookings and they appear here.</div>`;
}
// Kid-safe copy on the trip itself (no refs, costs or notes) so Emma and Alex can see the itinerary.
async function syncKidItin(e) {
  const info = tinfo(e.id), days = buildDays(e, bookingsOf(e.id), info.dayNotes || {});
  const itin = days.map(d => ({ date: d.date, n: d.n, last: d.last, night: d.night, plan: d.plan, items: d.items.map(({ time, ic, text, sub }) => ({ time: time || '', ic, text, sub: sub || '' })) }));
  await saveTrip(e, { itin });
}
function kidItinerary(e) {
  const itin = e?.trip?.itin || [];
  if (!itin.length) return '';
  return `<div class="lab">Itinerary</div>${itin.map(d => dayCard(d, e, { kid: true })).join('')}`;
}

// Paste-in import (e.g. flights read from e-tickets). Takes JSON: a list of bookings, or {bookings:[…]}.
function parseImport(txt) {
  let d; try { d = JSON.parse(String(txt).trim().replace(/^TF:/, '')); } catch { return { err: "That doesn't look like an import code" }; }
  const list = Array.isArray(d) ? d : d?.bookings;
  if (!Array.isArray(list) || !list.length) return { err: 'No bookings found in it' };
  const keep = ['kind', 'status', 'currency', 'cost', 'aud', 'balance', 'balanceDue', 'paidWith', 'notes', ...BK_FIELDS], dt = /^\d{4}-\d{2}-\d{2}$/, tm = /^\d{2}:\d{2}$/;
  const out = [];
  for (const x of list) {
    if (!x || typeof x !== 'object' || !BK[x.kind]) return { err: 'Unknown booking type: ' + esc(String(x?.kind)) };
    const b = {}; for (const k of keep) if (x[k] != null && x[k] !== '') b[k] = typeof x[k] === 'number' ? x[k] : String(x[k]).slice(0, 400);
    for (const k of ['start', 'end', 'balanceDue']) if (b[k] && !dt.test(b[k])) return { err: 'Bad date: ' + esc(b[k]) };
    for (const k of ['startTime', 'endTime']) if (b[k] && !tm.test(b[k])) return { err: 'Bad time: ' + esc(b[k]) };
    for (const k of ['cost', 'aud', 'balance', 'qty']) if (b[k] != null) { b[k] = Number(b[k]); if (isNaN(b[k])) return { err: 'Bad number in ' + k }; }
    if (!BK_STATUS[b.status]) b.status = 'booked';
    if (!b.currency) b.currency = 'AUD';
    out.push(b);
  }
  return { list: out };
}
const bkKey = b => [b.kind, (b.flightNo || b.name || '').toUpperCase().replace(/\s/g, ''), b.start || ''].join('|');

function tripTabs(e) {
  const tab = S.ttab || 'Overview', tr = e.trip || {}, budget = Number(tr.budget) || 0;
  if (tab === 'Days') return daysView(e);
  if (tab === 'Bookings') return bookingsView(e) + `<button class="fab" data-act="bkedit" data-id="${e.id}" aria-label="Add booking">${I.plus}</button>`;
  if (tab === 'Ideas') return ideasBoard('trip', e);
  if (tab === 'Pack') return baggageSection(e) + tripPackSection(e);
  const booked = Math.round(bookingsOf(e.id).reduce((a, b) => a + bkAud(b), 0)), ideas = ideaCost(e), used = booked + ideas;
  return `${tripVideoCard(e)}${todayCard(e)}${alertsBox(e)}${budget || used ? `<div class="minis" style="margin-top:10px"><div class="mini"><b>${budget ? money(budget) : '–'}</b><span>Budget</span></div><div class="mini"><b>${money(used)}</b><span>Booked + ideas</span></div><div class="mini"><b style="color:${budget && used > budget ? 'var(--late-d)' : 'var(--gum-d)'}">${budget ? money(Math.abs(budget - used)) : '–'}</b><span>${budget && used > budget ? 'Over' : 'Left'}</span></div></div>
  <div class="hint" style="margin:6px 6px 0">Booked ≈ AUD ${money(booked)} · Ideas ${money(ideas)}</div>` : ''}
  ${isDay(e) ? '' : passportSection(e)}
  ${isDay(e) ? '' : insuranceSection(e)}
  <div class="lab">Notes</div>
  <div class="box"><textarea class="notes" placeholder="Things to remember, tips, money plan…" data-change="tnotes" data-id="${e.id}" aria-label="Trip notes">${esc(tr.notes || '')}</textarea></div>
  ${e.notes ? `<div class="hint" style="margin:8px 6px">Calendar note: ${esc(e.notes)}</div>` : ''}
  <button class="chip" style="margin:14px 6px 0" data-act="tripcopy" data-id="${e.id}">♻️ Reuse this trip</button>`;
}

function bkSheet(sh) {
  const b = sh.b, K = BK[b.kind] || BK.other, f = (k, label, attrs = '', flex = 1) => `<div class="grp" style="flex:${flex}"><label for="bk-${k}">${label}</label><input id="bk-${k}" class="field" value="${esc(b[k] ?? '')}" ${attrs}></div>`;
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Booking" data-stop>
  <div class="grab"></div><h2>${sh.bid ? 'Edit booking' : 'Add to itinerary'}</h2>
  <div class="bktypes">${Object.entries(BK).map(([k, v]) => `<button type="button" class="${b.kind === k ? 'on' : ''}" data-act="bktype" data-v="${k}"><span>${v.ic}</span>${v.label}</button>`).join('')}</div>
  <div class="inline">${f('name', K.name, `maxlength="60"${K.hint ? ` placeholder="${K.hint}"` : ''}`, 1.4)}${b.kind === 'flight' ? f('flightNo', 'Flight no.', 'maxlength="12" autocapitalize="characters"') : K.qty ? f('qty', 'How many', 'type="number" min="1" max="50"') : f('ref', 'Booking ref', 'maxlength="40" autocapitalize="characters"')}</div>
  ${K.from ? `<div class="inline">${f('from', K.from, 'maxlength="60"')}${K.to ? f('to', K.to, 'maxlength="60"') : ''}</div>` : ''}
  <div class="inline">${f('start', K.start, 'type="date"')}${f('startTime', 'Time', 'type="time"')}</div>
  ${K.end ? `<div class="inline">${f('end', K.end, `type="date"${b.start ? ` min="${esc(b.start)}"` : ''}`)}${f('endTime', 'Time', 'type="time"')}</div>` : ''}
  ${b.kind === 'flight' ? `<div class="inline">${f('depTerminal', 'Dep. terminal', 'maxlength="6"')}${f('cabinClass', 'Class', 'maxlength="20" placeholder="Economy"')}</div>
  <div class="lab" style="margin:6px 2px 0">🧳 Baggage allowance (per person)</div>
  <div class="inline">${f('checkedBag', 'Checked', 'maxlength="20" placeholder="e.g. 25 kg"')}${f('cabinBag', 'Cabin', 'maxlength="20" placeholder="e.g. 7 kg"')}</div>
  ${f('pax', 'Who', 'maxlength="80" placeholder="e.g. Everyone"')}` : ''}
  ${b.kind === 'flight' || K.qty ? `<div class="inline">${f('ref', 'Booking ref', 'maxlength="40" autocapitalize="characters"')}</div>` : ''}
  <div class="inline">${f('cost', 'Cost', 'type="number" min="0" step="0.01"')}<div class="grp" style="flex:.8"><label for="bk-currency">Currency</label><select id="bk-currency" class="field" data-change="bkcur">${CURRENCIES.map(c => `<option ${(b.currency || 'AUD') === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
  ${(b.currency || 'AUD') !== 'AUD' ? f('aud', '≈ AUD', 'type="number" min="0" step="0.01"') : ''}</div>
  <div class="seg">${Object.entries(BK_STATUS).map(([k, [l]]) => `<button type="button" class="${(b.status || 'booked') === k ? 'on' : ''}" data-act="bkstatus" data-v="${k}">${l.replace(' paid', '')}</button>`).join('')}</div>
  ${b.status === 'deposit' ? `<div class="inline">${f('balance', 'Balance to pay', 'type="number" min="0" step="0.01"')}${f('balanceDue', 'Due by', 'type="date"')}</div>` : ''}
  ${f('paidWith', 'Paid with', 'maxlength="40" placeholder="e.g. Bankwest card (not the number)"')}
  <div class="grp"><label for="bk-notes">Notes</label><textarea id="bk-notes" class="field" maxlength="400" style="min-height:64px" placeholder="Parking, baggage fees, what's included…">${esc(b.notes || '')}</textarea></div>
  <div class="hint">Add vouchers and e-tickets with 📎 on the booking once it's saved.</div>
  <div class="btns">${sh.bid ? '<button class="btn alt" data-act="bkdel" style="color:var(--late-d)">Delete</button>' : '<button class="btn alt" data-act="closesheet">Cancel</button>'}<button class="btn terra" style="flex:2" data-act="dobksave">Save</button></div></div></div>`;
}
const BK_FIELDS = ['depTerminal', 'cabinClass', 'checkedBag', 'cabinBag', 'pax', 'name', 'flightNo', 'qty', 'ref', 'from', 'to', 'start', 'startTime', 'end', 'endTime', 'cost', 'aud', 'balance', 'balanceDue', 'paidWith', 'notes'];
function syncBkSheet() { if (S.sheet?.type !== 'bk') return; for (const k of BK_FIELDS) { const el = document.getElementById('bk-' + k); if (el) S.sheet.b[k] = el.value.trim(); } const c = document.getElementById('bk-currency'); if (c) S.sheet.b.currency = c.value; }

// ---------- trip flags + needs attention (v1.25) ----------
const COUNTRIES = [['AU','Australia'],['NZ','New Zealand'],['SG','Singapore'],['PH','Philippines'],['ID','Indonesia (Bali)'],['TH','Thailand'],['MY','Malaysia'],['VN','Vietnam'],['KH','Cambodia'],['LA','Laos'],['MM','Myanmar'],['JP','Japan'],['KR','South Korea'],['CN','China'],['HK','Hong Kong'],['MO','Macau'],['TW','Taiwan'],['IN','India'],['LK','Sri Lanka'],['MV','Maldives'],['NP','Nepal'],['BT','Bhutan'],['AE','United Arab Emirates'],['QA','Qatar'],['TR','Türkiye'],['JO','Jordan'],['EG','Egypt'],['MA','Morocco'],['ZA','South Africa'],['KE','Kenya'],['TZ','Tanzania'],['MU','Mauritius'],['FJ','Fiji'],['VU','Vanuatu'],['NC','New Caledonia'],['PF','French Polynesia'],['WS','Samoa'],['TO','Tonga'],['CK','Cook Islands'],['PG','Papua New Guinea'],['SB','Solomon Islands'],['US','USA'],['CA','Canada'],['MX','Mexico'],['CR','Costa Rica'],['CU','Cuba'],['BR','Brazil'],['AR','Argentina'],['CL','Chile'],['PE','Peru'],['GB','United Kingdom'],['IE','Ireland'],['FR','France'],['IT','Italy'],['ES','Spain'],['PT','Portugal'],['DE','Germany'],['NL','Netherlands'],['BE','Belgium'],['CH','Switzerland'],['AT','Austria'],['GR','Greece'],['HR','Croatia'],['CZ','Czechia'],['HU','Hungary'],['PL','Poland'],['DK','Denmark'],['NO','Norway'],['SE','Sweden'],['FI','Finland'],['IS','Iceland'],['MT','Malta'],['CY','Cyprus'],['MC','Monaco'],['VA','Vatican City'],['SC','Scotland'],['WL','Wales']];
const flagOf = c => c === 'SC' ? '🏴󠁧󠁢󠁳󠁣󠁴󠁿' : c === 'WL' ? '🏴󠁧󠁢󠁷󠁬󠁳󠁿' : String.fromCodePoint(...[...c].map(x => 0x1F1E6 + x.charCodeAt(0) - 65));
const countryName = c => COUNTRIES.find(x => x[0] === c)?.[1] || c;
const tripCountries = e => e?.trip?.countries || [];
const tripFlag = e => e?.trip?.flag || tripCountries(e).slice(0, 3).map(flagOf).join('');
const tripBadge = e => { const f = e?.trip?.flag ? [...new Intl.Segmenter().segment(e.trip.flag)][0]?.segment : tripCountries(e)[0] && flagOf(tripCountries(e)[0]); return f ? `<span class="badge tflagb">${esc(f)}</span>` : `<span class="badge c-slate">${I.trip}</span>`; };
function flagSheet(sh) {
  const sel = sh.countries;
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Trip flag" data-stop><div class="grab"></div><h2>Flag &amp; countries</h2>
  <div class="hint" style="margin-top:4px;font-size:13px">Pick the countries you're visiting (up to 4). The trip shows their flags, and visas / ESTA are checked for each one.</div>
  ${sel.length ? `<div class="chips" style="flex-wrap:wrap;margin:10px 0 0">${sel.map(c => `<button class="chip on" data-act="flagpick" data-c="${c}">${flagOf(c)} ${esc(countryName(c))} ✕</button>`).join('')}</div>` : ''}
  <div class="grp"><input id="fl-q" class="field" placeholder="Search countries" maxlength="30" autocomplete="off" aria-label="Search countries"></div>
  <div class="flgrid">${COUNTRIES.map(([c, n]) => `<button class="${sel.includes(c) ? 'on' : ''}" data-act="flagpick" data-c="${c}" data-n="${esc(n.toLowerCase())}"><span>${flagOf(c)}</span>${esc(n)}</button>`).join('')}</div>
  <div class="grp"><label for="fl-e">Or your own (any emoji, shown instead of the flags)</label><input id="fl-e" class="field" value="${esc(sh.flag || '')}" maxlength="12" placeholder="e.g. 🏝️ or 🏕️🔥"></div>
  <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="doflagsave">Save</button></div></div></div>`;
}

// Entry permits: a traveller is covered for a country if they've saved a permit naming it, or it's marked not needed for the trip.
const permitFor = (k, c, by) => (ppOf(k).permits || []).some(x => { const n = (x.country || '').toLowerCase().trim(), cn = countryName(c).toLowerCase(); return (n === c.toLowerCase() || n === cn || cn.startsWith(n + ' ') || (c === 'US' && /^(us|usa|america|united states)/.test(n)) || (c === 'GB' && /^(uk|england|britain|great britain)/.test(n))) && (!x.expiry || !by || x.expiry >= by); });
function entryGaps(e) {
  if (isDay(e)) return [];
  if (!isOverseas(e)) return [];
  const skip = tinfo(e.id).noEntry || [], who = travellers(e), by = tripEnd(e);
  return tripCountries(e).filter(c => c !== 'AU' && !skip.includes(c)).map(c => ({ c, who: who.filter(k => !permitFor(k, c, by)) })).filter(x => x.who.length);
}
// Nights inside the trip with no stay or cruise covering them.
function bedGaps(e) {
  const bk = bookingsOf(e.id), out = [];
  for (let d = e.date; d < tripEnd(e); d = L.addDays(d, 1)) if (!bk.some(b => (b.kind === 'stay' || b.kind === 'cruise') && b.start && b.end && b.start <= d && d < b.end)) out.push(d);
  return out;
}
function tripAlerts(e) {
  const t = T(), out = [], bk = bookingsOf(e.id), over = isOverseas(e);
  if (tripEnd(e) < t) return out;
  if (insMissing(e)) out.push({ lvl: 'bad', text: 'No travel insurance added', go: 'Overview' });
  for (const p of ppProblems(e)) out.push({ lvl: 'bad', text: p.msg, k: p.k });
  for (const g of entryGaps(e)) out.push({ lvl: 'warn', text: `${flagOf(g.c)} ${countryName(g.c)}: no visa / entry permit saved for ${g.who.map(k => PEOPLE_ALL[k]).join(', ')}`, entry: g.c });
  for (const b of bk) if (b.status === 'deposit' && b.balanceDue) { const n = L.daysBetween(t, b.balanceDue);
    if (n <= 30) out.push({ lvl: n < 0 ? 'bad' : 'warn', text: `Balance ${fmtMoney(b.balance, b.currency) || ''} for ${b.name || BK[b.kind]?.label} ${n < 0 ? 'was due ' : 'due '}${L.niceDate(b.balanceDue, t)}${n >= 0 && n <= 7 ? ` (${n === 0 ? 'today' : n + ' day' + (n > 1 ? 's' : '')})` : ''}`, bid: b.id }); }
  const tb = bk.filter(b => b.status === 'tobook');
  if (tb.length) out.push({ lvl: 'warn', text: `Still to book: ${tb.map(b => b.name || BK[b.kind]?.label).slice(0, 3).join(', ')}${tb.length > 3 ? ` +${tb.length - 3}` : ''}`, go: 'Bookings' });
  if (bk.length) { const gaps = bedGaps(e); if (gaps.length) out.push({ lvl: 'warn', text: `${gaps.length} night${gaps.length > 1 ? 's' : ''} with no bed booked (from ${L.shortDate(gaps[0], t)})`, go: 'Days', d: gaps[0] }); }
  return out;
}
function alertsBox(e) {
  const a = tripAlerts(e);
  if (!a.length) return bookingsOf(e.id).length ? `<div class="allgood">✅ Nothing needs attention</div>` : '';
  return `<div class="lab">Needs attention <span>${a.length}</span></div><div class="box alerts">${a.map(x => `<div class="row alert ${x.lvl}"><span>${x.lvl === 'bad' ? '⚠️' : '•'}</span><div style="flex:1;min-width:0">${esc(x.text)}</div>
    ${x.entry ? `<div class="alertbtns"><button class="chip" data-act="go" data-to="#/passports">Add</button><button class="chip" data-act="entrynone" data-id="${e.id}" data-c="${x.entry}">Not needed</button></div>`
    : x.k ? `<button class="chip" data-act="ppedit" data-k="${x.k}">Fix</button>`
    : x.bid ? `<button class="chip" data-act="bkedit" data-id="${e.id}" data-bid="${x.bid}">Open</button>`
    : x.go && x.go !== 'Overview' ? `<button class="chip" data-act="ttab" data-v="${x.go}"${x.d ? ` data-d="${x.d}"` : ''}>View</button>` : ''}</div>`).join('')}</div>`;
}
// Today (during the trip) or Next up (before it).
function todayCard(e) {
  const t = T(), info = tinfo(e.id), bk = bookingsOf(e.id);
  if (t >= e.date && t <= tripEnd(e)) {
    const days = buildDays(e, bk, info.dayNotes || {}), d = days.find(x => x.date === t), nx = days.find(x => x.date === L.addDays(t, 1));
    return `<div class="lab">Today</div>${d ? dayCard(d, e) : ''}${nx && nx.items.length ? `<div class="hint" style="margin:8px 6px">Tomorrow: ${nx.items.map(x => `${x.time ? time12(x.time) + ' ' : ''}${x.ic} ${esc(x.text)}`).join(' · ')}</div>` : ''}`;
  }
  if (t > tripEnd(e)) return '';
  const next = bk.filter(b => b.start && b.start >= t).sort(bkSort)[0];
  if (!next) return '';
  const n = L.daysBetween(t, next.start);
  return `<div class="lab">Next up</div><button class="box nextup" data-act="bkedit" data-id="${e.id}" data-bid="${next.id}"><span class="bkic">${BK[next.kind]?.ic || '📌'}</span><div style="flex:1;min-width:0;text-align:left"><div class="rt">${esc(bkTitle(next))}</div><div class="rs">${esc(bkWhen(next, t))}</div></div><span class="pill p-soon">${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'in ' + n + ' days'}</span></button>`;
}

// ---------- print / PDF (v1.26) ----------
const PRINT_INC = [['refs', 'Booking refs', true], ['costs', 'Costs & what\'s owing', false], ['plans', 'Day plans & notes', true], ['ins', 'Insurance & emergency numbers', true], ['pp', 'Passports & visas (expiry dates)', true], ['ppno', 'Passport numbers', false], ['notes', 'Trip notes', false]];
const printOpts = () => S.popts || (S.popts = { kind: 'full', d: '', inc: Object.fromEntries(PRINT_INC.map(([k, , on]) => [k, on])) });
function printSheet(sh) {
  const o = printOpts(), e = findEv(sh.id), days = e ? buildDays(e, bookingsOf(e.id), tinfo(e.id).dayNotes || {}) : [];
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Print or save PDF" data-stop><div class="grab"></div><h2>Print / save as PDF</h2>
  <div class="bktypes pkinds">${[['full', '📖', 'Full itinerary'], ['day', '📅', 'One day'], ['wallet', '💳', 'Wallet card'], ['planner', '🗓️', 'Planner']].map(([k, ic, l]) => `<button type="button" class="${o.kind === k ? 'on' : ''}" data-act="prkind" data-v="${k}"><span>${ic}</span>${l}</button>`).join('')}</div>
  ${o.kind === 'day' ? `<div class="grp"><label for="pr-d">Which day</label><select id="pr-d" class="field" data-change="pday">${days.map(d => `<option value="${d.date}" ${(o.d || days.find(x => x.date >= T())?.date || days[0]?.date) === d.date ? 'selected' : ''}>${d.n ? 'Day ' + d.n + ' · ' : ''}${esc(L.niceDate(d.date, T()))}</option>`).join('')}</select></div>` : ''}
  <div class="lab" style="margin:12px 2px 6px">Include</div>
  <div class="box">${PRINT_INC.filter(([k]) => o.kind !== 'wallet' || !['plans', 'notes', 'costs'].includes(k)).map(([k, l]) => `<div class="row"><span class="rt" style="flex:1">${l}${k === 'ppno' ? '<div class="rs">Off unless you need it. Anyone holding the paper can read it.</div>' : ''}</span><button class="switch ${o.inc[k] ? 'on' : ''}" data-act="pinc" data-v="${k}" aria-label="${l}" aria-pressed="${!!o.inc[k]}"><i></i></button></div>`).join('')}</div>
  <div class="hint" style="margin-top:8px">Next screen shows a preview. Tap Print, then choose “Save as PDF” to keep a copy or share it.</div>
  <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="dopreview">Preview</button></div></div></div>`;
}
const pInsurance = (e, o) => { const i = tinfo(e.id).insurance; if (!o.inc.ins || !i?.type || i.type === 'none') return '';
  return `<div class="pbox"><h3>🛡️ Travel insurance</h3><p><b>${esc(i.insurer || i.card || '')}</b>${i.type === 'card' && i.card && i.insurer ? ` (${esc(i.card)})` : ''}${i.policy ? ` · ${i.type === 'card' ? 'Ref' : 'Policy'} ${esc(i.policy)}` : ''}</p>${i.emergency ? `<p class="pbig">📞 24/7 emergency: <b>${esc(i.emergency)}</b></p>` : ''}${i.claims ? `<p>Claims: ${esc(i.claims)}</p>` : ''}${i.who?.length ? `<p>Covers: ${esc(i.who.map(k => PEOPLE_ALL[k]).join(', '))}</p>` : ''}</div>`; };
const pPassports = (e, o) => { if (!o.inc.pp || !isOverseas(e)) return ''; const t = T();
  return `<div class="pbox"><h3>🛂 Passports &amp; entry</h3><table class="ptab"><tr><th>Who</th>${o.inc.ppno ? '<th>Number</th>' : ''}<th>Expires</th><th>Visas / entry</th></tr>${travellers(e).map(k => { const p = ppOf(k);
    return `<tr><td>${esc(PEOPLE_ALL[k])}</td>${o.inc.ppno ? `<td>${esc(p.number || '–')}</td>` : ''}<td>${p.expiry ? esc(L.shortDate(p.expiry, t)) : '–'}</td><td>${esc((p.permits || []).map(x => permitTxt(x, t)).join('; ') || '–')}</td></tr>`; }).join('')}</table></div>`; };
const pRow = (b, o, t) => `<tr><td>${BK[b.kind]?.ic || ''}</td><td><b>${esc(bkTitle(b))}</b>${b.from && b.kind !== 'flight' ? `<br><small>${esc(b.from)}${b.to ? ' → ' + esc(b.to) : ''}</small>` : ''}${b.kind === 'flight' && (b.cabinClass || bagTxt(b) || b.depTerminal) ? `<br><small>${esc([b.depTerminal && 'Terminal ' + b.depTerminal, b.cabinClass, bagTxt(b) && '🧳 ' + bagTxt(b)].filter(Boolean).join(' · '))}</small>` : ''}${b.pax ? `<br><small>👥 ${esc(b.pax)}</small>` : ''}</td><td>${esc(bkWhen(b, t))}</td>${o.inc.refs ? `<td class="pref">${esc(b.ref || '')}</td>` : ''}${o.inc.costs ? `<td class="num">${esc(fmtMoney(b.cost, b.currency))}${b.currency && b.currency !== 'AUD' && b.aud ? `<br><small>≈ $${Number(b.aud).toLocaleString('en-AU')}</small>` : ''}<br><small>${esc(BK_STATUS[b.status || 'booked'][0])}</small></td>` : ''}</tr>`;
const pDay = (d, o) => `<div class="pday"><h4>${d.n ? 'Day ' + d.n + ' · ' : ''}${esc(L.niceDate(d.date, T()))}</h4>${d.items.length ? `<table class="ptl">${d.items.map(x => `<tr><td class="ptime">${x.time ? esc(time12(x.time)) : ''}</td><td>${x.ic}</td><td>${esc(x.text)}${x.sub ? `<br><small>${esc(x.sub)}</small>` : ''}</td></tr>`).join('')}</table>` : '<p class="pmuted">Free day</p>'}
  ${o.inc.plans && d.plan ? `<p class="pplan">📝 ${esc(d.plan)}</p>` : ''}${!d.last ? `<p class="pnight">🌙 ${d.night ? 'Tonight: ' + esc(d.night) : 'No bed booked'}</p>` : ''}</div>`;
function viewPrint(id) {
  const e = findEv(id), o = printOpts(), t = T();
  if (!e) return viewTrips();
  const info = tinfo(e.id), bk = bookingsOf(e.id).sort(bkSort), days = buildDays(e, bk, o.inc.plans ? info.dayNotes || {} : {});
  const head = `<div class="phead"><div class="pflag">${esc(tripFlag(e))}</div><div><h1>${esc(e.title)}</h1><p>${esc(tripDates(e, t))}${tripCountries(e).length ? ' · ' + esc(tripCountries(e).map(countryName).join(', ')) : ''}</p>${isOverseas(e) || info.who?.length ? `<p>👥 ${esc(travellers(e).map(k => PEOPLE_ALL[k]).join(', '))}</p>` : ''}</div></div>`;
  const tbl = list => `<table class="ptab"><tr><th></th><th>Booking</th><th>When</th>${o.inc.refs ? '<th>Ref</th>' : ''}${o.inc.costs ? '<th class="num">Cost</th>' : ''}</tr>${list.map(b => pRow(b, o, t)).join('')}</table>`;
  let doc;
  if (o.kind === 'day') { const d = days.find(x => x.date === (o.d || days.find(y => y.date >= t)?.date || days[0]?.date)) || days[0];
    const used = bk.filter(b => d && d.items.some(x => x.bid === b.id));
    doc = `${head}${d ? pDay(d, o) : ''}${used.length ? `<h2>Today's bookings</h2>${tbl(used)}` : ''}${pInsurance(e, o)}`;
  } else if (o.kind === 'wallet') {
    const stays = bk.filter(b => b.kind === 'stay' || b.kind === 'cruise'), fl = bk.filter(b => b.kind === 'flight'), i = info.insurance;
    const card = `<div class="wcard"><div class="wtop">${esc(tripFlag(e))} <b>${esc(e.title)}</b><span>${esc(tripDates(e, t).split(' · ')[0])}</span></div>
      ${o.inc.ins && i?.emergency ? `<p class="wsos">📞 Emergency: <b>${esc(i.emergency)}</b><br><small>${esc(i.insurer || i.card || '')}${i.policy ? ' · ' + esc(i.policy) : ''}</small></p>` : ''}
      ${fl.map(b => `<p>✈️ <b>${esc(b.flightNo || b.name)}</b> ${esc([b.from, b.to].filter(Boolean).join(' → '))}<br><small>${esc(bkWhen(b, t))}${b.depTerminal ? ' · T' + esc(b.depTerminal) : ''}${o.inc.refs && b.ref ? ' · Ref ' + esc(b.ref) : ''}</small></p>`).join('')}
      ${stays.map(b => `<p>🏨 <b>${esc(b.name || '')}</b>${b.from ? `<br><small>${esc(b.from)}</small>` : ''}<br><small>${esc(bkWhen(b, t))}${o.inc.refs && b.ref ? ' · Ref ' + esc(b.ref) : ''}</small></p>`).join('')}
      ${o.inc.pp && isOverseas(e) ? `<p><small>🛂 ${travellers(e).map(k => `${esc(PEOPLE_ALL[k])}${o.inc.ppno && ppOf(k).number ? ' ' + esc(ppOf(k).number) : ''}${ppOf(k).expiry ? ' (exp ' + esc(L.shortDate(ppOf(k).expiry, t)) + ')' : ''}`).join(' · ')}</small></p>` : ''}</div>`;
    doc = `<p class="pmuted noprint">Two copies, cut on the dashed line and fold to fit a wallet.</p><div class="wpair">${card}${card}</div>`;
  } else {
    const groups = Object.keys(BK).map(k => [k, bk.filter(b => b.kind === k)]).filter(([, l]) => l.length);
    const total = bk.reduce((a, b) => a + bkAud(b), 0), owing = bk.reduce((a, b) => a + bkOwing(b), 0);
    doc = `${head}<div class="pgrid">${pInsurance(e, o)}${pPassports(e, o)}</div>
      ${groups.map(([k, l]) => `<h2>${BK[k].ic} ${BK[k].label}${l.length > 1 && k !== 'tickets' ? 's' : ''}</h2>${tbl(l)}`).join('')}
      ${o.inc.costs && bk.length ? `<p class="ptotal">Total ≈ AUD <b>${money(Math.round(total))}</b>${owing ? ` · still to pay ≈ <b>${money(Math.round(owing))}</b>` : ' · all paid'}</p>` : ''}
      <h2 class="pbreak">📅 Day by day</h2>${days.map(d => pDay(d, o)).join('')}
      ${o.inc.notes && e.trip?.notes ? `<h2>📝 Notes</h2><p class="pplan">${esc(e.trip.notes)}</p>` : ''}`;
  }
  return `<div class="pbar noprint"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button><button class="chip" data-act="printopts" data-id="${e.id}">Options</button><button class="btn terra" data-act="doprint">🖨 Print / Save PDF</button></div>
  <div class="pdoc pk-${o.kind}">${doc}<p class="pfoot">Made with TaskForce · ${esc(L.niceDate(t, t))}</p></div>`;
}

// ---------- v1.27: custody weeks, smoke-alarm to-do, trip video, reuse a trip ----------
const custody = () => S.settings.custody || {};
const kidsName = () => (custody().names || 'Emma & Alex');
const otherHouse = () => (custody().other || 'Heidi') + "'s";
function custodyHome(t) {
  const c = custody(); if (!c.on || !c.start) return '';
  const mine = L.custodyMine(c, t), nx = L.nextChangeover(c, t), n = L.daysBetween(t, nx.date);
  const when = n === 0 ? 'today' : n === 1 ? 'tomorrow' : L.niceDate(nx.date, t);
  return `<button class="custody ${mine ? 'mine' : ''}" data-act="go" data-to="#/calendar"><span class="cico">${mine ? '🏠' : '🚗'}</span><div style="flex:1;min-width:0;text-align:left"><div class="rt">${esc(kidsName())} ${mine ? 'are with you this week' : 'are at ' + esc(otherHouse())}</div><div class="rs">${nx.toMine ? 'Back to yours' : 'Over to ' + esc(otherHouse())} ${esc(when)}</div></div></button>`;
}
function custodyEntries(from, to) {
  const c = custody(), out = []; if (!c.on || !c.start) return out;
  for (let co = L.nextChangeover(c, from); co && co.date <= to; co = L.nextChangeover(c, L.addDays(co.date, 1)))
    out.push({ date: co.date, kind: 'custody', title: co.toMine ? `🏠 ${kidsName()} back to yours` : `🚗 ${kidsName()} to ${otherHouse()}`, sub: 'Changeover day', color: '#7A6FA8', icon: 'home', cls: 'c-slate', go: '#/settings', sort: '00' });
  return out;
}

// One to-do at a time for the next clock change: test smoke alarms, check batteries, change clocks.
async function syncDstTodo() {
  if (S.settings.dstTodo === false || S.me?.kid || !S.jobs.length || S.dstChecked) return;
  S.dstChecked = true;
  const nx = L.nextDstChange(T()), id = 'dst-' + nx.date;
  if ([...S.jobs, ...S.doneJobs].some(j => j.id === id || (j.dst && j.dstFor === nx.date))) return;
  const back = nx.kind === 'end';
  await store.saveJob(id, { name: 'Clocks change: test smoke alarms', type: 'job', category: 'house', once: true, every: 1, unit: 'weeks', countFrom: 'fixed', onDay: null, nextDue: L.addDays(nx.date, -1),
    remindWhen: '1d', remindAgain: 'daily', remindTime: S.settings.defaultTime || '18:00', assignee: 'either', important: true, dst: true, dstFor: nx.date,
    notes: `Daylight saving ${back ? 'ends' : 'starts'} on ${L.niceDate(nx.date, T())}: clocks go ${back ? 'back' : 'forward'} 1 hour at ${back ? '3am' : '2am'}. A good twice-a-year moment for the smoke alarms.`,
    steps: ['Press the test button on every smoke alarm', 'Swap batteries (skip sealed 10-year alarms, check their expiry date instead)', 'Vacuum the vents on each alarm', `Clocks ${back ? 'back' : 'forward'} 1 hour: oven, microwave, car, wall clocks`].map(text => ({ text, done: false })),
    createdBy: S.me.key, createdAt: nowIso() });
}

// After a trip: offer a video editing project for it.
const tripVideo = e => S.projects.find(p => p.tripId === e.id);
function tripVideoCard(e) {
  const t = T(); if (tripEnd(e) >= t && t < e.date) return '';
  const p = tripVideo(e);
  if (p) return `<button class="vidcard" data-act="go" data-to="#/project/${p.id}"><span>🎬</span><div style="flex:1;min-width:0;text-align:left"><div class="rt">${esc(p.name)}</div><div class="rs">${p.status === 'done' ? 'Finished' : 'Video project · ' + (p.status === 'active' ? 'in progress' : 'planned')}</div></div>${I.chev || '›'}</button>`;
  if (tripEnd(e) >= t) return '';
  return `<div class="vidcard offer"><span>🎬</span><div style="flex:1;min-width:0"><div class="rt">Make a trip video?</div><div class="rs">Start a video editing project for ${esc(e.title)}</div></div><button class="btn terra" style="flex:none;min-height:40px;padding:0 14px" data-act="tripvideo" data-id="${e.id}">Start</button></div>`;
}

// Reuse a trip: same shape, new dates. Bookings come across as "to book" with no refs, files or payments.
function copySheet(sh) {
  const e = findEv(sh.id), n = bookingsOf(sh.id).length, packs = S.packs.filter(x => x.tripId === sh.id).length;
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Reuse this trip" data-stop><div class="grab"></div><h2>Reuse this trip</h2>
  <div class="hint" style="margin-top:4px;font-size:13px">Makes a new trip from ${esc(e?.title || '')}. Bookings and day plans move to the new dates.</div>
  <div class="grp"><label for="cp-t">New trip name</label><input id="cp-t" class="field" maxlength="60" value="${esc(sh.title)}"></div>
  <div class="grp"><label for="cp-d">New start date</label><input id="cp-d" class="field" type="date" value="${esc(sh.date || '')}"></div>
  <div class="box">${[['bk', `Bookings (${n}) as “to book”`], ['days', 'Day plans'], ['packs', `Packing lists (${packs}), all unticked`], ['ideas', 'Ideas, budget, flag & notes']].map(([k, l]) => `<div class="row"><span class="rt" style="flex:1">${l}</span><button class="switch ${sh.inc[k] ? 'on' : ''}" data-act="cpinc" data-v="${k}" aria-label="${l}" aria-pressed="${!!sh.inc[k]}"><i></i></button></div>`).join('')}</div>
  <div class="hint">Booking refs, payments, attachments and boarding passes are never copied.</div>
  <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="docopytrip">Make new trip</button></div></div></div>`;
}
async function copyTrip(sh) {
  const e = findEv(sh.id), off = L.daysBetween(e.date, sh.date), mv = d => d ? L.addDays(d, off) : d, inc = sh.inc;
  const tr = e.trip || {};
  const trip = inc.ideas ? { where: tr.where || '', budget: tr.budget || 0, notes: tr.notes || '', countries: tr.countries || [], flag: tr.flag || '', ideas: clone(tr.ideas || []).map(i => ({ ...i, votes: {} })) } : { countries: tr.countries || [] };
  const nid = await store.saveDoc('events', null, { title: sh.title, type: e.type || 'Holiday', date: sh.date, endDate: e.endDate ? mv(e.endDate) : null, allDay: true, start: null, end: null, repeat: 'none', until: null,
    visibility: e.visibility || 'shared', owner: S.me.key, away: !!e.away, remind: e.remind || 'none', notes: '', trip, copiedFrom: e.id, createdBy: S.me.key, createdAt: nowIso() });
  const info = tinfo(e.id), patch = {};
  if (inc.bk) patch.bookings = bookingsOf(e.id).map(b => ({ kind: b.kind, name: b.name || '', flightNo: b.flightNo || '', from: b.from || '', to: b.to || '', start: mv(b.start), startTime: b.startTime || '', end: mv(b.end), endTime: b.endTime || '',
    qty: b.qty ?? null, cabinClass: b.cabinClass || '', checkedBag: b.checkedBag || '', cabinBag: b.cabinBag || '', pax: b.pax || '', currency: b.currency || 'AUD', cost: b.cost ?? null, aud: b.aud ?? null,
    status: 'tobook', notes: b.notes ? 'Last time: ' + b.notes : '', id: Math.random().toString(36).slice(2, 10), files: [] }));
  if (inc.days && info.dayNotes) patch.dayNotes = Object.fromEntries(Object.entries(info.dayNotes).map(([d, v]) => [mv(d), v]));
  if (info.who) patch.who = clone(info.who);
  if (info.overseas != null) patch.overseas = info.overseas;
  if (Object.keys(patch).length) await saveInfo(nid, patch);
  if (inc.packs) for (const x of S.packs.filter(x => x.tripId === e.id)) { const { id: _i, ...rest } = x;
    await store.saveDoc('packs', null, { ...clone(rest), tripId: nid, tripTitle: sh.title, tripDate: sh.date, tripEnd: e.endDate ? mv(e.endDate) : sh.date, items: (x.items || []).map(i => ({ ...i, done: false, skip: false })), createdBy: S.me.key, createdAt: nowIso() }); }
  return nid;
}

// ---------- planner: A4 landscape week grid for a trip or any date range (v1.28) ----------
const PLAN_KINDS = [['job', 'To Do', '#C8553D'], ['item', 'Items', '#6B8F47'], ['event', 'Events', '#3D5A6C'], ['proj', 'Projects', '#B8901C'], ['prep', 'Get ready', '#A0703C'], ['away', 'Away', '#5E7F95']];
const planGroup = e => e.kind === 'job' ? 'job' : e.kind === 'item' ? 'item' : e.kind === 'prep' ? 'prep' : e.kind === 'session' || e.kind === 'task' ? 'proj' : 'event';
const planColor = g => (PLAN_KINDS.find(k => k[0] === g) || [])[2] || '#333';
const isClock = s => /^\d{2}:\d{2}$/.test(s || '');
// One planner page set. days: { [date]: { lines: [{t, text, color, b}], away, note } }
function plannerHtml({ from, to, title, sub, flag, days, notes, legend }) {
  const start = L.addDays(from, -((L.weekday(from) + 6) % 7)), end = L.addDays(to, (7 - L.weekday(to)) % 7), t = T();
  const weeks = []; for (let w = start; w <= end; w = L.addDays(w, 7)) weeks.push(w);
  const pages = []; for (let i = 0; i < weeks.length; i += 6) pages.push(weeks.slice(i, i + 6));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const cell = d => { const x = days[d] || {}, out = d < from || d > to, n = Number(d.slice(8)), first = n === 1 || d === from;
    return `<td class="${out ? 'pout' : ''}${L.weekday(d) % 6 === 0 ? ' pwe' : ''}${x.away && !out ? ' paway' : ''}${d === t ? ' ptoday' : ''}"><div class="pdn"><b>${n}</b>${first ? ' ' + MON[Number(d.slice(5, 7)) - 1] : ''}${x.away && !out ? `<span class="pawaytag">${esc(x.away)}</span>` : ''}</div>
      ${out ? '' : (x.lines || []).map(l => `<div class="pl${l.b ? ' plb' : ''}" style="--c:${l.color}">${l.t ? `<span class="plt">${esc(l.t)}</span> ` : ''}${esc(l.text)}</div>`).join('')}${!out && x.note ? `<div class="pln">📝 ${esc(x.note)}</div>` : ''}</td>`; };
  return pages.map((wk, pi) => `<section class="planpage">
    <div class="plhead">${flag ? `<span class="plflag">${esc(flag)}</span>` : ''}<div><h1>${esc(title)}</h1><p>${esc(sub)}${pages.length > 1 ? ` · page ${pi + 1} of ${pages.length}` : ''}</p></div>
      <div class="pllegend">${legend.map(([, l, c]) => `<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}</div></div>
    <table class="plgrid" style="--rows:${wk.length}"><thead><tr>${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, i) => `<th class="${i > 4 ? 'pwe' : ''}">${d}</th>`).join('')}</tr></thead>
    <tbody>${wk.map(w => `<tr>${[0, 1, 2, 3, 4, 5, 6].map(i => cell(L.addDays(w, i))).join('')}</tr>`).join('')}</tbody></table>
    ${pi === pages.length - 1 ? `<div class="plnotes"><b>Notes</b>${notes ? `<p>${esc(notes)}</p>` : ''}</div>` : ''}</section>`).join('');
}
// Calendar entries for a range, grouped onto days, filtered by the chosen kinds.
function planDays(from, to, kinds, skipTrip) {
  const days = {}, day = d => (days[d] = days[d] || { lines: [] });
  for (const e of calEntries(from, to)) {
    if (e.kind === 'custody') { if (kinds.includes('event')) day(e.date).lines.push({ text: e.title, color: '#7A6FA8' }); continue; }
    if (skipTrip && (e.go === '#/trip/' + skipTrip)) { if (e.away && kinds.includes('away')) day(e.date).away = 'Away'; continue; }
    if (e.away && kinds.includes('away')) day(e.date).away = e.title.length > 18 ? 'Away' : e.title;
    const g = planGroup(e); if (!kinds.includes(g)) continue;
    // Multi-day events: show once at the start, then again each Monday, instead of on every day.
    if (e.oend && e.oend > e.ostart) { if (e.date !== (e.ostart < from ? from : e.ostart) && L.weekday(e.date) !== 1) continue;
      day(e.date).lines.push({ text: `${e.title} → ${L.shortDate(e.oend, T())}`, color: planColor(g) }); continue; }
    const tm = e.kind === 'session' ? (e.sub.match(/(\d{1,2}:\d{2} [ap]m)/) || [])[1] : isClock(e.sort) && e.sort !== '00' && e.sort !== '01' ? time12(e.sort) : '';
    day(e.date).lines.push({ t: tm, text: e.title + (e.late ? ' (overdue)' : ''), color: planColor(g) });
  }
  return days;
}
function viewPlanner(params) {
  const t = T(), trip = params.get('trip') ? findEv(params.get('trip')) : null;
  let from = params.get('from'), to = params.get('to');
  const kinds = (params.get('k') ?? (trip ? 'event' : PLAN_KINDS.map(k => k[0]).join(','))).split(',').filter(Boolean);
  if (trip) { from = from || trip.date; to = to || tripEnd(trip); }
  if (!from || !to) { const m = (S.cal?.month || t.slice(0, 7)); from = m + '-01'; to = L.addDays(L.addMonths(from, 1), -1); }
  if (to < from) to = from;
  if (L.daysBetween(from, to) > 92) to = L.addDays(from, 92);
  const days = planDays(from, to, kinds, trip?.id);
  let title, sub, flag = '', notes = '', legend = PLAN_KINDS.filter(([k]) => kinds.includes(k));
  if (trip) {
    const info = tinfo(trip.id), bd = buildDays(trip, bookingsOf(trip.id), params.get('plans') === '0' ? {} : info.dayNotes || {});
    for (const d of bd) { const x = (days[d.date] = days[d.date] || { lines: [] });
      x.lines.unshift(...d.items.map(i => ({ t: i.time ? time12(i.time) : '', text: `${i.ic} ${i.text}`, color: 'var(--terra-d)', b: true })));
      if (d.plan) x.note = d.plan;
      if (d.night && !d.last) x.lines.push({ text: '🌙 ' + d.night, color: '#2F4A5A' }); }
    title = trip.title; flag = tripFlag(trip); sub = `${L.niceDate(from, t)} – ${L.niceDate(to, t)} · ${travellers(trip).map(k => PEOPLE_ALL[k]).join(', ')}`;
    notes = params.get('notes') === '1' ? trip.trip?.notes || '' : '';
    legend = [['bk', 'Bookings', 'var(--terra-d)'], ...legend.filter(([k]) => k !== 'away')];
  } else {
    const same = from.slice(0, 7) === to.slice(0, 7) && from.endsWith('-01') && to === L.addDays(L.addMonths(from, 1), -1);
    title = same ? new Intl.DateTimeFormat('en-AU', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(L.parse(from)) : `${L.shortDate(from, t)} – ${L.shortDate(to, t)}`;
    sub = `Showing: ${legend.map(k => k[1]).join(', ') || 'nothing selected'}`;
  }
  return `<div class="pbar noprint"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button><button class="chip" data-act="planopts" data-trip="${trip?.id || ''}">Options</button><button class="btn terra" data-act="doprint">🖨 Print / Save PDF</button></div>
  <div class="hint noprint" style="margin:8px 14px 0">Prints on A4 landscape. If your phone asks, pick Landscape.</div>
  <div class="pdoc pk-planner">${plannerHtml({ from, to, title, sub, flag, days, notes, legend })}</div>`;
}
function planSheet(sh) {
  const trip = sh.trip ? findEv(sh.trip) : null;
  return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Planner" data-stop><div class="grab"></div><h2>${trip ? 'Trip planner' : 'Print a planner'}</h2>
  <div class="hint" style="margin-top:4px;font-size:13px">An A4 landscape page with every day of the period and what's on.</div>
  ${trip ? '' : `<div class="seg" style="margin-top:10px"><button class="${sh.mode === 'month' ? 'on' : ''}" data-act="plmode" data-v="month">A month</button><button class="${sh.mode === 'range' ? 'on' : ''}" data-act="plmode" data-v="range">Pick dates</button></div>`}
  ${!trip && sh.mode === 'month' ? `<div class="grp"><label for="pl-m">Month</label><input id="pl-m" class="field" type="month" value="${esc(sh.month)}"></div>`
    : `<div class="inline"><div class="grp"><label for="pl-f">From</label><input id="pl-f" class="field" type="date" value="${esc(sh.from)}"></div><div class="grp"><label for="pl-t">To</label><input id="pl-t" class="field" type="date" value="${esc(sh.to)}" min="${esc(sh.from)}"></div></div>`}
  <div class="lab" style="margin:12px 2px 6px">${trip ? 'Also show from the calendar' : 'Show'}</div>
  <div class="chips plkinds" style="flex-wrap:wrap">${trip ? '' : `<button class="chip ${sh.kinds.length === PLAN_KINDS.length ? 'on' : ''}" data-act="plall">All</button>`}${PLAN_KINDS.filter(([k]) => !trip || k !== 'away').map(([k, l, c]) => `<button class="chip ${sh.kinds.includes(k) ? 'on' : ''}" data-act="plkind" data-v="${k}"><i class="lg" style="background:${c}"></i>${l}</button>`).join('')}</div>
  ${trip ? `<div class="box" style="margin-top:12px">${[['plans', 'Day plans'], ['notes', 'Trip notes in the Notes box']].map(([k, l]) => `<div class="row"><span class="rt" style="flex:1">${l}</span><button class="switch ${sh[k] ? 'on' : ''}" data-act="pltog" data-v="${k}" aria-pressed="${!!sh[k]}" aria-label="${l}"><i></i></button></div>`).join('')}</div>` : ''}
  <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="doplan">Preview</button></div></div></div>`;
}
function syncPlanSheet() { const sh = S.sheet; if (sh?.type !== 'plan') return; const g = id => document.getElementById(id)?.value;
  if (g('pl-m') != null) sh.month = g('pl-m') || sh.month; if (g('pl-f') != null) sh.from = g('pl-f') || sh.from; if (g('pl-t') != null) sh.to = g('pl-t') || sh.to; }

// ---------- hobbies (v1.05) ----------
const HEX = { terra: '#C8553D', slate: '#3D5A6C', wattle: '#E9C46A', gum: '#6B8F47', ochre: '#A0703C', ink: '#1F2544' };
const DEFAULT_HOBBIES = [{ id: 'video', name: 'Video editing', color: 'slate', icon: 'film' }];
const hobbies = () => Array.isArray(S.settings.hobbies) ? S.settings.hobbies : DEFAULT_HOBBIES;
const hobby = id => hobbies().find(h => h.id === id) || { id, name: 'Other hobby', color: 'ink', icon: 'film' };
const isHobby = p => p.kind === 'hobby';
const pLook = p => isHobby(p) ? hobby(p.hobby) : cat(p.category);
const pBadge = (p, sm) => { const c = pLook(p); return `<span class="badge ${sm ? 'sm' : ''} c-${c.color}">${I[c.icon] || I.tool}</span>`; };
const canSee = x => x.visibility !== 'private' || !x.owner || x.owner === S.me?.key;
const visibleProjects = () => S.projects.filter(canSee);
const loggedSince = (p, from) => (p.timeLog || []).filter(x => x.date >= from).reduce((a, x) => a + (Number(x.hours) || 0), 0);
const hobbyHours = (hid, from) => visibleProjects().filter(p => isHobby(p) && p.hobby === hid).reduce((a, p) => a + loggedSince(p, from), 0);
const catUse = id => S.jobs.filter(j => j.category === id).length + S.projects.filter(p => !isHobby(p) && p.category === id).length;
const whoTxt = k => !k || k === 'either' ? 'Either' : person(k).name;

// Everything that lands on each day between from and to.
function calEntries(from, to) {
  const t = T(), out = [...custodyEntries(from, to)];
  for (const j of S.jobs) {
    const base = { kind: isItem(j) ? 'item' : 'job', title: j.name, color: isItem(j) ? '#6B8F47' : '#C8553D', icon: cat(j.category).icon, cls: 'c-' + cat(j.category).color, go: '#/job/' + j.id, sort: '99' };
    const late = j.nextDue && j.nextDue < t;
    // Overdue: show it on today. Fixed schedules keep their future dates; "from when done" ones can't be known until it's done.
    if (late && t >= from && t <= to) out.push({ ...base, date: t, sub: `Overdue · was due ${L.shortDate(j.nextDue, t)}`, late: true });
    if (late && j.countFrom !== 'fixed') continue;
    for (const d of L.jobDatesBetween(j, late ? L.addDays(t, 1) > from ? L.addDays(t, 1) : from : from, to)) out.push({ ...base, date: d, sub: isItem(j) ? 'Item · replace or still good' : 'To-do · ' + L.repeatText(j) });
  }
  for (const e of visibleEvents()) for (const o of L.eventOccurrences(e, from, to)) {
    for (let d = o.date < from ? from : o.date; d <= o.end && d <= to; d = L.addDays(d, 1)) {
      const multi = o.end > o.date;
      out.push({ date: d, kind: 'event', title: e.title, sub: `${e.type || 'Event'} · ${multi ? L.shortDate(o.date, t) + ' – ' + L.shortDate(o.end, t) : (e.allDay === false && e.start ? time12(e.start) + (e.end ? ' – ' + time12(e.end) : '') : 'All day')}${e.visibility === 'private' ? ' · just me' : ''}${e.away ? ' · away' : ''}`, color: '#3D5A6C', icon: evIcon(e), cls: 'c-slate', go: (isTrip(e) ? '#/trip/' : '#/event/') + e.id, sort: e.allDay === false && e.start ? e.start : '00', away: !!e.away, ostart: o.date, oend: o.end });
    }
  }
  for (const e of trips()) for (const l of bookingsOf(e.id).filter(b => b.kind === 'flight')) if (l.start && l.start >= from && l.start <= to)
    out.push({ date: l.start, kind: 'flight', title: `✈️ ${[l.flightNo || l.name, l.from && l.to ? l.from + ' → ' + l.to : ''].filter(Boolean).join(' · ') || 'Flight'}`, sub: `Flight${l.startTime ? ' · ' + time12(l.startTime) : ''} · ${e.title}`, color: '#3D5A6C', icon: 'trip', cls: 'c-slate', go: '#/trip/' + e.id, sort: l.startTime || '01' });
  for (const p of visibleProjects()) {
    const lk = pLook(p), hob = isHobby(p);
    for (const x of p.sessions || []) if (x.date >= from && x.date <= to) out.push({ date: x.date, kind: 'session', title: p.name, sub: `${hob ? lk.name : 'Project'} session · ${time12(x.start)} – ${time12(x.end)} (${L.hoursText(x.hours)})${x.note ? ' · ' + x.note : ''}`, color: hob ? HEX[lk.color] || '#3D5A6C' : '#E9C46A', icon: lk.icon || 'tool', cls: hob ? 'c-' + lk.color : 'c-wattle', go: '#/project/' + p.id, sort: x.start || '00' });
    for (const x of p.steps || []) if (x.due && !x.done && x.due >= from && x.due <= to) out.push({ date: x.due, kind: 'task', title: x.text, sub: `Task · ${p.name}${x.who && x.who !== 'either' ? ' · ' + person(x.who).name : ''}`, color: '#B5462F', icon: 'jobs', cls: 'c-terra', go: '#/project/' + p.id, sort: '97' });
    for (const x of p.prep || []) if (!x.done && x.date >= from && x.date <= to) out.push({ date: x.date, kind: 'prep', title: x.text, sub: 'Get ready · ' + p.name, color: '#A0703C', icon: 'bell', cls: 'c-ochre', go: '#/project/' + p.id, sort: '98' });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.sort.localeCompare(b.sort));
}
const entryRow = e => `<button class="row" data-act="go" data-to="${e.go}"><span class="badge sm ${e.cls}">${I[e.icon] || I.event}</span><div style="flex:1;min-width:0"><div class="rt" style="font-weight:700;font-size:14px">${esc(e.title)}</div><div class="rs">${esc(e.sub)}</div></div></button>`;

function homeWeek(t) {
  const end = L.addDays(t, 6), all = calEntries(t, end);
  const rows = all.filter(e => e.kind !== 'job' && e.kind !== 'item');
  const chores = L.summary(S.jobs, t).week; // same count as the "7 days" tile
  return `<div class="lab">This week <button data-act="go" data-to="#/calendar">Calendar</button></div>
  <div class="box">${rows.slice(0, 6).map(e => entryRow({ ...e, sub: (e.date === t ? 'Today' : L.niceDate(e.date, t)) + ' · ' + e.sub })).join('')}
  ${rows.length ? '' : '<div class="row"><span class="rs" style="flex:1">No events, sessions or project tasks this week.</span></div>'}
  ${chores ? `<button class="row" data-act="filter" data-f="week">${I.jobs.replace('<svg', '<svg class="ri"')}<span class="rt" style="flex:1">${chores} to-do${chores > 1 ? 's' : ''} due in the next 7 days</span><span class="end">${I.right.replace('<svg', '<svg width="16" height="16"')}</span></button>` : ''}</div>`;
}
function homeProjects(t) {
  const vp = visibleProjects(), act = vp.filter(p => p.status === 'active'), planned = vp.filter(p => p.status === 'planned');
  if (!act.length && !planned.length) return '';
  const byNext = (a, b) => ((pNext(a)?.date || '9') + (isHobby(a) ? 1 : 0)).localeCompare((pNext(b)?.date || '9') + (isHobby(b) ? 1 : 0));
  const p = [...act].sort(byNext)[0] || planned[0], nx = pNext(p), est = Number(p.estHours) || 0, lg = pLogged(p);
  const others = act.length + planned.length - 1;
  if (p.ongoing) return `<div class="lab">Projects <button data-act="go" data-to="#/projects">All</button></div>
  <button class="card" data-act="go" data-to="#/project/${p.id}" style="flex-direction:column;align-items:stretch;gap:10px">
    <div style="display:flex;gap:12px;align-items:center">${pBadge(p)}<div class="ct"><div class="t">${esc(p.name)}</div><div class="s">${esc(pLook(p).name)} · ongoing · ${L.hoursText(loggedSince(p, t.slice(0, 7) + '-01'))} this month</div></div></div>
    ${nx ? `<div class="banner" style="margin:0;display:flex;gap:8px;align-items:center">${I.timer.replace('<svg', '<svg width="16" height="16"')}Next session: ${esc(L.niceDate(nx.date, t))}, ${esc(time12(nx.start))} – ${esc(time12(nx.end))}</div>` : `<div class="hint">No sessions booked yet</div>`}
    ${others > 0 ? `<div class="hint">${others} more project${others > 1 ? 's' : ''} on the go or planned</div>` : ''}
  </button>`;
  return `<div class="lab">Projects <button data-act="go" data-to="#/projects">All</button></div>
  <button class="card" data-act="go" data-to="#/project/${p.id}" style="flex-direction:column;align-items:stretch;gap:10px">
    <div style="display:flex;gap:12px;align-items:center">${pBadge(p)}<div class="ct"><div class="t">${esc(p.name)}</div><div class="s">${esc(PSTATUS[p.status])} · ${hrs(lg, p)} of ${hrs(est, p)}${p.steps?.length ? ` · ${p.steps.filter(x => x.done).length}/${p.steps.length} tasks` : ''}</div></div></div>
    <div class="hbar"><span style="width:${est ? Math.min(100, Math.round(lg / est * 100)) : 0}%;background:${HEX[pLook(p).color] || 'var(--wattle-d)'}"></span></div>
    ${nx ? `<div class="banner" style="margin:0;display:flex;gap:8px;align-items:center">${I.timer.replace('<svg', '<svg width="16" height="16"')}Next session: ${esc(L.niceDate(nx.date, t))}, ${esc(time12(nx.start))} – ${esc(time12(nx.end))}</div>` : `<div class="hint">No sessions booked yet</div>`}
    ${others > 0 ? `<div class="hint">${others} more project${others > 1 ? 's' : ''} on the go or planned</div>` : ''}
  </button>`;
}

function viewProjects() {
  const t = T(), f = S.pfilter || 'active', k = S.pkind || 'all';
  const yr = t.slice(0, 4) + '-01-01', mo = t.slice(0, 7) + '-01';
  const pool = visibleProjects().filter(p => k === 'all' || (k === 'hobby' ? isHobby(p) : !isHobby(p)));
  const sets = { active: pool.filter(p => p.status === 'active' || p.status === 'planned'), idea: pool.filter(p => p.status === 'idea'), hold: pool.filter(p => p.status === 'hold'), done: pool.filter(p => p.status === 'done') };
  const chip = (key, l) => `<button class="chip ${f === key ? 'on' : ''}" data-act="pfilter" data-f="${key}">${l} ${sets[key].length}</button>`;
  const card = p => {
    const est = Number(p.estHours) || 0, lg = pLogged(p), nx = pNext(p), lk = pLook(p);
    const tasks = p.steps?.length ? ` · ${p.steps.filter(x => x.done).length}/${p.steps.length} tasks` : '';
    const next = nx ? 'Next session ' + L.niceDate(nx.date, t) : 'No sessions booked';
    const sub = p.status === 'done' ? `Finished ${p.finishedAt ? L.niceDate(p.finishedAt, t) : ''} · took ${hrs(lg, p)}${est ? ` (est ${hrs(est, p)})` : ''}`
      : p.ongoing ? `Ongoing · ${L.hoursText(loggedSince(p, mo))} this month · ${next}` : `${next}${tasks}`;
    const pillTxt = p.ongoing && p.status === 'active' ? 'Ongoing' : PSTATUS[p.status];
    return `<button class="card" data-act="go" data-to="#/project/${p.id}" style="flex-direction:column;align-items:stretch;gap:8px">
      <div style="display:flex;gap:12px;align-items:center">${pBadge(p)}<div class="ct"><div class="t">${esc(p.name)}${p.visibility === 'private' ? ' <span class="hint">· just me</span>' : ''}</div><div class="s">${esc(sub)}</div></div><span class="pill ${p.status === 'active' ? 'p-ok' : 'p-soon'}" style="${p.status === 'planned' || p.status === 'idea' ? 'background:#E3E5EE;color:var(--ink)' : ''}">${pillTxt}</span></div>
      ${p.ongoing ? '' : `<div style="display:flex;align-items:center;gap:10px"><div class="hbar" style="flex:1"><span style="width:${est ? Math.min(100, Math.round(lg / est * 100)) : 0}%;background:${HEX[lk.color] || 'var(--ink)'}"></span></div><span class="hint" style="font-weight:700;color:var(--ink)">${est ? (p.status === 'active' ? hrs(lg, p) + ' / ' : '') + hrsBoth(est, p) : hrs(lg, p) + ' logged'}</span></div>`}</button>`;
  };
  let body = '';
  if (k === 'hobby') {
    const list = sets[f];
    const groups = hobbies().map(h => ({ h, ps: list.filter(p => p.hobby === h.id) }));
    const orphans = list.filter(p => !hobbies().some(h => h.id === p.hobby));
    if (orphans.length) groups.push({ h: { id: '', name: 'Other hobbies', color: 'ink', icon: 'film' }, ps: orphans });
    body = groups.filter(g => g.ps.length || (f === 'active' && g.h.id)).map(({ h, ps }) => `<div class="lab" style="display:flex;align-items:center;gap:8px"><span class="badge sm c-${h.color}" style="width:26px;height:26px;border-radius:8px">${I[h.icon] || I.film}</span><span style="flex:1">${esc(h.name)}</span><span>${L.hoursText(hobbyHours(h.id, yr))} this year</span></div>
      ${ps.length ? `<div class="list">${ps.map(card).join('')}</div>` : ''}
      ${h.id && f === 'active' ? `<button class="card" data-act="go" data-to="#/pnew?hobby=${encodeURIComponent(h.id)}" style="justify-content:center;color:var(--terra-d);font-weight:700;border:1.5px dashed #CFC6B4;box-shadow:none;background:transparent;margin-top:${ps.length ? 8 : 0}px">+ ${esc(h.name)} project</button>` : ''}`).join('');
    if (f === 'active') body += `<button class="row" data-act="newhobby" style="margin-top:14px;color:var(--terra-d);font-weight:700;justify-content:center">+ New hobby</button>`;
  } else if (f === 'active') {
    const a = sets.active.filter(p => p.status === 'active'), pl = sets.active.filter(p => p.status === 'planned');
    body = (a.length ? `<div class="lab">In progress · ${a.length}</div><div class="list">${a.map(card).join('')}</div>` : '') +
      (pl.length ? `<div class="lab">Planned · ${pl.length} <span>${hrs(pl.reduce((s, p) => s + (Number(p.estHours) || 0), 0))}</span></div><div class="list">${pl.map(card).join('')}</div>` : '');
  } else body = sets[f].length ? `<div class="list" style="margin-top:8px">${sets[f].map(card).join('')}</div>` : '';
  const seg = (key, l) => `<button class="${k === key ? 'on' : ''}" data-act="pkind" data-k="${key}">${l}</button>`;
  return `<div class="wrap"><div class="top"><div><div class="sub">House projects and hobbies</div><h1>Projects</h1></div></div>
  <div class="seg" style="margin-bottom:10px">${seg('all', 'All')}${seg('house', 'House')}${seg('hobby', 'Hobbies')}</div>
  <div class="chips">${chip('active', 'Active')}${chip('idea', 'Ideas')}${chip('hold', 'On hold')}${chip('done', 'Done')}</div>
  ${body || `<div class="empty">${f === 'active' ? 'No projects yet. Tap + to add one, like “Pave behind the shed” or a video edit.' : 'Nothing here.'}</div>`}
  </div>${nav()}<button class="fab" data-act="go" data-to="#/pnew${k === 'hobby' ? '?kind=hobby' : ''}" aria-label="Add project">${I.plus}</button>`;
}

function viewProject(id) {
  const p = findProj(id), t = T();
  if (!p || !canSee(p)) return `<div class="wrap"><div class="top"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button></div><div class="empty">That project has been deleted.</div></div>${nav()}`;
  const lk = pLook(p), est = Number(p.estHours) || 0, lg = pLogged(p), bk = pBooked(p), spent = pSpent(p), stepsEst = pStepsEst(p);
  const sess = [...(p.sessions || [])].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  const unit = p.unitPref || 'hours', on = p.ongoing;
  const sb = 'class="btn alt" style="box-shadow:none"';
  const btns = p.status === 'done'
    ? `<button ${sb} data-act="pstatus" data-id="${p.id}" data-s="active">Reopen</button><button class="btn" data-act="logtime" data-id="${p.id}">+ Log time</button>`
    : on ? (p.status === 'active' ? `<button class="btn" data-act="logtime" data-id="${p.id}">+ Log time</button><button ${sb} data-act="pstatus" data-id="${p.id}" data-s="hold">Pause</button>` : `<button class="btn" data-act="pstatus" data-id="${p.id}" data-s="active">${p.status === 'hold' ? 'Resume' : 'Start'}</button><button ${sb} data-act="logtime" data-id="${p.id}">+ Log time</button>`)
    : p.status === 'active'
      ? `<button class="btn" data-act="logtime" data-id="${p.id}">+ Log time</button><button ${sb} data-act="pstatus" data-id="${p.id}" data-s="done">Mark finished</button>`
      : `<button class="btn" data-act="pstatus" data-id="${p.id}" data-s="active">Start project</button><button ${sb} data-act="logtime" data-id="${p.id}">+ Log time</button>`;
  const delBtn = (kind, i) => `<button class="x" data-act="pdel" data-id="${p.id}" data-k="${kind}" data-i="${i}" aria-label="Remove">×</button>`;
  const pill = x => `<span class="pill" style="background:#fff;color:var(--ink)">${x}</span>`;
  const minis = on
    ? `<div class="mini"><b style="color:var(--gum-d)">${L.hoursText(loggedSince(p, t.slice(0, 7) + '-01'))}</b><span>This month</span></div><div class="mini"><b>${L.hoursText(loggedSince(p, t.slice(0, 4) + '-01-01'))}</b><span>This year</span></div><div class="mini"><b>${L.hoursText(lg)}</b><span>All time</span></div>`
    : `<div class="mini"><b>${est ? hrs(est, p) : '–'}</b><span>Estimate</span></div><div class="mini"><b style="color:var(--gum-d)">${hrs(lg, p)}</b><span>Logged</span></div><div class="mini"><b>${spent ? money(spent) : '–'}</b><span>${p.budget ? 'of ' + money(p.budget) : 'Spent'}</span></div>`;
  const taskRow = (x, i) => {
    const meta = [x.hours ? hrs(x.hours, p) : '', x.due ? (x.due < t && !x.done ? 'was due ' : 'due ') + L.shortDate(x.due, t) : '', x.who && x.who !== 'either' ? person(x.who).name : '', x.note ? 'note' : ''].filter(Boolean).join(' · ');
    return `<div class="step ${x.done ? 'on' : ''}"><button class="cb ${x.done ? 'on' : ''}" data-act="ptoggle" data-id="${p.id}" data-k="steps" data-i="${i}" aria-label="Tick task">${I.tick}</button><button class="tasktxt" data-act="ptask" data-id="${p.id}" data-i="${i}"><span>${esc(x.text)}</span>${meta ? `<small class="${x.due && x.due < t && !x.done ? 'lateTxt' : ''}">${esc(meta)}</small>` : ''}</button>${delBtn('steps', i)}</div>`;
  };
  return `<div class="wrap">
  <div class="dhead c-${lk.color}" style="color:var(--ink)">
    <div class="dtop"><button class="iconbtn" data-act="back" aria-label="Back">${I.back}</button><button class="iconbtn" data-act="go" data-to="#/pedit/${p.id}" aria-label="Edit project">${I.edit}</button></div>
    <div><div class="sub" style="font-weight:700">${isHobby(p) ? 'Hobby · ' : ''}${esc(lk.name)}</div><h1 class="hd" style="margin:2px 0 0;font-size:28px;line-height:1.08">${esc(p.name)}</h1></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${pill(on && p.status === 'active' ? 'Ongoing' : PSTATUS[p.status])}${pill(p.assignee && p.assignee !== 'either' ? esc(person(p.assignee).name) : 'Shaun or Lyndsey')}${p.visibility === 'private' ? pill('Just me') : ''}${p.budget && !on ? pill('Budget ' + money(p.budget)) : ''}</div>
    <div class="btns">${btns}</div>
  </div>
  <div class="minis" style="margin-top:14px">${minis}</div>
  ${p.status === 'done' && est ? `<div class="banner" style="background:var(--gum-l);color:var(--gum-d)">Estimate ${hrs(est, p)}, actual ${hrs(lg, p)}${lg > est ? ` (${hrs(lg - est, p)} over)` : lg < est ? ` (${hrs(est - lg, p)} under)` : ' (spot on)'}.</div>` : ''}
  ${on ? '' : `<div class="box" style="margin-top:10px;padding:8px 12px;display:flex;align-items:center;gap:10px"><span class="hint" style="flex:1">Show times in</span><div class="seg" style="flex:1.4">${['hours', 'days', 'weeks'].map(u => `<button class="${unit === u ? 'on' : ''}" data-act="punit" data-id="${p.id}" data-u="${u}">${u[0].toUpperCase() + u.slice(1)}</button>`).join('')}</div></div>`}

  <div class="lab">Tasks${p.steps?.length ? ` · ${p.steps.filter(x => x.done).length}/${p.steps.length}` : ''} ${stepsEst ? `<span>${hrs(stepsEst, p)}${est && Math.abs(stepsEst - est) > 0.05 ? ` (estimate ${hrs(est, p)})` : ''}</span>` : '<span>tap a task for date, who, notes</span>'}</div>
  <div class="box">${(p.steps || []).map(taskRow).join('')}
  <form class="addstep" data-form="pstep" data-id="${p.id}"><input name="text" placeholder="Add task" aria-label="Task" maxlength="300"><input name="hours" type="number" min="0" step="0.5" placeholder="hrs" aria-label="Estimated hours" style="flex:0 0 64px"><button class="iconbtn" aria-label="Add task" style="box-shadow:none;background:var(--soft)">${I.plus}</button></form></div>

  <div class="lab">Work sessions <span>shows on Calendar</span></div>
  <div class="box">${sess.map(x => `<div class="row" style="${x.date < t ? 'opacity:.6' : ''}">${I.cal.replace('<svg', '<svg class="ri"')}<div style="flex:1"><div class="rt">${esc(L.niceDate(x.date, t))} · ${esc(time12(x.start))} – ${esc(time12(x.end))}</div><div class="rs">${L.hoursText(x.hours)} booked${x.note ? ' · ' + esc(x.note) : ''}</div></div>${delBtn('sessions', (p.sessions || []).indexOf(x))}</div>`).join('')}
  <button class="row" data-act="session" data-id="${p.id}" style="color:var(--terra-d);font-weight:700">+ Book a session</button></div>
  ${est && !on ? `<div class="hint" style="margin:6px 4px">${hrs(bk, p)} booked of ${hrs(est, p)} estimate${est > bk ? ` · ${hrs(est - bk, p)} still to book` : ''}</div>` : ''}

  <div class="lab">${isHobby(p) ? 'Gear &amp; costs' : 'Materials &amp; costs'} ${spent ? `<span>${money(spent)}</span>` : ''}</div>
  <div class="box">${(p.materials || []).map((x, i) => `<div class="step ${x.done ? 'on' : ''}"><button class="cb ${x.done ? 'on' : ''}" data-act="ptoggle" data-id="${p.id}" data-k="materials" data-i="${i}" aria-label="Tick bought">${I.tick}</button><div style="flex:1"><span>${esc(x.text)}</span>${x.qty ? `<div class="rs">${esc(x.qty)}</div>` : ''}</div>${x.cost ? `<span class="hint" style="font-weight:700;color:var(--ink)">${money(x.cost)}</span>` : ''}${delBtn('materials', i)}</div>`).join('')}
  <form class="addstep" data-form="pmat" data-id="${p.id}" style="flex-wrap:wrap"><input name="text" placeholder="${isHobby(p) ? 'Add gear, e.g. Music licence' : 'Add material'}" aria-label="Material" maxlength="150" style="flex-basis:100%"><input name="qty" placeholder="Qty (optional)" aria-label="Quantity" maxlength="30"><input name="cost" type="number" min="0" step="0.01" placeholder="$" aria-label="Cost" style="flex:0 0 80px"><button class="iconbtn" aria-label="Add material" style="box-shadow:none;background:var(--soft)">${I.plus}</button></form></div>

  <div class="lab">Get ready <span>reminds you on the day</span></div>
  <div class="box">${(p.prep || []).map((x, i) => `<div class="step ${x.done ? 'on' : ''}"><button class="cb ${x.done ? 'on' : ''}" data-act="ptoggle" data-id="${p.id}" data-k="prep" data-i="${i}" aria-label="Tick done">${I.tick}</button><div style="flex:1"><span>${esc(x.text)}</span><div class="rs">${esc(L.niceDate(x.date, t))}</div></div>${delBtn('prep', i)}</div>`).join('')}
  <form class="addstep" data-form="pprep" data-id="${p.id}" style="flex-wrap:wrap"><input name="text" placeholder="${isHobby(p) ? 'e.g. Back up the SD cards' : 'e.g. Order pavers'}" aria-label="Prep task" maxlength="200" style="flex-basis:100%"><input name="date" type="date" aria-label="Remind on" required><button class="iconbtn" aria-label="Add prep reminder" style="box-shadow:none;background:var(--soft)">${I.plus}</button></form></div>

  <div class="lab">Time log ${lg ? `<span>${hrs(lg, p)}</span>` : ''}</div>
  <div class="box">${[...(p.timeLog || [])].map((x, i) => ({ ...x, i })).sort((a, b) => b.date.localeCompare(a.date)).map(x => `<div class="row">${I.timer.replace('<svg', '<svg class="ri"')}<div style="flex:1"><div class="rt">${L.hoursText(x.hours)} · ${esc(L.niceDate(x.date, t))}</div><div class="rs">${esc(person(x.by).name)}${x.note ? ' · ' + esc(x.note) : ''}</div></div>${delBtn('timeLog', x.i)}</div>`).join('') || `<div class="empty" style="padding:14px">Tap “+ Log time” after each session.${on ? '' : ' When it\'s finished you\'ll see estimate vs actual.'}</div>`}</div>

  <div class="lab">Notes</div>
  <div class="box"><textarea class="notes" placeholder="Add note" data-change="pnotes" data-id="${p.id}" aria-label="Project notes">${esc(p.notes || '')}</textarea></div>
  <div class="meta"><span>Added by ${esc(person(p.createdBy).name)}${p.createdAt ? ' on ' + esc(L.niceDate(p.createdAt.slice(0, 10), t)) : ''}</span><button class="iconbtn" style="box-shadow:none;background:none" data-act="pdelete" data-id="${p.id}" aria-label="Delete project">${I.trash}</button></div>
  </div>${nav()}`;
}

function viewProjectEdit(id, params) {
  if (!S.edProj || S.edProj._for !== (id || 'new')) {
    const src = id ? findProj(id) : null;
    const unit = src?.unitPref || 'hours';
    const hq = params?.get('hobby'), kq = params?.get('kind');
    S.edProj = src ? { ...clone(src), kind: src.kind || 'house', estN: src.estHours ? Math.round((unit === 'days' ? src.estHours / perDay() : unit === 'weeks' ? src.estHours / (perDay() * perWeek()) : src.estHours) * 10) / 10 : '', estU: unit }
      : { name: '', kind: hq || kq === 'hobby' ? 'hobby' : 'house', hobby: hq || hobbies()[0]?.id || '', ongoing: false, category: 'house', status: 'planned', estN: '', estU: 'hours', budget: '', assignee: S.me.key, visibility: 'shared', notes: '' };
    S.edProj._for = id || 'new';
  }
  const e = S.edProj, hob = e.kind === 'hobby';
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
  const segB = (f, v, l) => `<button type="button" class="${(e[f] || '') === v ? 'on' : ''}" data-act="pseg" data-f="${f}" data-v="${v}">${esc(l)}</button>`;
  return `<div class="wrap"><form data-form="project" data-id="${id || ''}" class="form" novalidate>
  <div class="fbar"><button type="button" data-act="back">Cancel</button><span class="hd" style="font-size:17px">${id ? 'Edit' : 'New'} project</span><button class="save" type="submit">Save</button></div>
  <div class="seg">${segB('kind', 'house', 'House')}${segB('kind', 'hobby', 'Hobby')}</div>
  <div class="grp"><label for="p-name">Name</label><input id="p-name" class="field" name="name" value="${esc(e.name)}" maxlength="80" placeholder="${hob ? 'e.g. Philippines 2025 video' : 'e.g. Pave behind the shed'}"><div class="err" id="pname-err" hidden>Give it a name first</div></div>
  ${hob ? `<div class="grp"><label for="p-hob">Hobby</label><div class="inline"><select id="p-hob" class="field" name="hobby" style="flex:1">${hobbies().map(h => opt(h.id, h.name, e.hobby)).join('')}${e.hobby && !hobbies().some(h => h.id === e.hobby) ? opt(e.hobby, 'Other hobby', e.hobby) : ''}</select><button type="button" class="chip" data-act="newhobby" data-inform="1">+ New</button></div></div>
  <label class="check"><input type="checkbox" name="ongoing" data-change="pongoing" ${e.ongoing ? 'checked' : ''}> Ongoing: no finish line or estimate</label>`
    : `<div class="grp"><label for="p-cat">Category</label><select id="p-cat" class="field" name="category">${cats().map(c => opt(c.id, c.name, e.category)).join('')}</select></div>`}
  <div class="grp"><label for="p-st">Status</label><select id="p-st" class="field" name="status">${Object.entries(PSTATUS).map(([k, l]) => opt(k, k === 'active' && hob && e.ongoing ? 'Active (ongoing)' : l, e.status)).join('')}</select></div>
  ${hob && e.ongoing ? '' : `<div class="grp"><span class="l">Estimated time (optional)</span><div class="inline"><input class="field" style="width:90px;text-align:center;font-weight:700" type="number" min="0" step="0.5" name="estN" value="${esc(e.estN)}" aria-label="Estimate"><select class="field" name="estU" aria-label="Unit">${opt('hours', 'hours', e.estU)}${opt('days', 'days', e.estU)}${opt('weeks', 'weeks', e.estU)}</select></div><span class="hint">A day = ${perDay()} hours, a week = ${perWeek()} days (change in Settings).</span></div>
  <div class="grp"><label for="p-bud">Budget (optional)</label><input id="p-bud" class="field" type="number" min="0" step="0.01" name="budget" value="${esc(e.budget ?? '')}" placeholder="$"></div>`}
  <div class="grp"><span class="l">Whose project</span><div class="seg">${store.people.map(x => segB('assignee', x.key, x.name)).join('')}${segB('assignee', 'either', 'Both')}</div></div>
  <div class="grp"><span class="l">Who can see it</span><div class="seg">${segB('visibility', 'shared', 'Both of us')}${segB('visibility', 'private', 'Just me')}</div>${e.owner && e.owner !== S.me.key ? '' : ''}</div>
  <div class="grp"><label for="p-notes">Notes</label><textarea id="p-notes" class="field" name="notes">${esc(e.notes || '')}</textarea></div>
  <button class="btn terra" type="submit">Save</button></form></div>`;
}

function viewCalendar() {
  const t = T();
  if (!S.cal) S.cal = { month: t.slice(0, 7), sel: t, view: 'month' };
  const c = S.cal;
  const first = c.month + '-01', last = L.addDays(L.addMonths(first, 1), -1);
  const lead = (L.weekday(first) + 6) % 7;
  const ents = calEntries(first, last);
  const byDay = {}; for (const e of ents) (byDay[e.date] = byDay[e.date] || []).push(e);
  const title = new Intl.DateTimeFormat('en-AU', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(L.parse(first));
  let grid = '';
  for (let i = 0; i < lead; i++) grid += '<div></div>';
  for (let d = first; d <= last; d = L.addDays(d, 1)) {
    const es = byDay[d] || [], away = es.some(e => e.away), sel = d === c.sel, today = d === t;
    const dots = [...new Set(es.map(e => e.color))].slice(0, 4).map(col => `<i style="background:${col}"></i>`).join('');
    grid += `<button class="cday${sel ? ' sel' : ''}${away ? ' away' : ''}${today ? ' today' : ''}${L.custodyMine(custody(), d) ? ' kidswk' : ''}" data-act="cday" data-d="${d}" aria-label="${L.niceDate(d, t)}${es.length ? ', ' + es.length + ' things' : ''}"><span>${Number(d.slice(8))}</span><span class="dots">${dots}</span></button>`;
  }
  let lower;
  if (c.view === 'agenda') {
    const ag = calEntries(t, L.addDays(t, 60)); const g = {};
    for (const e of ag) (g[e.date] = g[e.date] || []).push(e);
    lower = Object.keys(g).map(d => `<div class="lab">${d === t ? 'Today' : esc(L.niceDate(d, t))}</div><div class="box">${g[d].map(entryRow).join('')}</div>`).join('') || '<div class="empty">Nothing in the next 60 days.</div>';
  } else {
    const es = calEntries(c.sel, c.sel);
    lower = `<div class="lab">${c.sel === t ? 'Today' : esc(L.niceDate(c.sel, t))} <button data-act="go" data-to="#/event/new?date=${c.sel}">+ Event this day</button></div>${es.length ? `<div class="box">${es.map(entryRow).join('')}</div>` : '<div class="empty" style="padding:14px">Nothing on this day.</div>'}`;
  }
  return `<div class="wrap">
  <div class="top"><h1>${esc(title)}</h1><div class="calnav"><button class="iconbtn" data-act="calplan" aria-label="Print a planner" style="font-size:18px">🖨</button><button class="iconbtn" data-act="cmonth" data-n="-1" aria-label="Previous month">${I.left}</button><button class="chip" data-act="ctoday">Today</button><button class="iconbtn" data-act="cmonth" data-n="1" aria-label="Next month">${I.right}</button></div></div>
  <div class="seg" style="margin-bottom:10px"><button class="${c.view !== 'agenda' ? 'on' : ''}" data-act="cview" data-v="month">Month</button><button class="${c.view === 'agenda' ? 'on' : ''}" data-act="cview" data-v="agenda">Agenda</button></div>
  ${c.view !== 'agenda' ? `<div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<div class="cdow">${d}</div>`).join('')}${grid}</div>
  <div class="legend" style="margin:8px 4px;flex-wrap:wrap"><span><i class="lg" style="background:#C8553D"></i>To Do</span><span><i class="lg" style="background:#6B8F47"></i>Items</span><span><i class="lg" style="background:#3D5A6C"></i>Events</span><span><i class="lg" style="background:#E9C46A"></i>Projects</span><span><i class="lg" style="background:#A0703C"></i>Get ready</span><span><i class="lg" style="background:var(--slate-l);width:14px;border-radius:3px"></i>Away</span></div>` : ''}
  ${lower}
  </div>${nav()}<button class="fab" data-act="go" data-to="#/event/new?date=${c.sel}" aria-label="Add event" style="width:auto;padding:0 18px;gap:6px;font-weight:700">${I.plus}Event</button>`;
}

function viewEventEdit(id, params) {
  const t = T();
  if (!S.edEv || S.edEv._for !== (id || 'new')) {
    const src = id ? findEv(id) : null;
    S.edEv = src ? clone(src) : { title: '', type: params.get('type') || 'Hobby', date: params.get('date') || t, endDate: '', allDay: true, start: '09:00', end: '12:00', repeat: 'none', until: '', visibility: 'shared', away: false, remind: 'none', notes: '' };
    S.edEv.range = !!S.edEv.endDate && S.edEv.endDate !== S.edEv.date;
    if (!src && S.edEv.type === 'Holiday') { S.edEv.range = true; S.edEv.away = true; S.edEv.endDate = L.addDays(S.edEv.date, 6); }
    const gq = !src && params.get('goal') && findGoal(params.get('goal'));
    if (gq) { S.edEv.goal = gq.id; S.edEv.title = gq.name; if (gq.days) S.edEv.endDate = L.addDays(S.edEv.date, Number(gq.days) - 1); if (gq.visibility === 'private') S.edEv.visibility = 'private'; }
    S.edEv._for = id || 'new';
  }
  const e = S.edEv;
  const opt = (v, l, cur) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
  return `<div class="wrap"><form data-form="event" data-id="${id || ''}" class="form" novalidate>
  <div class="fbar"><button type="button" data-act="back">Cancel</button><span class="hd" style="font-size:17px">${id ? 'Edit' : 'Add'} event</span><button class="save" type="submit">Save</button></div>
  <div class="grp"><label for="e-title">What</label><input id="e-title" class="field" name="title" value="${esc(e.title)}" maxlength="80" placeholder="e.g. Philippines video edit"><div class="err" id="etitle-err" hidden>Give it a name first</div></div>
  <div class="chips" style="flex-wrap:wrap">${evTypes().map(x => `<button type="button" class="chip ${e.type === x ? 'on' : ''}" data-act="evtype" data-v="${esc(x)}">${esc(x)}</button>`).join('')}<button type="button" class="chip" data-act="evnewtype">+ New type</button></div>
  <div class="seg"><button type="button" class="${!e.range ? 'on' : ''}" data-act="evrange" data-v="0">One day</button><button type="button" class="${e.range ? 'on' : ''}" data-act="evrange" data-v="1">Date range</button></div>
  <div class="inline"><div class="grp" style="flex:1"><label for="e-date">${e.range ? 'From' : 'Date'}</label><input id="e-date" class="field" type="date" name="date" value="${esc(e.date)}"></div>
  ${e.range ? `<div class="grp" style="flex:1"><label for="e-end">To</label><input id="e-end" class="field" type="date" name="endDate" value="${esc(e.endDate || e.date)}" min="${esc(e.date || '')}"></div>` : ''}</div>
  <label class="check"><input type="checkbox" name="allDay" data-change="allday" ${e.allDay !== false ? 'checked' : ''}> All day</label>
  ${e.allDay === false ? `<div class="inline"><div class="grp" style="flex:1"><label for="e-s">Starts</label><input id="e-s" class="field" type="time" name="start" value="${esc(e.start || '09:00')}"></div><div class="grp" style="flex:1"><label for="e-e">Ends</label><input id="e-e" class="field" type="time" name="end" value="${esc(e.end || '12:00')}"></div></div>` : ''}
  <div class="hint" style="font-weight:700;color:var(--ink);margin-bottom:-8px">Optional</div>
  <div class="inline"><div class="grp" style="flex:1"><label for="e-rep">Repeat</label><select id="e-rep" class="field" name="repeat" data-change="evrepeat">${opt('none', 'Does not repeat', e.repeat)}${opt('weekly', 'Weekly', e.repeat)}${opt('fortnightly', 'Fortnightly', e.repeat)}${opt('monthly', 'Monthly', e.repeat)}${opt('yearly', 'Yearly', e.repeat)}</select></div>
  ${e.repeat && e.repeat !== 'none' ? `<div class="grp" style="flex:1"><label for="e-until">Until (optional)</label><input id="e-until" class="field" type="date" name="until" value="${esc(e.until || '')}"></div>` : ''}</div>
  <div class="grp"><label for="e-rem">Remind me</label><select id="e-rem" class="field" name="remind">${Object.entries(L.EVENT_REMIND).map(([k, l]) => opt(k, l, e.remind)).join('')}</select></div>
  <div class="grp"><span class="l">Who can see it</span><div class="seg"><button type="button" class="${e.visibility !== 'private' ? 'on' : ''}" data-act="evvis" data-v="shared">Both of us</button><button type="button" class="${e.visibility === 'private' ? 'on' : ''}" data-act="evvis" data-v="private">Just me</button></div></div>
  <label class="check"><input type="checkbox" name="away" ${e.away ? 'checked' : ''}> Away: pause chore reminders on these days</label>
  <div class="grp"><label for="e-notes">Notes</label><textarea id="e-notes" class="field" name="notes">${esc(e.notes || '')}</textarea></div>
  <button class="btn terra" type="submit">Save</button>
  ${id ? `<button type="button" class="btn ghost" style="color:var(--late-d)" data-act="evdelete" data-id="${id}">Delete event</button>` : ''}
  </form></div>`;
}
function syncEvForm() {
  const f = document.querySelector('[data-form=event]'); if (!f || !S.edEv) return;
  const fd = new FormData(f);
  for (const k of ['title', 'date', 'endDate', 'start', 'end', 'repeat', 'until', 'remind', 'notes']) if (fd.has(k)) S.edEv[k] = fd.get(k);
  S.edEv.allDay = fd.has('allDay'); S.edEv.away = fd.has('away');
}
function syncIdeaSheet() {
  if (!S.sheet || S.sheet.type !== 'idea') return;
  const g = id => document.getElementById(id);
  if (g('id-t')) { S.sheet.text = g('id-t').value; S.sheet.cost = g('id-c').value; S.sheet.link = g('id-l').value; S.sheet.note = g('id-n').value; }
}
function syncPitemSheet() {
  if (!S.sheet || S.sheet.type !== 'pitem') return;
  const g = id => document.getElementById(id);
  if (g('pi-t')) { S.sheet.text = g('pi-t').value; S.sheet.qty = g('pi-q').value; if (g('pi-p')) S.sheet.power = g('pi-p').value; }
}
function syncTaskSheet() {
  if (!S.sheet || S.sheet.type !== 'task') return;
  const g = id => document.getElementById(id);
  if (g('tk-t')) { S.sheet.text = g('tk-t').value; S.sheet.hours = g('tk-h').value; S.sheet.due = g('tk-d').value; S.sheet.note = g('tk-n').value; }
}
function syncProjForm() {
  const f = document.querySelector('[data-form=project]'); if (!f || !S.edProj) return;
  const fd = new FormData(f);
  for (const k of ['name', 'category', 'hobby', 'status', 'estN', 'estU', 'budget', 'notes']) if (fd.has(k)) S.edProj[k] = fd.get(k);
  if (S.edProj.kind === 'hobby') S.edProj.ongoing = fd.has('ongoing');
}

// ---------- sheets ----------
function sheetHtml() {
  const sh = S.sheet; if (!sh) return '';
  const t = T();
  if (sh.type === 'logtime' || sh.type === 'session') {
    const p = findProj(sh.id); if (!p) return '';
    if (sh.type === 'logtime') return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Log time" data-stop>
    <div class="grab"></div><div><h2>Log time</h2><div class="hint" style="margin-top:4px;font-size:13px">${esc(p.name)} · ${hrs(pLogged(p), p)} logged so far</div></div>
    <div class="opts">${[1, 2, 3, 4, 6].map(n => `<button class="opt ${Number(sh.hours) === n ? 'on' : ''}" data-act="lthours" data-n="${n}">${n}h</button>`).join('')}</div>
    <div class="inline"><div class="grp" style="flex:1"><label for="lt-h">Hours</label><input id="lt-h" class="field" type="number" min="0.25" step="0.25" value="${esc(sh.hours)}" data-change="lth"></div><div class="grp" style="flex:1.4"><label for="lt-d">Date</label><input id="lt-d" class="field" type="date" max="${t}" value="${esc(sh.date)}" data-change="ltd"></div></div>
    <div class="grp"><label for="lt-n">What got done (optional)</label><input id="lt-n" class="field" value="${esc(sh.note || '')}" data-change="ltn" maxlength="100" placeholder="e.g. Dug out and levelled base"></div>
    <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="dologtime">Log ${esc(L.hoursText(Number(sh.hours) || 0))}</button></div></div></div>`;
    const h = L.spanHours(sh.start, sh.end);
    const free = sh.date ? [...L.awayPeople(visibleEvents(), sh.date, store.people.map(x => x.key))] : [];
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Book a session" data-stop>
    <div class="grab"></div><div><h2>Book a work session</h2><div class="hint" style="margin-top:4px;font-size:13px">${esc(p.name)} · any day, weekends included</div></div>
    <div class="grp"><label for="ss-d">Day</label><input id="ss-d" class="field" type="date" min="${t}" value="${esc(sh.date)}" data-change="ssd"></div>
    <div class="inline"><div class="grp" style="flex:1"><label for="ss-s">From</label><input id="ss-s" class="field" type="time" value="${esc(sh.start)}" data-change="sss"></div><div class="grp" style="flex:1"><label for="ss-e">To</label><input id="ss-e" class="field" type="time" value="${esc(sh.end)}" data-change="sse"></div></div>
    <div class="grp"><label for="ss-n">Plan (optional)</label><input id="ss-n" class="field" value="${esc(sh.note || '')}" data-change="ssn" maxlength="80" placeholder="e.g. Lay first 10 m²"></div>
    <div class="preview">${h > 0 ? `<b>${esc(L.hoursText(h))}</b> on ${esc(L.niceDate(sh.date, t))}. Shows on the Calendar for both of you.` : 'End time needs to be after the start.'}${free.length ? ` Heads up: ${esc(free.map(k => person(k).name).join(' & '))} marked away that day.` : ''}</div>
    <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="dosession" ${h > 0 ? '' : 'disabled'}>Book it</button></div></div></div>`;
  }
  if (sh.type === 'bk') return bkSheet(sh);
  if (sh.type === 'permit') return permitSheet(sh);
  if (sh.type === 'flag') return flagSheet(sh);
  if (sh.type === 'print') return printSheet(sh);
  if (sh.type === 'copytrip') return copySheet(sh);
  if (sh.type === 'plan') return planSheet(sh);
  if (sh.type === 'bkimport') return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Import bookings" data-stop><div class="grab"></div><h2>Import bookings</h2>
  <div class="hint" style="margin-top:4px;font-size:13px">Paste an import code (for example one Claude made from your e-tickets). Bookings already on this trip are skipped.</div>
  <div class="grp"><textarea id="imp-t" class="field" style="min-height:140px;font-family:monospace;font-size:12px" placeholder='[{"kind":"flight", …}]'></textarea></div>
  ${sh.err ? `<div class="hint" style="color:var(--late-d)">${sh.err}</div>` : ''}
  <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="dobkimport">Import</button></div></div></div>`;
  if (sh.type === 'dayplan') { const e = findEv(sh.id); return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Day plan" data-stop><div class="grab"></div><div><h2>Plan for the day</h2><div class="hint" style="margin-top:4px;font-size:13px">${esc(e?.title || '')} · ${esc(L.niceDate(sh.d, T()))}</div></div><div class="grp"><textarea id="dp-t" class="field" maxlength="500" style="min-height:120px" placeholder="e.g. Rope drop, Space Mountain first, fireworks 9pm">${esc(sh.text || '')}</textarea></div><div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="dodayplan">Save</button></div></div></div>`; }
  if (sh.type === 'leg') return legSheet(sh);
  if (sh.type === 'pp') return ppSheet(sh);
  if (sh.type === 'ins') return insSheet(sh);
  if (sh.type === 'stepedit') {
    const jj = findJob(sh.id); if (!jj) return '';
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Edit step" data-stop>
    <div class="grab"></div><div><h2>Edit step</h2><div class="hint" style="margin-top:4px;font-size:13px">${esc(jj.name)}</div></div>
    <div class="grp"><label for="st-t">Step</label><textarea id="st-t" class="field" maxlength="500" style="min-height:130px">${esc(sh.text)}</textarea><span class="hint">Up to 500 characters.</span></div>
    <div class="btns"><button class="btn alt" data-act="delstepsheet" style="color:var(--late-d)">Delete</button><button class="btn terra" style="flex:2" data-act="dostep">Save</button></div></div></div>`;
  }
  if (sh.type === 'pitem') {
    const o = sh.k === 'pack' ? findPack(sh.id) : findList(sh.id); if (!o) return '';
    const camp = listStyle(o) === 'camping';
    const { cats } = packGroups(o.items || [], listStyle(o));
    const all = [...new Set([...cats, ...(sh.cat && !cats.includes(sh.cat) ? [sh.cat] : [])])];
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Edit item" data-stop>
    <div class="grab"></div><div><h2>Edit item</h2><div class="hint" style="margin-top:4px;font-size:13px">${esc(o.name)}</div></div>
    <div class="grp"><label for="pi-t">Item</label><input id="pi-t" class="field" value="${esc(sh.text)}" maxlength="120"></div>
    <div class="grp"><span class="l">Group</span><div class="chips" style="flex-wrap:wrap">${all.map(c => `<button type="button" class="chip ${sh.cat === c ? 'on' : ''}" data-act="picat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}<button type="button" class="chip" data-act="picatnew">+ New group</button></div></div>
    <div class="inline"><div class="grp" style="flex:1"><label for="pi-q">Qty</label><input id="pi-q" class="field" value="${esc(sh.qty)}" maxlength="6" placeholder="e.g. 2"></div>
    ${sh.k === 'plist' && camp ? `<div class="grp" style="flex:2"><label for="pi-p">Camping type</label><select id="pi-p" class="field"><option value="" ${!sh.power ? 'selected' : ''}>Both</option><option value="on" ${sh.power === 'on' ? 'selected' : ''}>On-grid only</option><option value="off" ${sh.power === 'off' ? 'selected' : ''}>Off-grid only</option></select></div>` : ''}</div>
    ${sh.k === 'plist' && !camp ? `<div class="grp"><span class="l">When to pack it</span><div class="chips" style="flex-wrap:wrap">${[['', 'Every trip'], ['overseas', 'Overseas only'], ['warm', 'Warm weather'], ['cold', 'Cold weather']].map(([v, l]) => `<button type="button" class="chip ${(sh.when || '') === v ? 'on' : ''}" data-act="piwhen" data-v="${v}">${l}</button>`).join('')}</div></div>` : ''}
    ${sh.k === 'pack' ? `<button class="btn alt" style="box-shadow:none" data-act="pskip" data-k="pack" data-id="${sh.id}" data-i="${sh.i}" data-close="1">${sh.skip ? 'Needed after all' : 'Not needed this trip'}</button>` : ''}
    <div class="btns"><button class="btn alt" data-act="pitemdelsheet" style="color:var(--late-d)">Delete</button><button class="btn terra" style="flex:2" data-act="dopitem">Save</button></div></div></div>`;
  }
  if (sh.type === 'packadd') {
    const e = findEv(sh.id); if (!e) return ''; const have = new Set(tripPacks(e.id).map(x => x.listKey));
    const day = isDay(e), scope = { intl: !day && sh.intl, weather: sh.weather };
    const powerSeg = `<div class="seg"><button class="${sh.power !== 'off' ? 'on' : ''}" data-act="packpower" data-v="on">On-grid (powered site)</button><button class="${sh.power === 'off' ? 'on' : ''}" data-act="packpower" data-v="off">Off-grid</button></div>`;
    const campRow = `<button class="row" ${have.has('camp') ? 'disabled style="opacity:.5"' : 'data-act="packpick" data-v="camp"'}><span class="cb ${sh.pick.includes('camp') || have.has('camp') ? 'on' : ''}">${I.tick}</span><div style="flex:1;text-align:left"><div class="rt">⛺ Camping gear</div><div class="rs">${have.has('camp') ? 'Already on this trip' : `${(listFor('camp', 'camping')?.items || CAMP_STARTER.camp).filter(i => powerOk(i, sh.power || 'on')).length} items for ${sh.power === 'off' ? 'off-grid' : 'on-grid'} · packed by ${esc(packerName(listFor('camp', 'camping')?.packer || 'shaun'))}`}</div></div></button>`;
    const gearRow = (key, name, items, packer) => `<button class="row" ${have.has(key) ? 'disabled style="opacity:.5"' : `data-act="packpick" data-v="${esc(key)}"`}><span class="cb ${sh.pick.includes(key) || have.has(key) ? 'on' : ''}">${I.tick}</span><div style="flex:1;text-align:left"><div class="rt">🧺 ${esc(name)}</div><div class="rs">${have.has(key) ? 'Already on this trip' : `${items.filter(i => whenOk(i, scope)).length} items · packed by ${esc(packerName(packer))}`}</div></div></button>`;
    const dl = listFor('day', 'gear');
    const gearBox = `<div class="box">${gearRow('day', dl?.name || DAY_LIST.name, dl?.items || DAY_STARTER, dl?.packer || DAY_LIST.packer)}${gearLists().filter(l => l.listKey !== 'day').map(l => gearRow(l.listKey, l.name, l.items || [], l.packer)).join('')}${day ? campRow : ''}</div>${day && sh.pick.includes('camp') ? powerSeg : ''}`;
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Add packing lists" data-stop>
    <div class="grab"></div><div><h2>${day ? 'What are you taking?' : "Who's going?"}</h2><div class="hint" style="margin-top:4px;font-size:13px">${esc(e.title)} · tick each list to add. ${day ? 'Each one is a fresh copy of your saved list.' : 'Everyone gets a fresh copy of their saved list.'}</div></div>
    ${day ? gearBox : ''}
    ${day ? '' : `<div class="seg"><button class="${sh.kind !== 'camping' ? 'on' : ''}" data-act="packkind" data-v="travel">Travel</button><button class="${sh.kind === 'camping' ? 'on' : ''}" data-act="packkind" data-v="camping">⛺ Camping</button></div>`}
    ${day ? '' : `<div class="seg"><button class="${!sh.intl ? 'on' : ''}" data-act="packscope" data-f="intl" data-v="">Domestic</button><button class="${sh.intl ? 'on' : ''}" data-act="packscope" data-f="intl" data-v="1">✈️ Overseas</button></div>`}
    <div class="seg"><button class="${(sh.weather || 'any') === 'any' ? 'on' : ''}" data-act="packscope" data-f="weather" data-v="any">Any weather</button><button class="${sh.weather === 'warm' ? 'on' : ''}" data-act="packscope" data-f="weather" data-v="warm">☀️ Warm</button><button class="${sh.weather === 'cold' ? 'on' : ''}" data-act="packscope" data-f="weather" data-v="cold">❄️ Cold</button></div>
    ${!day && sh.kind === 'camping' ? `${powerSeg}<div class="box">${campRow}</div>` : ''}
    ${day ? '<div class="lab" style="margin:4px 6px 0">People’s own lists <span>optional</span></div>' : ''}
    <div class="box">${PACK_WHO.map(w => { const l = listFor(w.key), on = sh.pick.includes(w.key), done = have.has(w.key); return `<button class="row" ${done ? 'disabled style="opacity:.5"' : `data-act="packpick" data-v="${w.key}"`}><span class="cb ${on || done ? 'on' : ''}">${I.tick}</span><div style="flex:1;text-align:left"><div class="rt">${esc(l?.name || w.name)}</div><div class="rs">${done ? 'Already on this trip' : `${(l?.items || STARTER_PACKS[w.key]).filter(i => whenOk(i, { intl: sh.intl, weather: sh.weather })).length} items · packed by ${esc(packerName(l?.packer || w.packer))}`}</div></div></button>`; }).join('')}</div>
    ${day ? '' : `<div class="lab" style="margin:4px 6px 0">Day trip gear <span>optional</span></div>${gearBox}`}
    <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="dopackadd" ${sh.pick.length ? '' : 'disabled'}>${sh.pick.length ? `Add ${sh.pick.length} list${sh.pick.length === 1 ? '' : 's'}` : day ? 'Tick what to add' : 'Tick who to add'}</button></div></div></div>`;
  }
  if (sh.type === 'idea') {
    const e = hostObj(sh.h, sh.id); if (!e) return '';
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Idea" data-stop>
    <div class="grab"></div><div><h2>Idea</h2><div class="hint" style="margin-top:4px;font-size:13px">${esc(e.title || e.name)}</div></div>
    <div class="grp"><label for="id-t">What</label><input id="id-t" class="field" value="${esc(sh.text)}" maxlength="200"></div>
    <div class="chips" style="flex-wrap:wrap">${IDEA_KINDS.map(([k, l]) => `<button type="button" class="chip ${sh.kind === k ? 'on' : ''}" data-act="ikind" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="inline"><div class="grp" style="flex:1"><label for="id-c">Cost (est)</label><input id="id-c" class="field" type="number" min="0" step="1" value="${esc(sh.cost)}" placeholder="$"></div><div class="grp" style="flex:2"><label for="id-l">Link (optional)</label><input id="id-l" class="field" value="${esc(sh.link)}" placeholder="website or map link" autocapitalize="off"></div></div>
    ${sh.link ? `<a class="hint" href="${esc(/^https?:/i.test(sh.link) ? sh.link : 'https://' + sh.link)}" target="_blank" rel="noopener" style="color:var(--terra-d);font-weight:700">Open link ↗</a>` : ''}
    <div class="grp"><label for="id-n">Note</label><textarea id="id-n" class="field" style="min-height:70px">${esc(sh.note)}</textarea></div>
    <div class="btns"><button class="btn alt" data-act="delidea" style="color:var(--late-d)">Delete</button><button class="btn terra" style="flex:2" data-act="doidea">Save</button></div></div></div>`;
  }
  if (sh.type === 'grp') {
    const isCat = sh.g === 'cat', used = isCat ? catUse(sh.id) : S.projects.filter(p => p.hobby === sh.id).length;
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Edit ${isCat ? 'category' : 'hobby'}" data-stop>
    <div class="grab"></div><div style="display:flex;align-items:center;gap:12px"><span class="badge c-${sh.color}">${I[sh.icon] || I.tag}</span><div><h2>Edit ${isCat ? 'category' : 'hobby'}</h2><div class="hint" style="margin-top:2px;font-size:13px">${used ? `Used by ${used} ${isCat ? 'to-do' + (used > 1 ? 's' : '') + '/project' + (used > 1 ? 's' : '') : 'project' + (used > 1 ? 's' : '')}. They all update.` : 'Not used yet.'}</div></div></div>
    <div class="grp"><label for="gr-n">Name</label><input id="gr-n" class="field" value="${esc(sh.name)}" maxlength="24"></div>
    <div class="grp"><span class="l">Colour</span><div class="swatches">${COLORS.map(c => `<button type="button" class="sw c-${c} ${sh.color === c ? 'on' : ''}" data-act="grpcol" data-v="${c}" aria-label="${COLOR_NAMES[c]}"><i style="background:${HEX[c]}"></i></button>`).join('')}</div></div>
    <div class="grp"><span class="l">Icon</span><div class="swatches">${ICONS.map(ic => `<button type="button" class="sw ${sh.icon === ic ? 'on' : ''}" data-act="grpicon" data-v="${ic}" aria-label="${ic}">${I[ic] || I.tag}</button>`).join('')}</div></div>
    <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="dogrp">Save</button></div></div></div>`;
  }
  if (sh.type === 'task') {
    const p = findProj(sh.id); if (!p) return '';
    const wb = (v, l) => `<button type="button" class="${sh.who === v ? 'on' : ''}" data-act="taskwho" data-v="${v}">${esc(l)}</button>`;
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Task" data-stop>
    <div class="grab"></div><div><h2>Task</h2><div class="hint" style="margin-top:4px;font-size:13px">${esc(p.name)}</div></div>
    <div class="grp"><label for="tk-t">What</label><input id="tk-t" class="field" value="${esc(sh.text)}" maxlength="300"></div>
    <div class="inline"><div class="grp" style="flex:1"><label for="tk-h">Hours (est)</label><input id="tk-h" class="field" type="number" min="0" step="0.5" value="${esc(sh.hours)}"></div><div class="grp" style="flex:1.4"><label for="tk-d">Due (optional)</label><input id="tk-d" class="field" type="date" value="${esc(sh.due)}"></div></div>
    <div class="grp"><span class="l">Who</span><div class="seg">${store.people.map(x => wb(x.key, x.name)).join('')}${wb('either', 'Either')}</div></div>
    <div class="grp"><label for="tk-n">Note</label><textarea id="tk-n" class="field" style="min-height:70px">${esc(sh.note)}</textarea></div>
    ${sh.due ? '<div class="preview">You\'ll get a reminder on the due day if it isn\'t ticked off.</div>' : ''}
    <div class="btns"><button class="btn alt" data-act="deltask" style="color:var(--late-d)">Delete</button><button class="btn terra" style="flex:2" data-act="dotask">Save</button></div></div></div>`;
  }
  if (sh.type === 'pconfirm') {
    const p = findProj(sh.id);
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Confirm" data-stop>
    <div class="grab"></div><h2>Delete “${esc(p?.name || '')}”?</h2><div class="hint" style="font-size:14px">This removes the project, its sessions and time log for both of you.</div>
    <div class="btns"><button class="btn alt" data-act="closesheet">Keep it</button><button class="btn" style="background:var(--late-d)" data-act="dopdelete">Delete</button></div></div></div>`;
  }
  const j = findJob(sh.id);
  if (!j && sh.type !== 'confirm') return '';
  if (sh.type === 'extend') {
    const amt = sh.amt || { n: 2, unit: 'weeks' };
    const nd = L.extendDue(j, amt.n, amt.unit, t);
    const life = j.lastDone ? L.daysBetween(j.lastDone, nd) : null;
    const o = (n, unit, label) => `<button class="opt ${amt.n === n && amt.unit === unit && !sh.custom ? 'on' : ''}" data-act="amt" data-n="${n}" data-unit="${unit}">${label}</button>`;
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Still good" data-stop>
    <div class="grab"></div><div><h2>Still good?</h2><div class="hint" style="margin-top:4px;font-size:13px">${esc(j.name)} is due ${esc(L.niceDate(j.nextDue, t))}. Push it out without logging a replacement.</div></div>
    <div class="opts">${o(1, 'weeks', '+ 1 week')}${o(2, 'weeks', '+ 2 weeks')}${o(1, 'months', '+ 1 month')}<button class="opt ${sh.custom ? 'on' : ''}" data-act="amtcustom">Custom…</button></div>
    ${sh.custom ? `<div class="inline"><input class="field" style="width:80px;text-align:center" type="number" min="1" max="99" value="${amt.n}" data-change="amtn" aria-label="Number"><select class="field" data-change="amtunit" aria-label="Unit">${['days', 'weeks', 'months'].map(u => `<option ${u === amt.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></div>` : ''}
    <div class="grp"><label for="x-note">Note (optional)</label><input id="x-note" class="field" value="${esc(sh.note || '')}" data-change="xnote" placeholder="e.g. Seal still fine"></div>
    ${life ? `<label class="check"><input type="checkbox" ${sh.normal ? 'checked' : ''} data-change="xnormal"> Make ${esc(L.spanText(life))} the new normal life</label>` : ''}
    <div class="preview">New reminder: <b>${esc(L.niceDate(nd, t))}</b>. Logged in history as an extension${j.lastDone ? `; the fitted date stays ${esc(L.shortDate(j.lastDone, t))}` : ''}.</div>
    <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="doextend">Extend to ${esc(L.shortDate(nd, t))}</button></div></div></div>`;
  }
  if (sh.type === 'doneon') {
    const d = sh.date || t;
    const next = L.nextDueAfter(j, d);
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Done on another day" data-stop>
    <div class="grab"></div><h2>${isItem(j) ? 'Replaced on…' : 'Done on…'}</h2>
    <input class="field" type="date" value="${d}" max="${t}" data-change="donedate" aria-label="Date">
    <div class="preview">${j.once ? 'One-off: it moves to <b>Completed</b> and won’t repeat.' : `Next due: <b>${esc(L.niceDate(next, t))}</b>`}</div>
    <div class="btns"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn terra" style="flex:2" data-act="dodoneon">Save</button></div></div></div>`;
  }
  if (sh.type === 'confirm') {
    return `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Confirm" data-stop>
    <div class="grab"></div><h2>Delete “${esc(j?.name || '')}”?</h2><div class="hint" style="font-size:14px">This removes the to-do and its history for both of you.</div>
    <div class="btns"><button class="btn alt" data-act="closesheet">Keep it</button><button class="btn" style="background:var(--late-d)" data-act="dodelete">Delete</button></div></div></div>`;
  }
  return '';
}

// ---------- render ----------
function route() {
  const [path, q] = (location.hash || '#/home').slice(1).split('?');
  return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(q || '') };
}
function render() {
  if (!S.me) return;
  if (!S.loaded) { $app.innerHTML = `<div class="login">${shieldSvg(72)}<div class="sub">Loading…</div></div>`; return; }
  const { parts, params } = route();
  const v = parts[0] || 'home';
  let html;
  try { html = buildView(v, parts, params); } catch (e) {
    console.error(e);
    $app.innerHTML = `<div class="login">${shieldSvg(72)}<div class="err" style="text-align:center">Something went wrong loading this screen.<br><small>${esc(e.message || e)}</small></div><button class="btn terra" style="max-width:240px" onclick="location.reload()">Refresh</button><button class="btn ghost" style="max-width:240px" onclick="location.hash='#/home'">Go home</button></div>`;
    return;
  }
  const y = S.keepScroll ? window.scrollY : 0;
  const kept = keepTyping();
  // v1.26: a sheet that's redrawn (tapping Paid, a type, a switch…) keeps its scroll place and doesn't slide in again.
  const oldSheet = $app.querySelector('.sheet'), sheetY = oldSheet ? oldSheet.scrollTop : 0, sheetKind = oldSheet?.getAttribute('aria-label');
  $app.innerHTML = html + sheetHtml();
  const newSheet = $app.querySelector('.sheet');
  if (oldSheet && newSheet && newSheet.getAttribute('aria-label') === sheetKind) { newSheet.classList.add('still'); newSheet.closest('.scrim')?.classList.add('still'); newSheet.scrollTop = sheetY; }
  restoreTyping(kept);
  if (S.keepScroll) window.scrollTo(0, y); S.keepScroll = false;
  afterRender(v, parts, params);
}
function buildView(v, parts, params) {
  if (S.me?.kid) return v === 'pack' && findPack(parts[1]) ? viewPack(parts[1]) : viewKidHome();
  let html;
  if (v !== 'edit' && v !== 'new') S.editing = null;
  if (v !== 'pedit' && v !== 'pnew') S.edProj = null;
  if (v !== 'event') S.edEv = null;
  if (v === 'jobs') html = viewJobs();
  else if (v === 'items') html = viewItems();
  else if (v === 'history') html = viewHistory();
  else if (v === 'job') html = viewDetail(parts[1]);
  else if (v === 'edit') html = viewEdit(parts[1], params);
  else if (v === 'new') html = viewEdit(null, params);
  else if (v === 'settings') html = viewSettings();
  else if (v === 'projects') html = viewProjects();
  else if (v === 'project') html = viewProject(parts[1]);
  else if (v === 'pedit') html = viewProjectEdit(parts[1], params);
  else if (v === 'pnew') html = viewProjectEdit(null, params);
  else if (v === 'calendar') html = viewCalendar();
  else if (v === 'trips') html = viewTrips();
  else if (v === 'trip') html = viewTrip(parts[1]);
  else if (v === 'goal') html = viewGoal(parts[1]);
  else if (v === 'pack') html = viewPack(parts[1]);
  else if (v === 'passports') html = viewPassports();
  else if (v === 'print') html = viewPrint(parts[1]);
  else if (v === 'planner') html = viewPlanner(params);
  else if (v === 'plist') html = viewPlist(parts[1]);
  else if (v === 'event') html = viewEventEdit(parts[1] && parts[1] !== 'new' ? parts[1] : null, params);
  else html = viewHome();
  return html;
}
function afterRender(v, parts, params) {
  if (v === 'job' && params.get('do') && S.loaded) {
    const act = params.get('do'); history.replaceState(null, '', '#/job/' + parts[1]);
    const j = findJob(parts[1]);
    if (j && act === 'done') complete(j, isItem(j) ? 'replaced' : 'done');
    if (j && act === 'extend') { S.sheet = { type: 'extend', id: j.id, amt: { n: 2, unit: 'weeks' } }; rerender(); }
  }
}
// Redraws wait until the current tap/typing event has finished (so the cursor has landed in
// the box being tapped), and several saves in a row only redraw once.
let rrTimer = null;
const rerender = () => { S.keepScroll = true; if (rrTimer) return; rrTimer = setTimeout(() => { rrTimer = null; S.keepScroll = true; render(); }, 0); };

// v1.16: a save or sync redraws the screen. Keep whatever the person is part-way through
// typing (only fields they've changed), plus which box has the cursor, so nothing is lost.
const fieldKey = el => {
  if (el.type === 'hidden' || el.type === 'file') return null;
  const f = el.closest('form');
  if (f?.dataset.form) return `f|${f.dataset.form}|${f.dataset.id || ''}|${f.dataset.k || ''}|${f.dataset.h || ''}|${el.name || el.id}`;
  if (el.id) return 'id|' + el.id;
  if (el.dataset.change) return `c|${el.dataset.change}|${el.dataset.id || ''}|${el.dataset.k || ''}`;
  return null;
};
const isDirty = el => el.type === 'checkbox' || el.type === 'radio' ? el.checked !== el.defaultChecked
  : el.tagName === 'SELECT' ? [...el.options].some(o => o.selected !== o.defaultSelected) : el.value !== el.defaultValue;
function keepTyping() {
  const out = { hash: location.hash, list: [] }, act = document.activeElement;
  for (const el of $app.querySelectorAll('input, textarea, select')) {
    const k = fieldKey(el); if (!k) continue;
    const focus = el === act;
    if (!focus && !isDirty(el)) continue;
    out.list.push({ k, v: el.value, c: el.checked, focus, a: focus && 'selectionStart' in el ? safeSel(el) : null });
  }
  return out;
}
const safeSel = el => { try { return [el.selectionStart, el.selectionEnd]; } catch { return null; } };
function restoreTyping(kept) {
  if (!kept.list.length || kept.hash !== location.hash) return;
  const map = new Map(); for (const el of $app.querySelectorAll('input, textarea, select')) { const k = fieldKey(el); if (k && !map.has(k)) map.set(k, el); }
  for (const x of kept.list) {
    const el = map.get(x.k); if (!el) continue;
    if (el.type === 'checkbox' || el.type === 'radio') el.checked = x.c; else if (el.value !== x.v) el.value = x.v;
    if (x.focus) { el.focus({ preventScroll: true }); if (x.a) try { el.setSelectionRange(x.a[0], x.a[1]); } catch { } }
  }
}

// ---------- actions ----------
let toastTimer;
function toast(title, sub, undo) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = `<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" style="flex:none"><circle cx="17" cy="17" r="17" fill="#B5462F"/><path d="M10 17.5l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="tt"><b>${esc(title)}</b><span>${esc(sub || '')}</span></div>${undo ? '<button>Undo</button>' : ''}`;
  if (undo) el.querySelector('button').onclick = async () => { el.remove(); await undo(); };
  document.body.appendChild(el);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 6000);
}
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const cols = ['#C8553D', '#6B8F47', '#E9C46A', '#3D5A6C', '#FBF6EC'];
  for (let i = 0; i < 28; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % 5]; p.style.animationDelay = Math.random() * 0.3 + 's'; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 1900);
}
async function complete(j, kind, date) {
  const t = T(); date = date || t;
  const prev = clone(j);
  if (j.once && kind !== 'skipped') {
    const entry = { jobId: j.id, jobName: j.name, kind, date, at: nowIso(), by: S.me.key, nextDue: null, oneOff: true, late: j.nextDue && j.nextDue < date ? L.daysBetween(j.nextDue, date) : 0 };
    if (j.steps?.length) entry.steps = `${j.steps.filter(s => s.done).length}/${j.steps.length}`;
    const hid = await store.addHistory(entry);
    await store.saveJob(j.id, { completed: true, completedAt: date, lastDone: date, myDay: {} });
    confetti();
    toast(`${['Nice one!', 'Sorted!', 'Ripper!', 'Done and dusted!'][Math.floor(Math.random() * 4)]} One-off done`, `${j.name} · moved to Completed`, async () => { await store.replaceJob(j.id, prev); await store.deleteHistory(hid); });
    return;
  }
  const next = L.nextDueAfter(j, date);
  const upd = { nextDue: next, steps: (j.steps || []).map(s => ({ ...s, done: false })), myDay: {} };
  if (kind !== 'skipped') upd.lastDone = date;
  const entry = { jobId: j.id, jobName: j.name, kind, date, at: nowIso(), by: S.me.key, nextDue: next, late: j.nextDue && j.nextDue < date ? L.daysBetween(j.nextDue, date) : 0 };
  if (j.steps?.length && kind !== 'skipped') entry.steps = `${j.steps.filter(s => s.done).length}/${j.steps.length}`;
  if (kind === 'replaced' && j.lastDone) entry.lasted = L.daysBetween(j.lastDone, date);
  const hid = await store.addHistory(entry);
  await store.saveJob(j.id, upd);
  const after = L.summary(S.jobs.map(x => x.id === j.id ? { ...x, ...upd } : x), t);
  if (kind !== 'skipped') confetti();
  const msg = kind === 'skipped' ? 'Skipped' : ['Nice one!', 'Sorted!', 'Ripper!', 'Done and dusted!'][Math.floor(Math.random() * 4)];
  toast(`${msg} Home score ${after.score}%`, `${j.name} · next ${L.niceDate(next, t)}`, async () => { await store.replaceJob(j.id, prev); await store.deleteHistory(hid); });
}
async function doExtend() {
  const sh = S.sheet, j = findJob(sh.id), t = T(), amt = sh.amt || { n: 2, unit: 'weeks' };
  const prev = clone(j);
  const nd = L.extendDue(j, amt.n, amt.unit, t);
  const upd = { nextDue: nd };
  if (sh.normal && j.lastDone) Object.assign(upd, L.daysToInterval(L.daysBetween(j.lastDone, nd)));
  const hid = await store.addHistory({ jobId: j.id, jobName: j.name, kind: 'extended', date: t, at: nowIso(), by: S.me.key, amount: L.intervalText(amt.n, amt.unit), note: sh.note || '', nextDue: nd });
  await store.saveJob(j.id, upd);
  S.sheet = null; rerender();
  toast('Still good. Extended', `${j.name} · now due ${L.niceDate(nd, t)}`, async () => { await store.replaceJob(j.id, prev); await store.deleteHistory(hid); });
}
async function compressPhoto(file) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const max = 1000, s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  let q = 0.72, out = c.toDataURL('image/jpeg', q);
  while (out.length > 700000 && q > 0.3) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
  return out;
}
function download(name, text) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

document.addEventListener('click', async ev => {
  const dl = ev.target.closest('label.row');
  if (dl) { const di = dl.querySelector('input[type=date]'); if (di && ev.target !== di) { ev.preventDefault(); try { di.showPicker(); } catch { di.focus(); } return; } }
  const stop = ev.target.closest('[data-stop]');
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  if (stop && el.classList.contains('scrim')) return;
  const a = el.dataset.act, id = el.dataset.id;
  if (a !== 'open' && a !== 'go') ev.preventDefault();
  const j = id ? findJob(id) : null;
  switch (a) {
    case 'go': ev.preventDefault(); location.hash = el.dataset.to; break;
    case 'back': history.length > 1 ? history.back() : (location.hash = '#/home'); break;
    case 'open': if (ev.target.closest('[data-act="quick"]')) return; location.hash = '#/job/' + id; break;
    case 'quick': ev.stopPropagation(); if (j) await complete(j, isItem(j) ? 'replaced' : 'done'); break;
    case 'complete': if (j) await complete(j, el.dataset.kind); break;
    case 'filter': S.filter = el.dataset.f === S.filter && S.filter !== 'all' ? 'all' : el.dataset.f; if (!location.hash.startsWith('#/jobs')) location.hash = '#/jobs'; else rerender(); break;
    case 'search': S.search = S.search === null ? '' : null; rerender(); document.getElementById('q')?.focus(); break;
    case 'star': if (j) await store.saveJob(j.id, { important: !j.important }); break;
    case 'myday': if (j) { const md = { ...(j.myDay || {}) }; if (inMyDay(j)) delete md[S.me.key]; else md[S.me.key] = T(); await store.saveJob(j.id, { myDay: md }); } break;
    case 'tripover': { const cur = isOverseas(findEv(id) || { id }); await saveInfo(id, { overseas: !cur }); break; }
    case 'tripwho': { const e = findEv(id); if (!e) break; const w = new Set(travellers(e)); w.has(el.dataset.k) ? w.delete(el.dataset.k) : w.add(el.dataset.k); await saveInfo(id, { who: FAMILY.map(f => f[0]).filter(k => w.has(k)) }); break; }
    case 'ppedit': S.sheet = { type: 'pp', k: el.dataset.k, pp: clone(ppOf(el.dataset.k)) }; rerender(); break;
    case 'doppsave': { const sh = S.sheet, g = x => document.getElementById('pp-' + x)?.value.trim() || '';
      const rec = { number: g('number').toUpperCase(), country: g('country'), expiry: g('expiry') || null, notes: g('notes') };
      S.sheet = null; await store.saveDoc('passports', sh.k, rec); const tid = await syncPassportTodo(sh.k, rec); rerender();
      toast('Passport saved', rec.expiry ? `Renewal to-do due ${L.niceDate(L.addMonths(rec.expiry, -9) < T() ? T() : L.addMonths(rec.expiry, -9), T())}` : PEOPLE_ALL[sh.k]); break; }
    case 'ttab': S.ttab = el.dataset.v; window.scrollTo(0, 0); rerender(); if (el.dataset.d) setTimeout(() => document.getElementById('day-' + el.dataset.d)?.scrollIntoView({ block: 'start' }), 60); break;
    case 'bkview': S.bkview = el.dataset.v; rerender(); break;
    case 'bkedit': { const b = el.dataset.bid ? bookingsOf(id).find(x => x.id === el.dataset.bid) : null; const e0 = findEv(id);
      S.sheet = { type: 'bk', id, bid: b?.id || '', b: b ? clone(b) : { kind: 'flight', status: 'booked', currency: 'AUD', start: e0?.date || '', end: '' } }; rerender(); break; }
    case 'bktype': syncBkSheet(); S.sheet.b.kind = el.dataset.v; rerender(); break;
    case 'bkstatus': syncBkSheet(); S.sheet.b.status = el.dataset.v; rerender(); break;
    case 'dobksave': { syncBkSheet(); const sh = S.sheet, b = sh.b;
      if (!b.name && !b.flightNo) { toast('Give it a name', BK[b.kind].name); break; }
      if (b.end && b.start && b.end < b.start) { toast('The end date is before the start', ''); break; }
      for (const k of ['cost', 'aud', 'balance', 'qty']) b[k] = b[k] === '' || b[k] == null ? null : Number(b[k]);
      if ((b.kind === 'flight' || b.kind === 'transfer') && b.start && !b.end) b.end = b.start;
      const list = bookingsOf(sh.id);
      if (sh.bid) { const i = list.findIndex(x => x.id === sh.bid); list[i] = { ...list[i], ...b }; } else list.push({ ...b, id: Math.random().toString(36).slice(2, 10), files: [] });
      S.sheet = null; await saveBookings(sh.id, list); rerender(); toast('Saved to itinerary', bkTitle(b)); break; }
    case 'bkdel': { const sh = S.sheet; if (!confirm('Delete this booking and its attachments?')) break; const list = bookingsOf(sh.id), i = list.findIndex(x => x.id === sh.bid);
      for (const f of list[i]?.files || []) await store.deleteDoc('tripfiles', f.id); list.splice(i, 1); S.sheet = null; await saveBookings(sh.id, list); rerender(); break; }
    case 'dayplan': S.sheet = { type: 'dayplan', id, d: el.dataset.d, text: (tinfo(id).dayNotes || {})[el.dataset.d] || '' }; rerender(); setTimeout(() => document.getElementById('dp-t')?.focus(), 60); break;
    case 'dodayplan': { const sh = S.sheet, v = String(document.getElementById('dp-t')?.value || '').trim(); const dn = { ...(tinfo(sh.id).dayNotes || {}) }; if (v) dn[sh.d] = v; else delete dn[sh.d];
      S.sheet = null; await saveInfo(sh.id, { dayNotes: dn }); const e = findEv(sh.id); if (e) await syncKidItin(e); rerender(); break; }
    case 'permitedit': { const k = el.dataset.k, i = el.dataset.i != null ? Number(el.dataset.i) : null; S.sheet = { type: 'permit', k, i, x: i != null ? clone((ppOf(k).permits || [])[i] || {}) : { type: 'Visa' } }; rerender(); break; }
    case 'dopermitsave': { const sh = S.sheet, g = x => document.getElementById('pm-' + x)?.value.trim() || '';
      const x = { type: g('type'), country: g('country'), number: g('number').toUpperCase(), expiry: g('expiry') || null, notes: g('notes') };
      if (!x.country) { toast('Which country is it for?', ''); break; }
      const list = clone(ppOf(sh.k).permits || []); if (sh.i != null) list[sh.i] = x; else list.push(x);
      S.sheet = null; await store.saveDoc('passports', sh.k, { permits: list }); rerender(); toast('Saved', permitTxt(x, T())); break; }
    case 'permitdel': { const sh = S.sheet; if (!confirm('Delete this visa / permit?')) break; const list = clone(ppOf(sh.k).permits || []); list.splice(sh.i, 1);
      S.sheet = null; await store.saveDoc('passports', sh.k, { permits: list }); rerender(); break; }
    case 'tripcopy': { const e = findEv(id); S.sheet = { type: 'copytrip', id, title: (e?.title || 'Trip').replace(/\s*\b(19|20)\d{2}\b/, '').trim() + ' (again)', date: '', inc: { bk: true, days: true, packs: true, ideas: true } }; rerender(); break; }
    case 'cpinc': { const sh = S.sheet; sh.title = document.getElementById('cp-t')?.value ?? sh.title; sh.date = document.getElementById('cp-d')?.value ?? sh.date; sh.inc[el.dataset.v] = !sh.inc[el.dataset.v]; rerender(); break; }
    case 'docopytrip': { const sh = S.sheet; sh.title = (document.getElementById('cp-t')?.value || '').trim(); sh.date = document.getElementById('cp-d')?.value || '';
      if (!sh.title) { toast('Give the new trip a name', ''); break; } if (!sh.date) { toast('Pick the new start date', ''); break; }
      S.sheet = null; const nid = await copyTrip(sh); S.ttab = 'Overview'; S.ttabFor = nid; location.hash = '#/trip/' + nid; toast('New trip made', `${sh.title} · ${L.niceDate(sh.date, T())}`); break; }
    case 'tripvideo': { const e = findEv(id); if (!e || tripVideo(e)) break; const hob = hobbies().find(h => /video/i.test(h.name)) || hobbies()[0];
      const nid = await store.saveDoc('projects', null, { name: `${e.title} video`, kind: 'hobby', hobby: hob?.id || 'video', ongoing: false, category: 'house', status: 'planned', estHours: 0, unitPref: 'hours', budget: null, assignee: S.me.key, visibility: 'shared', owner: S.me.key, tripId: e.id,
        notes: `Trip: ${e.title}, ${tripDates(e, T())}.`, steps: ['Copy all phone and camera footage to the NAS', 'Pick the best clips for each day', 'Rough cut', 'Music and titles', 'Colour and sound', 'Export 4K and share'].map(text => ({ text, hours: 0, done: false })),
        materials: [], sessions: [], prep: [], timeLog: [], createdBy: S.me.key, createdAt: nowIso() });
      location.hash = '#/project/' + nid; toast('Video project started', `${e.title} video`); break; }
    case 'sumon': { const m = { ...(S.settings.summary || {}) }; m[S.me.key] = m[S.me.key] === false; await store.saveSettings({ summary: m }); break; }
    case 'custon': { const c = custody(); await store.saveSettings({ custody: { ...c, on: !c.on } }); break; }
    case 'dston': { const turnOn = S.settings.dstTodo === false; await store.saveSettings({ dstTodo: !turnOn ? false : true }); if (turnOn) { S.dstChecked = false; setTimeout(syncDstTodo, 300); } break; }
    case 'printopts': printOpts(); S.sheet = { type: 'print', id }; rerender(); break;
    case 'prkind': if (el.dataset.v === 'planner') { const e = findEv(S.sheet.id); S.sheet = { type: 'plan', trip: e.id, from: e.date, to: tripEnd(e), kinds: ['event'], plans: true, notes: false }; rerender(); break; } printOpts().kind = el.dataset.v; rerender(); break;
    case 'planopts': { const r = route().params, tr = el.dataset.trip, e = tr ? findEv(tr) : null, m = (r.get('from') || S.cal?.month || T()).slice(0, 7);
      S.sheet = { type: 'plan', trip: tr || '', mode: r.get('from') && !(r.get('from').endsWith('-01') && r.get('to') === L.addDays(L.addMonths(r.get('from'), 1), -1)) ? 'range' : 'month', month: m, from: r.get('from') || e?.date || m + '-01', to: r.get('to') || (e ? tripEnd(e) : L.addDays(L.addMonths(m + '-01', 1), -1)),
        kinds: (r.get('k') ?? (tr ? 'event' : PLAN_KINDS.map(k => k[0]).join(','))).split(',').filter(Boolean), plans: r.get('plans') !== '0', notes: r.get('notes') === '1' }; rerender(); break; }
    case 'calplan': { const m = S.cal?.month || T().slice(0, 7); S.sheet = { type: 'plan', trip: '', mode: 'month', month: m, from: m + '-01', to: L.addDays(L.addMonths(m + '-01', 1), -1), kinds: PLAN_KINDS.map(k => k[0]) }; rerender(); break; }
    case 'plmode': syncPlanSheet(); S.sheet.mode = el.dataset.v; rerender(); break;
    case 'plkind': { syncPlanSheet(); const sh = S.sheet, k = el.dataset.v; sh.kinds = sh.kinds.includes(k) ? sh.kinds.filter(x => x !== k) : [...sh.kinds, k]; rerender(); break; }
    case 'plall': { syncPlanSheet(); const sh = S.sheet; sh.kinds = sh.kinds.length === PLAN_KINDS.length ? [] : PLAN_KINDS.map(k => k[0]); rerender(); break; }
    case 'pltog': syncPlanSheet(); S.sheet[el.dataset.v] = !S.sheet[el.dataset.v]; rerender(); break;
    case 'doplan': { syncPlanSheet(); const sh = S.sheet; let from = sh.from, to = sh.to;
      if (!sh.trip && sh.mode === 'month') { from = sh.month + '-01'; to = L.addDays(L.addMonths(from, 1), -1); }
      if (!from || !to) { toast('Pick the dates', ''); break; } if (to < from) { toast('The end is before the start', ''); break; }
      if (L.daysBetween(from, to) > 92) { toast('Up to 3 months at a time', 'Pick a shorter period'); break; }
      if (!sh.kinds.length && !sh.trip) { toast('Pick at least one thing to show', ''); break; }
      const q = new URLSearchParams({ from, to, k: sh.kinds.join(',') }); if (sh.trip) { q.set('trip', sh.trip); q.set('plans', sh.plans ? '1' : '0'); q.set('notes', sh.notes ? '1' : '0'); }
      S.sheet = null; const h = '#/planner?' + q.toString(); if (location.hash === h) rerender(); else location.hash = h; break; }
    case 'pinc': { const o = printOpts(), k = el.dataset.v; o.inc[k] = !o.inc[k]; if (k === 'ppno' && o.inc.ppno) o.inc.pp = true; if (k === 'pp' && !o.inc.pp) o.inc.ppno = false; rerender(); break; }
    case 'dopreview': { const sh = S.sheet, d = document.getElementById('pr-d'); if (d) printOpts().d = d.value; S.sheet = null; if (location.hash === '#/print/' + sh.id) rerender(); else location.hash = '#/print/' + sh.id; break; }
    case 'doprint': window.print(); break;
    case 'flagedit': { const e = findEv(id); S.sheet = { type: 'flag', id, countries: [...tripCountries(e)], flag: e?.trip?.flag || '' }; rerender(); break; }
    case 'flagpick': { const sh = S.sheet, c = el.dataset.c; sh.flag = document.getElementById('fl-e')?.value.trim() ?? sh.flag; const q = document.getElementById('fl-q')?.value || '';
      if (sh.countries.includes(c)) sh.countries = sh.countries.filter(x => x !== c); else if (sh.countries.length < 4) sh.countries.push(c); else { toast('Up to 4 countries', ''); break; }
      sh.q = q; rerender(); setTimeout(() => { const i = document.getElementById('fl-q'); if (i && sh.q) { i.value = sh.q; filterFlags(sh.q); } }, 0); break; }
    case 'doflagsave': { const sh = S.sheet, e = findEv(sh.id), flag = (document.getElementById('fl-e')?.value || '').trim().slice(0, 12);
      S.sheet = null; await saveTrip(e, { countries: sh.countries, flag }); rerender(); toast('Flag saved', flag || sh.countries.map(flagOf).join(' ') || 'No flag'); break; }
    case 'entrynone': { const i = tinfo(id), c = el.dataset.c; await saveInfo(id, { noEntry: [...new Set([...(i.noEntry || []), c])] }); rerender(); toast(`${countryName(c)}: marked not needed`, 'You can still add an arrival card on the Passports page'); break; }
    case 'bkimport': S.sheet = { type: 'bkimport', id }; rerender(); break;
    case 'dobkimport': { const sh = S.sheet, r = parseImport(document.getElementById('imp-t')?.value || '');
      if (r.err) { S.sheet = { ...sh, err: r.err }; rerender(); break; }
      const list = bookingsOf(sh.id), have = new Set(list.map(bkKey)); let n = 0;
      for (const b of r.list) if (!have.has(bkKey(b))) { list.push({ ...b, id: Math.random().toString(36).slice(2, 10), files: [] }); have.add(bkKey(b)); n++; }
      S.sheet = null; if (n) await saveBookings(sh.id, list); S.ttab = 'Bookings'; rerender();
      toast(n ? `Imported ${n} booking${n > 1 ? 's' : ''}` : 'Nothing new to import', n < r.list.length ? `${r.list.length - n} already there` : ''); break; }
    case 'dayjump': document.getElementById('day-' + el.dataset.d)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
    case 'legedit': { const l = el.dataset.lid ? (tinfo(id).legs || []).find(x => x.id === el.dataset.lid) : null; S.sheet = { type: 'leg', id, lid: l?.id || '', leg: l ? clone(l) : {} }; rerender(); break; }
    case 'dolegsave': { syncLegSheet(); const sh = S.sheet, legs = clone(tinfo(sh.id).legs || []); const l = sh.leg;
      if (!l.flightNo && !l.airline && !l.from) { toast('Add at least the airline or flight number', ''); break; }
      if (l.depDate && !l.arrDate) l.arrDate = l.depDate;
      if (sh.lid) { const i = legs.findIndex(x => x.id === sh.lid); legs[i] = { ...legs[i], ...l }; } else legs.push({ ...l, id: Math.random().toString(36).slice(2, 10), files: [] });
      S.sheet = null; await saveInfo(sh.id, { legs }); rerender(); toast('Flight saved', [l.flightNo, l.from && l.to ? l.from + ' → ' + l.to : ''].filter(Boolean).join(' · ')); break; }
    case 'legdel': { const sh = S.sheet; if (!confirm('Delete this flight and its boarding passes?')) break; const legs = clone(tinfo(sh.id).legs || []), i = legs.findIndex(x => x.id === sh.lid);
      for (const f of legs[i]?.files || []) await store.deleteDoc('tripfiles', f.id); legs.splice(i, 1); S.sheet = null; await saveInfo(sh.id, { legs }); rerender(); break; }
    case 'insedit': { const cur = tinfo(id).insurance || {}; S.sheet = { type: 'ins', id, ins: { who: ['shaun', 'lyndsey'], ...clone(cur), type: cur.type && cur.type !== 'none' ? cur.type : (el.dataset.v || 'card') } }; rerender(); break; }
    case 'instype': syncInsSheet(); S.sheet.ins.type = el.dataset.v; rerender(); break;
    case 'inswho': { syncInsSheet(); const w = new Set(S.sheet.ins.who || []); w.has(el.dataset.k) ? w.delete(el.dataset.k) : w.add(el.dataset.k); S.sheet.ins.who = FAMILY.map(f => f[0]).filter(k => w.has(k)); rerender(); break; }
    case 'doinssave': { syncInsSheet(); const sh = S.sheet, i = sh.ins;
      if (!i.insurer && !i.card) { toast(i.type === 'card' ? 'Add the card or insurer' : 'Add the insurer', ''); break; }
      const ins = { ...i, cost: i.cost === '' || i.cost == null ? null : Number(i.cost), files: tinfo(sh.id).insurance?.files || i.files || [] };
      S.sheet = null; await saveInfo(sh.id, { insurance: ins }); rerender(); toast('Travel insurance saved', ins.emergency ? 'Emergency number is one tap away' : 'Add the emergency number when you have it'); break; }
    case 'insnone': if (confirm('Mark travel insurance as not needed for this trip?')) await saveInfo(id, { insurance: { type: 'none', files: tinfo(id).insurance?.files || [] } }); break;
    case 'tfopen': await openTripFile(el.dataset.fid, el.dataset.name); break;
    case 'tfdel': { if (!confirm('Remove this file?')) break; const info = el.dataset.for === 'pp' ? {} : tinfo(id), fk = el.dataset.for, fid = el.dataset.fid;
      if (fk === 'pp') { const k = id.slice(3); await store.saveDoc('passports', k, { files: (ppOf(k).files || []).filter(f => f.id !== fid) }); }
      else if (fk === 'ins') await saveInfo(id, { insurance: { ...(info.insurance || {}), files: (info.insurance?.files || []).filter(f => f.id !== fid) } });
      else if (fk.startsWith('bk:')) { const list = bookingsOf(id), b = list.find(x => x.id === fk.slice(3)); if (b) b.files = (b.files || []).filter(f => f.id !== fid); await saveBookings(id, list); }
      else { const legs = clone(info.legs || []), l = legs.find(x => 'leg:' + x.id === fk); if (l) l.files = (l.files || []).filter(f => f.id !== fid); await saveInfo(id, { legs }); }
      await store.deleteDoc('tripfiles', fid); break; }
    case 'stepedit': { const jj = findJob(id), st = jj?.steps?.[+el.dataset.i]; if (!st) break; S.sheet = { type: 'stepedit', id, i: +el.dataset.i, text: st.text }; rerender(); setTimeout(() => { const ta = document.getElementById('st-t'); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } }, 60); break; }
    case 'dostep': { const sh = S.sheet, jj = findJob(sh.id); if (!jj) break; const text = String(document.getElementById('st-t')?.value || '').trim(); if (!text) { toast('A step needs some text', ''); break; }
      const st = clone(jj.steps || []); st[sh.i] = { ...st[sh.i], text }; S.sheet = null; await store.saveJob(jj.id, { steps: st }); rerender(); toast('Step saved', ''); break; }
    case 'delstepsheet': { const sh = S.sheet, jj = findJob(sh.id); if (!jj) break; const st = clone(jj.steps || []); st.splice(sh.i, 1); S.sheet = null; await store.saveJob(jj.id, { steps: st }); rerender(); break; }
    case 'step': if (j) { const st = clone(j.steps); st[+el.dataset.i].done = !st[+el.dataset.i].done; await store.saveJob(j.id, { steps: st }); } break;
    case 'delstep': if (j) { const st = clone(j.steps); st.splice(+el.dataset.i, 1); await store.saveJob(j.id, { steps: st }); } break;
    case 'delphoto': if (j) await store.saveJob(j.id, { photo: null }); break;
    case 'extend': S.sheet = { type: 'extend', id, amt: { n: 2, unit: 'weeks' } }; rerender(); break;
    case 'doneon': S.sheet = { type: 'doneon', id, date: T() }; rerender(); break;
    case 'amt': S.sheet.amt = { n: +el.dataset.n, unit: el.dataset.unit }; S.sheet.custom = false; rerender(); break;
    case 'amtcustom': S.sheet.custom = true; rerender(); break;
    case 'doextend': await doExtend(); break;
    case 'dodoneon': { const jj = findJob(S.sheet.id), d = S.sheet.date; S.sheet = null; rerender(); await complete(jj, isItem(jj) ? 'replaced' : 'done', d); break; }
    case 'delete': S.sheet = { type: 'confirm', id }; rerender(); break;
    case 'dodelete': { const did = S.sheet.id; S.sheet = null; location.hash = '#/jobs'; await store.deleteJob(did); toast('Deleted', ''); break; }
    case 'closesheet': if (ev.target === el || el.tagName === 'BUTTON') { S.sheet = null; rerender(); } break;
    case 'togdone': S.showDone = !S.showDone; rerender(); break;
    case 'restore': { const jj = findJob(id); if (!jj) break; await store.saveJob(id, { completed: false, completedAt: null, nextDue: jj.nextDue && jj.nextDue >= T() ? jj.nextDue : T() }); toast('Restored', jj.name + ' is back on the list'); break; }
    case 'seg': {
      const f = el.dataset.field; syncForm(); S.editing[f] = el.dataset.v;
      if (f === 'type' && el.dataset.v === 'item' && !document.querySelector('[data-form=edit]').dataset.id) { S.editing.countFrom = 'done'; S.editing.unit = 'months'; S.editing.category = itemCat(); if (!S.editing.lastDone) S.editing.lastDone = T(); }
      rerender(); break;
    }
    case 'as': store.switchUser(el.dataset.k); break;
    case 'signout': await store.signOut(); break;
    case 'push': { const r = await store.enablePush(); pushFailed = !r.ok && store.pushStatus() === 'granted'; toast(r.ok ? 'Reminders on' : 'Reminders', r.msg); rerender(); break; }
    case 'delcat': { const cs = clone(cats()); cs.splice(+el.dataset.i, 1); await store.saveSettings({ categories: cs }); break; }
    case 'export': download(`taskforce-backup-${T()}.json`, backupText()); break;
    // projects
    case 'pfilter': S.pfilter = el.dataset.f; rerender(); break;
    case 'pseg': syncProjForm(); S.edProj[el.dataset.f || 'assignee'] = el.dataset.v; if (el.dataset.f === 'kind' && el.dataset.v === 'hobby' && !S.edProj.hobby) S.edProj.hobby = hobbies()[0]?.id || ''; rerender(); break;
    case 'pkind': S.pkind = el.dataset.k; rerender(); break;
    case 'newhobby': {
      if (el.dataset.inform) syncProjForm();
      const n = (prompt('Name the hobby (e.g. Video editing, RC cars)') || '').trim().slice(0, 24); if (!n) break;
      const hid = n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20) || 'hobby';
      if (hobbies().some(h => h.id === hid || h.name.toLowerCase() === n.toLowerCase())) { toast('You already have that hobby', ''); if (el.dataset.inform) { S.edProj.hobby = hobbies().find(h => h.id === hid || h.name.toLowerCase() === n.toLowerCase()).id; rerender(); } break; }
      const used = hobbies().map(h => h.color), color = ['slate', 'gum', 'ochre', 'terra', 'wattle', 'ink'].find(c => !used.includes(c)) || 'slate';
      await store.saveSettings({ hobbies: [...hobbies(), { id: hid, name: n, color, icon: 'film' }] });
      if (el.dataset.inform) { S.edProj.hobby = hid; rerender(); } else toast('Hobby added', n);
      break;
    }
    case 'editgrp': { const list = el.dataset.g === 'cat' ? cats() : hobbies(), x = list[+el.dataset.i]; if (!x) break;
      S.sheet = { type: 'grp', g: el.dataset.g, i: +el.dataset.i, id: x.id, name: x.name, color: x.color || 'ink', icon: x.icon || 'tag' }; rerender(); break; }
    case 'grpcol': S.sheet.name = document.getElementById('gr-n')?.value ?? S.sheet.name; S.sheet.color = el.dataset.v; rerender(); break;
    case 'grpicon': S.sheet.name = document.getElementById('gr-n')?.value ?? S.sheet.name; S.sheet.icon = el.dataset.v; rerender(); break;
    case 'dogrp': { const sh = S.sheet, name = String(document.getElementById('gr-n')?.value || '').trim(); if (!name) { toast('Give it a name', ''); break; }
      const isCat = sh.g === 'cat', list = clone(isCat ? cats() : hobbies());
      if (list.some((x, k) => k !== sh.i && x.name.toLowerCase() === name.toLowerCase())) { toast('That name is already used', ''); break; }
      list[sh.i] = { ...list[sh.i], name, color: sh.color, icon: sh.icon }; // id stays the same, so everything using it updates
      S.sheet = null; await store.saveSettings(isCat ? { categories: list } : { hobbies: list }); rerender(); toast('Saved', name); break; }
    case 'delhobby': { const hs = clone(hobbies()); hs.splice(+el.dataset.i, 1); await store.saveSettings({ hobbies: hs }); break; }
    case 'ptask': { const p = findProj(id); const x = p?.steps?.[+el.dataset.i]; if (!x) break; S.sheet = { type: 'task', id, i: +el.dataset.i, text: x.text, hours: x.hours || '', due: x.due || '', who: x.who || 'either', note: x.note || '' }; rerender(); break; }
    case 'taskwho': S.sheet.who = el.dataset.v; syncTaskSheet(); rerender(); break;
    case 'dotask': { syncTaskSheet(); const sh = S.sheet, p = findProj(sh.id); if (!p) break; const text = String(sh.text || '').trim(); if (!text) { toast('A task needs a name', ''); break; }
      const st = clone(p.steps || []); const old = st[sh.i] || {};
      st[sh.i] = { ...old, text, hours: Number(sh.hours) || 0, due: sh.due || null, who: sh.who || 'either', note: sh.note || '', notified: old.due === (sh.due || null) ? !!old.notified : false };
      S.sheet = null; await store.saveDoc('projects', p.id, { steps: st }); rerender(); toast('Task saved', text); break; }
    case 'deltask': { const sh = S.sheet, p = findProj(sh.id); if (!p) break; const st = clone(p.steps || []); st.splice(sh.i, 1); S.sheet = null; await store.saveDoc('projects', p.id, { steps: st }); rerender(); break; }
    case 'punit': await store.saveDoc('projects', id, { unitPref: el.dataset.u }); break;
    case 'pstatus': { const p = findProj(id); if (!p) break; const upd = { status: el.dataset.s };
      if (el.dataset.s === 'done') upd.finishedAt = T(); if (el.dataset.s === 'active' && !p.startedAt) upd.startedAt = T();
      await store.saveDoc('projects', id, upd); if (el.dataset.s === 'done') { confetti(); toast('Project finished!', `${p.name} · ${hrs(pLogged(p), p)} logged`); } break; }
    case 'ptoggle': { const p = findProj(id); if (!p) break; const k = el.dataset.k, arr = clone(p[k] || []); arr[+el.dataset.i].done = !arr[+el.dataset.i].done; await store.saveDoc('projects', id, { [k]: arr }); break; }
    case 'pdel': { const p = findProj(id); if (!p) break; const k = el.dataset.k, arr = clone(p[k] || []); arr.splice(+el.dataset.i, 1); await store.saveDoc('projects', id, { [k]: arr }); break; }
    case 'logtime': S.sheet = { type: 'logtime', id, hours: 2, date: T(), note: '' }; rerender(); break;
    case 'lthours': S.sheet.hours = +el.dataset.n; rerender(); break;
    case 'dologtime': { const sh = S.sheet, p = findProj(sh.id), h = Number(sh.hours) || 0; if (!p || h <= 0) break;
      const upd = { timeLog: [...(p.timeLog || []), { date: sh.date || T(), hours: h, note: sh.note || '', by: S.me.key }] };
      if (p.status === 'planned' || p.status === 'idea') { upd.status = 'active'; upd.startedAt = upd.startedAt || T(); }
      S.sheet = null; await store.saveDoc('projects', p.id, upd); rerender(); toast('Time logged', `${L.hoursText(h)} on ${p.name}`); break; }
    case 'session': { const p = findProj(id); let d = T(); const wd = L.weekday(d); if (wd !== 6 && wd !== 0) d = L.addDays(d, 6 - wd);
      S.sheet = { type: 'session', id, date: d, start: '08:00', end: '14:00', note: '' }; rerender(); break; }
    case 'dosession': { const sh = S.sheet, p = findProj(sh.id), h = L.spanHours(sh.start, sh.end); if (!p || h <= 0) break;
      S.sheet = null; await store.saveDoc('projects', p.id, { sessions: [...(p.sessions || []), { date: sh.date, start: sh.start, end: sh.end, hours: h, note: sh.note || '', by: S.me.key }] }); rerender(); toast('Session booked', `${L.niceDate(sh.date, T())} · ${L.hoursText(h)}`); break; }
    case 'pdelete': S.sheet = { type: 'pconfirm', id }; rerender(); break;
    case 'dopdelete': { const did = S.sheet.id; S.sheet = null; location.hash = '#/projects'; await store.deleteDoc('projects', did); toast('Project deleted', ''); break; }
    // calendar & events
    case 'cday': S.cal.sel = el.dataset.d; rerender(); break;
    case 'cmonth': { const m = L.addMonths(S.cal.month + '-01', +el.dataset.n).slice(0, 7); S.cal.month = m; S.cal.sel = m === T().slice(0, 7) ? T() : m + '-01'; rerender(); break; }
    case 'ctoday': S.cal.month = T().slice(0, 7); S.cal.sel = T(); rerender(); break;
    case 'cview': S.cal.view = el.dataset.v; rerender(); break;
    case 'evtype': syncEvForm(); S.edEv.type = el.dataset.v; if (isDayType(el.dataset.v)) { S.edEv.range = false; S.edEv.away = false; S.edEv.endDate = ''; } if ((el.dataset.v === 'Holiday' || el.dataset.v === 'Leave') && !S.edEv.range) { S.edEv.range = true; S.edEv.away = true; } rerender(); break;
    case 'evnewtype': { syncEvForm(); const n = (prompt('New event type (e.g. Video editing)') || '').trim().slice(0, 24); if (!n) break;
      if (!evTypes().includes(n)) await store.saveSettings({ eventTypes: [...evTypes(), n] }); S.edEv.type = n; rerender(); break; }
    case 'evrange': syncEvForm(); S.edEv.range = el.dataset.v === '1'; if (S.edEv.range && (!S.edEv.endDate || S.edEv.endDate < S.edEv.date)) S.edEv.endDate = S.edEv.date; rerender(); break;
    case 'evvis': syncEvForm(); S.edEv.visibility = el.dataset.v; rerender(); break;
    case 'evdelete': if (confirm('Delete this event?')) { for (const x of S.packs.filter(x => x.tripId === id)) await store.deleteDoc('packs', x.id); { const ti = tinfo(id); for (const f of [...(ti.insurance?.files || []), ...(ti.legs || []).flatMap(l => l.files || []), ...(ti.bookings || []).flatMap(b => b.files || [])]) await store.deleteDoc('tripfiles', f.id); if (S.tripinfo.some(x => x.id === id)) await store.deleteDoc('tripinfo', id); } await store.deleteDoc('events', id); S.edEv = null; location.replace('#/calendar'); toast('Event deleted', ''); } break;
    case 'newgoal': { const n = (prompt('Where would you love to go? (e.g. Japan)') || '').trim().slice(0, 60); if (!n) break;
      const gid = await store.saveDoc('goals', null, { name: n, status: 'dream', months: [], who: ['shaun', 'lyndsey'], scores: {}, ideas: [], visibility: 'shared', owner: S.me.key, createdBy: S.me.key, createdAt: nowIso() });
      location.hash = '#/goal/' + gid; break; }
    case 'gscore': { const g = findGoal(id); if (!g) break; const n = +el.dataset.n, cur = Number(g.scores?.[el.dataset.k]) || 0; await store.saveDoc('goals', id, { scores: { ...(g.scores || {}), [el.dataset.k]: cur === n ? n - 1 : n } }); break; }
    case 'gmonth': { const g = findGoal(id); if (!g) break; const m = +el.dataset.m, ms = new Set(g.months || []); ms.has(m) ? ms.delete(m) : ms.add(m); await store.saveDoc('goals', id, { months: [...ms].sort((a, b) => a - b) }); break; }
    case 'gwho': { const g = findGoal(id); if (!g) break; const w = new Set(g.who || []); w.has(el.dataset.k) ? w.delete(el.dataset.k) : w.add(el.dataset.k); await store.saveDoc('goals', id, { who: FAMILY.map(f => f[0]).filter(k => w.has(k)) }); break; }
    case 'gvis': { const g = findGoal(id); if (!g) break; await store.saveDoc('goals', id, { visibility: g.visibility === 'private' ? 'shared' : 'private', owner: g.owner || S.me.key }); break; }
    case 'gdelete': if (confirm('Delete this goal and its ideas?')) { await store.deleteDoc('goals', id); location.replace('#/trips'); S.tfilter = 'goals'; toast('Goal deleted', ''); } break;
    case 'packsetup': { if (S.packlists.length) break; for (const w of PACK_WHO) await store.saveDoc('packlists', null, { listKey: w.key, kind: 'travel', name: w.name, packer: w.packer, items: STARTER_PACKS[w.key] }); toast('Packing lists ready', 'Edit them any time'); break; }
    case 'packadd': { const e = findEv(id); if (!e) break; if (!S.packlists.length) { for (const w of PACK_WHO) await store.saveDoc('packlists', null, { listKey: w.key, kind: 'travel', name: w.name, packer: w.packer, items: STARTER_PACKS[w.key] }); }
      const have = new Set(tripPacks(id).map(x => x.listKey)); S.sheet = { type: 'packadd', id, kind: 'travel', power: 'on', pick: isDay(e) && !have.has('day') ? ['day'] : [] }; rerender(); break; }
    case 'daysetup': await ensureDayList(); toast('Day trip list ready', 'Tap it to edit'); break;
    case 'gearnew': { const n = (prompt('Name the new list (e.g. Beach day, Fishing)') || '').trim().slice(0, 40); if (!n) break;
      const nid = await store.saveDoc('packlists', null, { listKey: 'gear-' + Math.random().toString(36).slice(2, 10), kind: 'gear', name: n, packer: S.me.key, items: [] });
      location.hash = '#/plist/' + nid; toast('List added', 'Now add your items'); break; }
    case 'gearren': { const l = findList(id); if (!l) break; const n = (prompt('Rename this list to:', l.name) || '').trim().slice(0, 40); if (!n || n === l.name) break; await store.saveDoc('packlists', id, { name: n }); toast('List renamed', n); break; }
    case 'geardel': { const l = findList(id); if (!l || l.kind !== 'gear' || l.listKey === 'day' || !confirm(`Delete the saved list "${l.name}"? Trips already using it keep their copy.`)) break; await store.deleteDoc('packlists', id); S.tfilter = 'pack'; location.replace('#/trips'); toast('List deleted', l.name); break; }
    case 'packkind': S.sheet.kind = el.dataset.v; if (el.dataset.v === 'camping') { await ensureCampLists(); if (!tripPacks(S.sheet.id).some(x => x.listKey === 'camp') && !S.sheet.pick.includes('camp')) S.sheet.pick.push('camp'); } else S.sheet.pick = S.sheet.pick.filter(k => k !== 'camp'); rerender(); break;
    case 'packpower': S.sheet.power = el.dataset.v; rerender(); break;
    case 'packscope': S.sheet[el.dataset.f] = el.dataset.f === 'intl' ? !!el.dataset.v : el.dataset.v; rerender(); break;
    case 'campsetup': await ensureCampLists(); toast('Camping lists ready', 'From your old camp list'); break;
    case 'packpick': { if (el.dataset.v === 'camp') await ensureCampLists(); const k = el.dataset.v, s2 = new Set(S.sheet.pick); s2.has(k) ? s2.delete(k) : s2.add(k); S.sheet.pick = [...s2]; rerender(); break; }
    case 'dopackadd': { const sh = S.sheet, e = findEv(sh.id); if (!e || !sh.pick.length) break; S.sheet = null;
      const camp = sh.kind === 'camping', power = sh.power || 'on', scope = { intl: !!sh.intl, weather: sh.weather || 'any' };
      for (const k of sh.pick) {
        const base = { tripId: e.id, tripTitle: e.title, tripDate: e.date, tripEnd: tripEnd(e), where: e.trip?.where || '', listKey: k, kind: camp ? 'camping' : 'travel', ...(camp ? { power } : {}), scope, createdBy: S.me.key, createdAt: nowIso() };
        if (k === 'day' || listFor(k, 'gear')) { if (k === 'day') await ensureDayList(); const l = listFor(k, 'gear');
          await store.saveDoc('packs', null, { ...base, kind: 'gear', name: l?.name || DAY_LIST.name, packer: l?.packer || DAY_LIST.packer, items: clone(l?.items || DAY_STARTER).filter(i => whenOk(i, scope)).map(i => ({ ...i, done: false })) }); continue; }
        if (k === 'camp') { const l = listFor('camp', 'camping');
          await store.saveDoc('packs', null, { ...base, kind: 'camping', power, name: 'Camping gear', packer: l?.packer || 'shaun', items: clone(l?.items || CAMP_STARTER.camp).filter(i => itemFits(i, scope, power)).map(({ power: _p, ...i }) => ({ ...i, done: false })) }); continue; }
        const w = PACK_WHO.find(x => x.key === k), l = listFor(k), cl = camp ? listFor(k, 'camping') : null;
        const extra = cl ? clone(cl.items || []).filter(i => itemFits(i, scope, power)).map(({ power: _p, ...i }) => ({ ...i, src: 'camp' })) : [];
        await store.saveDoc('packs', null, { ...base, name: l?.name || w.name, packer: l?.packer || w.packer, items: [...clone(l?.items || STARTER_PACKS[k] || []).filter(i => whenOk(i, scope)), ...extra].map(i => ({ ...i, done: false })) }); }
      rerender(); toast('Packing lists added', sh.pick.length + ' list' + (sh.pick.length > 1 ? 's' : '')); break; }
    case 'pitemedit': { const k = el.dataset.k, o = k === 'pack' ? findPack(id) : findList(id), x = o?.items?.[+el.dataset.i]; if (!x) break;
      S.sheet = { type: 'pitem', k, id, i: +el.dataset.i, text: x.text, cat: x.cat || 'Other', qty: x.qty || '', power: x.power || '', when: x.when || '', skip: !!x.skip }; rerender(); break; }
    case 'piwhen': syncPitemSheet(); S.sheet.when = el.dataset.v; rerender(); break;
    case 'pskip': { const x = findPack(id); if (!x) break; const items = clone(x.items || []), it = items[+el.dataset.i]; if (!it) break; it.skip = !it.skip; if (it.skip) it.done = false;
      if (el.dataset.close) S.sheet = null; await store.saveDoc('packs', id, { items }); rerender(); toast(it.skip ? 'Not needed this trip' : 'Back on the list', it.text); break; }
    case 'autotag': { const l = findList(id); if (!l) break; let n = 0;
      const items = (l.items || []).map(i => { if (i.when) return i; const m = AUTO_TAGS.find(([re]) => re.test(i.text)); if (!m) return i; n++; return { ...i, when: m[1] }; });
      if (!n) { toast('Nothing new to tag', 'Use the pencil to tag items yourself'); break; }
      await store.saveDoc('packlists', id, { items }); toast(`Tagged ${n} item${n > 1 ? 's' : ''}`, 'Check them and change any with the pencil'); break; }
    case 'picat': syncPitemSheet(); S.sheet.cat = el.dataset.v; rerender(); break;
    case 'picatnew': { syncPitemSheet(); const n = (prompt('Name the new group (e.g. Beach gear)') || '').trim().slice(0, 24); if (!n) break; S.sheet.cat = n; rerender(); break; }
    case 'dopitem': { syncPitemSheet(); const sh = S.sheet, col = sh.k === 'pack' ? 'packs' : 'packlists', o = col === 'packs' ? findPack(sh.id) : findList(sh.id); if (!o) break;
      const text = String(sh.text || '').trim(); if (!text) { toast('An item needs a name', ''); break; }
      const items = clone(o.items || []), cur = items[sh.i] || {}; const { power: _old, qty: _q, ...rest } = cur;
      const { when: _w, ...rest2 } = rest;
      items[sh.i] = { ...rest2, text, cat: sh.cat || 'Other', ...(String(sh.qty || '').trim() ? { qty: String(sh.qty).trim() } : {}), ...(col === 'packlists' ? (sh.power ? { power: sh.power } : {}) : (cur.power ? { power: cur.power } : {})), ...(col === 'packlists' ? (sh.when ? { when: sh.when } : {}) : (cur.when ? { when: cur.when } : {})) };
      S.sheet = null; await store.saveDoc(col, o.id, { items }); rerender(); toast('Item saved', text); break; }
    case 'pitemdelsheet': { const sh = S.sheet, col = sh.k === 'pack' ? 'packs' : 'packlists', o = col === 'packs' ? findPack(sh.id) : findList(sh.id); if (!o) break;
      const items = clone(o.items || []); items.splice(sh.i, 1); S.sheet = null; await store.saveDoc(col, o.id, { items }); rerender(); break; }
    case 'pgroupren': { const col = el.dataset.k === 'pack' ? 'packs' : 'packlists', o = col === 'packs' ? findPack(id) : findList(id); if (!o) break;
      const from = el.dataset.c, n = (prompt(`Rename the group "${from}" to:`, from) || '').trim().slice(0, 24); if (!n || n === from) break;
      await store.saveDoc(col, o.id, { items: (o.items || []).map(x => (x.cat || 'Other') === from ? { ...x, cat: n } : x) }); toast('Group renamed', n); break; }
    case 'ptick': { const x = findPack(id); if (!x) break; const items = clone(x.items || []); items[+el.dataset.i].done = !items[+el.dataset.i].done; await store.saveDoc('packs', id, { items }); break; }
    case 'pitemdel': { const col = el.dataset.k === 'pack' ? 'packs' : 'packlists', o = col === 'packs' ? findPack(id) : findList(id); if (!o) break; const items = clone(o.items || []); items.splice(+el.dataset.i, 1); await store.saveDoc(col, id, { items }); break; }
    case 'packreset': { const x = findPack(id); if (!x || !confirm('Untick everything on this list?')) break; await store.saveDoc('packs', id, { items: (x.items || []).map(i => ({ ...i, done: false })) }); break; }
    case 'packsave': { const x = findPack(id); if (!x) break;
      if (!confirm(`Save these ${(x.items || []).length} items as ${x.kind === 'gear' || x.listKey === 'camp' ? `your saved ${x.name} list` : `${x.name}'s list`} for future trips?`)) break;
      const strip = ({ text, cat, qty, when }) => ({ text, cat, ...(qty ? { qty } : {}), ...(when ? { when } : {}) });
      // Items this trip left out (tags/power) stay on the saved list.
      const leftOut = (key, kind) => (listFor(key, kind)?.items || []).filter(i => !itemFits(i, x.scope || { intl: true, weather: 'any' }, kind === 'camping' ? x.power : null) && !(x.items || []).some(t => t.text === i.text));
      const put = async (key, kind, name, items) => { const l = listFor(key, kind); if (l) await store.saveDoc('packlists', l.id, { items, packer: key === x.listKey ? x.packer : l.packer }); else await store.saveDoc('packlists', null, { listKey: key, kind, name, packer: x.packer, items }); };
      // Camping lists keep items for the other power type that weren't on this trip.
      const keepOther = (key) => leftOut(key, 'camping');
      const tagged = list => list.map(i => { const old = (listFor(x.listKey === 'camp' ? 'camp' : x.listKey, 'camping')?.items || []).find(o => o.text === i.text); return { ...strip(i), ...(old?.power ? { power: old.power } : {}) }; });
      if (x.listKey === 'camp') await put('camp', 'camping', 'Camping gear', [...tagged(x.items || []), ...keepOther('camp')]);
      else if (x.kind === 'gear') await put(x.listKey, 'gear', x.name, [...(x.items || []).map(strip), ...leftOut(x.listKey, 'gear')]);
      else {
        await put(x.listKey, 'travel', x.name, [...(x.items || []).filter(i => i.src !== 'camp').map(strip), ...leftOut(x.listKey, 'travel')]);
        if (x.kind === 'camping' && ((x.items || []).some(i => i.src === 'camp') || listFor(x.listKey, 'camping'))) await put(x.listKey, 'camping', (PEOPLE_ALL[x.listKey] || x.name) + ' · camp extras', [...tagged((x.items || []).filter(i => i.src === 'camp')), ...keepOther(x.listKey)]);
      }
      toast('Saved for next time', x.name); break; }
    case 'packdel': { const x = findPack(id); if (!x || !confirm(x.kind === 'gear' || x.listKey === 'camp' ? `Remove the ${x.name} list from this trip?` : `Remove ${x.name}'s list from this trip?`)) break; await store.deleteDoc('packs', id); history.back(); break; }
    case 'tfilter': S.tfilter = el.dataset.f; rerender(); break;
    case 'ifilter': S.ifilter = el.dataset.f; rerender(); break;
    case 'ivote': case 'idone': { const h = el.dataset.h || 'trip', e = hostObj(h, id); if (!e) break; const ideas = clone(hostIdeas(h, e)), x = ideas[+el.dataset.i]; if (!x) break;
      if (a === 'ivote') { x.votes = { ...(x.votes || {}) }; x.votes[S.me.key] = !x.votes[S.me.key]; } else x.done = !x.done;
      await hostSave(h, e, ideas); break; }
    case 'iedit': { const h = el.dataset.h || 'trip', e = hostObj(h, id), x = hostIdeas(h, e)[+el.dataset.i]; if (!x) break; S.sheet = { type: 'idea', h, id, i: +el.dataset.i, text: x.text, kind: x.kind || 'other', cost: x.cost || '', link: x.link || '', note: x.note || '' }; rerender(); break; }
    case 'ikind': syncIdeaSheet(); S.sheet.kind = el.dataset.v; rerender(); break;
    case 'doidea': { syncIdeaSheet(); const sh = S.sheet, e = hostObj(sh.h, sh.id); if (!e) break; const text = String(sh.text || '').trim(); if (!text) { toast('An idea needs a name', ''); break; }
      let link = String(sh.link || '').trim(); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
      const ideas = clone(hostIdeas(sh.h, e)); ideas[sh.i] = { ...ideas[sh.i], text, kind: sh.kind, cost: Number(sh.cost) || 0, link, note: sh.note || '' };
      S.sheet = null; await hostSave(sh.h, e, ideas); rerender(); toast('Idea saved', text); break; }
    case 'delidea': { const sh = S.sheet, e = hostObj(sh.h, sh.id); if (!e) break; const ideas = clone(hostIdeas(sh.h, e)); ideas.splice(sh.i, 1); S.sheet = null; await hostSave(sh.h, e, ideas); rerender(); break; }
    case 'dbxagain': try { await DBX.connect(S.settings.dropboxKey || DROPBOX_KEY); rerender(); } catch (e) { toast('Dropbox', e.message); } break;
    case 'dbxcancel': DBX.cancelConnect(); rerender(); break;
    case 'dbxnow': await runBackup(true); break;
    case 'dbxoff': if (confirm('Stop Dropbox backups on this phone? Your existing backups stay in Dropbox.')) { DBX.disconnect(); localStorage.removeItem('tf-dbx-hash'); rerender(); toast('Dropbox disconnected', ''); } break;
    case 'dbxrestore': {
      const days = await DBX.listDaily();
      const pick = prompt(`Restore which backup?\n\nType 0 for the latest, or a date:\n${days.slice(0, 10).map(n => n.replace('taskforce-', '').replace('.json', '')).join('\n')}`, '0');
      if (pick === null) break;
      try {
        const path = pick.trim() === '0' || !pick.trim() ? DBX.LATEST : `/daily/taskforce-${pick.trim()}.json`;
        const data = await DBX.download(path);
        if (!Array.isArray(data.jobs)) throw new Error('Not a TaskForce backup');
        const replace = confirm(`Restore ${data.jobs.length} to-dos and ${(data.projects || []).length} projects from Dropbox?\n\nOK = replace everything now in TaskForce\nCancel = add them to what's there`);
        await store.importAll(data, replace); toast('Restored from Dropbox', `${data.jobs.length} to-dos`);
      } catch (e) { toast('Couldn’t restore', e.message); }
      break;
    }
    case 'starter': await store.loadStarter(); toast('Starter list loaded', '22 to-dos added'); break;
    case 'resetdemo': await store.resetDemo(); toast('Demo reset', ''); break;
  }
});
function syncForm() {
  const f = document.querySelector('[data-form=edit]'); if (!f || !S.editing) return;
  const fd = new FormData(f);
  for (const k of ['name', 'category', 'every', 'unit', 'countFrom', 'onDay', 'nextDue', 'lastDone', 'remindWhen', 'remindAgain', 'remindTime', 'notes']) if (fd.has(k)) S.editing[k] = fd.get(k);
  S.editing.important = fd.has('important');
}
function filterFlags(q) { q = q.toLowerCase().trim(); document.querySelectorAll('.flgrid button').forEach(b => { b.hidden = !!q && !b.dataset.n.includes(q); }); }
document.addEventListener('input', ev => {
  if (ev.target.id === 'fl-q') { filterFlags(ev.target.value); return; }
  // v1.25: an end date follows the start date, so the date picker opens on the right month (not today).
  const pairs = { 'bk-start': 'bk-end', 'e-date': 'e-end' };
  if (pairs[ev.target.id] && /^\d{4}-\d{2}-\d{2}$/.test(ev.target.value)) {
    const end = document.getElementById(pairs[ev.target.id]), v = ev.target.value;
    if (end) { end.min = v; const k = S.sheet?.b?.kind, nxt = (k === 'stay' || k === 'cruise') && ev.target.id === 'bk-start' ? L.addDays(v, 1) : v;
      if (!end.value || end.value < v || end.dataset.auto === '1') { end.value = nxt; end.dataset.auto = '1'; } }
  }
  if (ev.target.id === 'bk-end' || ev.target.id === 'e-end') delete ev.target.dataset.auto;
  if (ev.target.id === 'q') { S.search = ev.target.value; const pos = ev.target.selectionStart; rerender(); const q = document.getElementById('q'); q.focus(); q.setSelectionRange(pos, pos); }
});
// Edit form: when the repeat or last-done date changes, work out the new due date straight away.
function recalcDue() {
  const f = document.querySelector('[data-form=edit]'); if (!f) return;
  const fd = new FormData(f), hint = document.getElementById('due-hint'), due = f.querySelector('[name=nextDue]');
  const job = { every: Math.max(1, Number(fd.get('every')) || 1), unit: fd.get('unit'), countFrom: fd.get('countFrom') === 'fixed' ? 'fixed' : 'done', onDay: fd.get('onDay') === '' ? null : Number(fd.get('onDay')), nextDue: due.value };
  const last = fd.get('lastDone'), t = T();
  if (job.countFrom === 'done' && last) {
    const nd = L.nextDueAfter(job, last);
    due.value = nd;
    hint.textContent = `Next due updated to ${L.niceDate(nd, t)} (${L.intervalText(job.every, job.unit)} after ${L.niceDate(last, t)}).`;
  } else if (job.countFrom === 'fixed' && due.value && job.onDay !== null) {
    const nd = L.snapToWeekday(due.value, job.onDay);
    if (nd !== due.value) { due.value = nd; hint.textContent = `Next due moved to ${L.niceDate(nd, t)} to land on a ${L.DAY_NAMES[job.onDay]}.`; }
    else hint.textContent = 'Fixed schedule: the next due date stays as set; the new repeat applies after that.';
  } else if (job.countFrom === 'fixed') {
    hint.textContent = 'Fixed schedule: the next due date stays as set; the new repeat applies after that.';
  } else hint.textContent = 'Add a last-done date to work out the next due date.';
  if (S.editing) S.editing.nextDue = due.value;
}
document.addEventListener('change', async ev => {
  const el = ev.target;
  if (el.hasAttribute && el.hasAttribute('data-recalc')) { recalcDue(); return; }
  const c = el.dataset.change; if (!c) return;
  const j = el.dataset.id ? findJob(el.dataset.id) : null;
  switch (c) {
    case 'due': if (j && el.value) { await store.saveJob(j.id, { nextDue: el.value }); toast('Due date changed', L.niceDate(el.value, T())); } break;
    case 'notes': if (j) await store.saveJob(j.id, { notes: el.value }); break;
    case 'photo': if (j && el.files[0]) { try { await store.saveJob(j.id, { photo: await compressPhoto(el.files[0]) }); } catch { toast('Couldn’t add that photo', 'Try a different one'); } } break;
    case 'custstart': await store.saveSettings({ custody: { ...custody(), start: el.value || null } }); toast('Saved', el.value ? 'Changeover every ' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][L.weekday(el.value)] + ', week on / week off' : ''); break;
    case 'custother': await store.saveSettings({ custody: { ...custody(), other: el.value.trim().slice(0, 20) || 'Heidi' } }); break;
    case 'custnames': await store.saveSettings({ custody: { ...custody(), names: el.value.trim().slice(0, 30) || 'Emma & Alex' } }); break;
    case 'deftime': await store.saveSettings({ defaultTime: el.value }); toast('Default time saved', el.value); break;
    case 'import': {
      const file = el.files[0]; if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!Array.isArray(data.jobs)) throw new Error('Not a TaskForce backup');
        const replace = confirm(`Restore ${data.jobs.length} jobs?\n\nOK = replace everything now in TaskForce\nCancel = add them to what's there`);
        await store.importAll(data, replace); toast('Backup restored', `${data.jobs.length} jobs`);
      } catch (e) { toast('Couldn’t restore that file', e.message); }
      break;
    }
    case 'amtn': S.sheet.amt = { ...S.sheet.amt, n: Math.max(1, +el.value || 1) }; rerender(); break;
    case 'amtunit': S.sheet.amt = { ...S.sheet.amt, unit: el.value }; rerender(); break;
    case 'xnote': S.sheet.note = el.value; break;
    case 'xnormal': S.sheet.normal = el.checked; break;
    case 'lth': S.sheet.hours = Math.max(0, +el.value || 0); rerender(); break;
    case 'ltd': S.sheet.date = el.value || T(); break;
    case 'ltn': S.sheet.note = el.value; break;
    case 'ssd': S.sheet.date = el.value || T(); rerender(); break;
    case 'sss': S.sheet.start = el.value; rerender(); break;
    case 'sse': S.sheet.end = el.value; rerender(); break;
    case 'ssn': S.sheet.note = el.value; break;
    case 'pnotes': await store.saveDoc('projects', el.dataset.id, { notes: el.value }); break;
    case 'perday': await store.saveSettings({ hoursPerDay: Math.max(1, Math.min(24, +el.value || 6)) }); toast('Saved', `A project day = ${el.value} hours`); break;
    case 'perweek': await store.saveSettings({ daysPerWeek: Math.max(1, Math.min(7, +el.value || 5)) }); toast('Saved', `A project week = ${el.value} days`); break;
    case 'allday': case 'evrepeat': syncEvForm(); rerender(); break;
    case 'packer': await store.saveDoc(el.dataset.k === 'pack' ? 'packs' : 'packlists', el.dataset.id, { packer: el.value }); toast('Saved', 'Packed by ' + packerName(el.value)); break;
    case 'gfield': { const k = el.dataset.k, num = ['days', 'cost', 'saved'].includes(k); let v = num ? (el.value === '' ? null : Number(el.value)) : el.value.trim();
      if (k === 'name' && !v) { toast('A goal needs a name', ''); rerender(); break; } await store.saveDoc('goals', el.dataset.id, { [k]: v }); break; }
    case 'bkcur': syncBkSheet(); rerender(); break;
    case 'pday': printOpts().d = el.value; break;
    case 'tfile': {
      const file = el.files?.[0]; el.value = ''; if (!file) break;
      const tid = el.dataset.id, fk = el.dataset.for, isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      if (!isPdf && !/^image\//.test(file.type)) { toast('Use a photo or a PDF', ''); break; }
      let data;
      try { data = isPdf ? await readFileAsDataURL(file) : await compressPhoto(file); } catch { toast('Couldn’t read that file', ''); break; }
      if (data.length > 950000) { toast('That file is too big', 'PDFs need to be under about 700 KB. A screenshot of the pass works well.'); break; }
      toast('Saving…', file.name);
      const meta = { name: file.name.replace(/\.[^.]+$/, '') + (isPdf ? '.pdf' : '.jpg'), type: isPdf ? 'application/pdf' : 'image/jpeg', size: Math.round(data.length * 0.75) };
      const fid = await store.saveDoc('tripfiles', null, { tripId: tid, for: fk, ...meta, data, by: S.me.key, at: nowIso() });
      const info = fk === 'pp' ? {} : tinfo(tid);
      if (fk === 'pp') { const k = tid.slice(3), pp = ppOf(k); await store.saveDoc('passports', k, { files: [...(pp.files || []), { id: fid, ...meta }] }); toast('Attached', meta.name); break; }
      if (fk === 'ins') await saveInfo(tid, { insurance: { ...(info.insurance || {}), files: [...(info.insurance?.files || []), { id: fid, ...meta }] } });
      else if (fk.startsWith('bk:')) { const list = bookingsOf(tid), b = list.find(x => x.id === fk.slice(3)); if (b) { b.files = [...(b.files || []), { id: fid, ...meta }]; await saveBookings(tid, list); } }
      else { const legs = clone(info.legs || []), l = legs.find(x => 'leg:' + x.id === fk); if (l) { l.files = [...(l.files || []), { id: fid, ...meta }]; await saveInfo(tid, { legs }); } }
      toast('Attached', meta.name); break;
    }
    case 'twhere': { const e = findEv(el.dataset.id); if (e) await saveTrip(e, { where: el.value.trim() }); break; }
    case 'tbudget': { const e = findEv(el.dataset.id); if (e) await saveTrip(e, { budget: Number(el.value) || 0 }); break; }
    case 'tnotes': { const e = findEv(el.dataset.id); if (e) await saveTrip(e, { notes: el.value }); break; }
    case 'pongoing': syncProjForm(); if (S.edProj.ongoing && (S.edProj.status === 'planned' || S.edProj.status === 'idea')) S.edProj.status = 'active'; rerender(); break;
    case 'donedate': S.sheet.date = el.value || T(); rerender(); break;
  }
});
document.addEventListener('submit', async ev => {
  const f = ev.target; ev.preventDefault();
  const fd = new FormData(f);
  if (f.classList.contains('addstep')) {
    // Keep the chosen group/type for the next item; clear the text boxes.
    if (!String(fd.get('text') ?? fd.get('name') ?? fd.get('code') ?? fd.get('key') ?? 'x').trim()) { f.querySelector('input')?.focus(); toast('Type something first', ''); return; }
    for (const el of f.querySelectorAll('input:not([type=date])')) { if (f.dataset.form === 'dbx') break; el.value = ''; el.defaultValue = ''; }
    for (const el of f.querySelectorAll('select')) for (const o of el.options) o.defaultSelected = o.selected;
  }
  if (f.dataset.form === 'login') {
    try { await store.signIn(fd.get('email'), fd.get('pw')); } catch (e) { $app.innerHTML = viewLogin('That email and password didn’t work. Try again.'); }
  } else if (f.dataset.form === 'step') {
    const j = findJob(f.dataset.id), text = String(fd.get('text') || '').trim();
    if (j && text) await store.saveJob(j.id, { steps: [...(j.steps || []), { text, done: false }] });
  } else if (f.dataset.form === 'pstep' || f.dataset.form === 'pmat' || f.dataset.form === 'pprep') {
    const p = findProj(f.dataset.id), text = String(fd.get('text') || '').trim(); if (!p || !text) return;
    if (f.dataset.form === 'pstep') await store.saveDoc('projects', p.id, { steps: [...(p.steps || []), { text, hours: Number(fd.get('hours')) || 0, done: false }] });
    if (f.dataset.form === 'pmat') await store.saveDoc('projects', p.id, { materials: [...(p.materials || []), { text, qty: String(fd.get('qty') || '').trim(), cost: Number(fd.get('cost')) || 0, done: false }] });
    if (f.dataset.form === 'pprep') { const date = fd.get('date'); if (!date) { toast('Pick a day for the reminder', ''); return; } await store.saveDoc('projects', p.id, { prep: [...(p.prep || []), { text, date, done: false }] }); }
  } else if (f.dataset.form === 'project') {
    syncProjForm(); const e = S.edProj, name = String(e.name || '').trim();
    if (!name) { document.getElementById('pname-err').hidden = false; document.getElementById('p-name').focus(); return; }
    const unit = e.estU || 'hours', hob = e.kind === 'hobby', ong = hob && !!e.ongoing;
    const data = { name, kind: hob ? 'hobby' : 'house', hobby: hob ? (e.hobby || hobbies()[0]?.id || '') : null, ongoing: ong, category: hob ? (e.category || 'house') : e.category, status: e.status || 'planned',
      estHours: ong || e.estN === '' || e.estN == null ? 0 : L.toHours(Number(e.estN) || 0, unit, perDay(), perWeek()), unitPref: unit, budget: ong || e.budget === '' || e.budget == null ? null : Number(e.budget),
      assignee: e.assignee || 'either', visibility: e.visibility === 'private' ? 'private' : 'shared', owner: e.owner || S.me.key, notes: e.notes || '' };
    if (ong && data.status === 'planned') data.status = 'active';
    const id = f.dataset.id;
    if (id) { await store.saveDoc('projects', id, data); S.edProj = null; history.back(); toast('Saved', name); }
    else { const nid = await store.saveDoc('projects', null, { ...data, steps: [], materials: [], sessions: [], prep: [], timeLog: [], createdBy: S.me.key, createdAt: nowIso() }); S.edProj = null; location.replace('#/project/' + nid); toast('Project added', name); }
  } else if (f.dataset.form === 'event') {
    syncEvForm(); const e = S.edEv, title = String(e.title || '').trim();
    if (!title) { document.getElementById('etitle-err').hidden = false; document.getElementById('e-title').focus(); return; }
    const data = { title, type: e.type || 'Event', date: e.date || T(), endDate: e.range && e.endDate && e.endDate > e.date ? e.endDate : null, allDay: e.allDay !== false, start: e.allDay === false ? e.start : null, end: e.allDay === false ? e.end : null,
      repeat: e.repeat || 'none', until: e.repeat && e.repeat !== 'none' && e.until ? e.until : null, visibility: e.visibility === 'private' ? 'private' : 'shared', owner: e.owner || S.me.key, away: !!e.away, remind: e.remind || 'none', notes: e.notes || '' };
    const id = f.dataset.id;
    if (id) { const old = findEv(id); if (old && (old.date !== data.date || old.start !== data.start || old.remind !== data.remind)) data.notify = null; await store.replaceDoc('events', id, { ...old, ...data, notify: data.notify === null ? null : old?.notify || null }); }
    let nid = id;
    if (id) for (const x of S.packs.filter(x => x.tripId === id)) await store.saveDoc('packs', x.id, { tripTitle: data.title, tripDate: data.date, tripEnd: data.endDate || data.date });
    const fromGoal = !id && e.goal ? findGoal(e.goal) : null;
    if (!id) nid = await store.saveDoc('events', null, { ...data, createdBy: S.me.key, createdAt: nowIso(), ...(fromGoal ? { goal: fromGoal.id, trip: { where: fromGoal.where || '', budget: Number(fromGoal.cost) || 0, ideas: clone(fromGoal.ideas || []), notes: fromGoal.notes || '' } } : {}) });
    if (fromGoal) await store.saveDoc('goals', fromGoal.id, { status: 'booked', tripId: nid });
    S.edEv = null;
    if (isTrip(data) && id && S.tripinfo.some(x => x.id === id)) { const old = findEv(id); await syncKidItin({ ...(old || {}), ...data, id }); }
    if (isTrip(data)) { location.replace('#/trip/' + nid); toast(id ? 'Trip saved' : 'Trip added', `${title} · ${L.niceDate(data.date, T())}`); return; } if (S.cal) { S.cal.sel = data.date; S.cal.month = data.date.slice(0, 7); } else S.cal = { month: data.date.slice(0, 7), sel: data.date, view: 'month' };
    location.replace('#/calendar'); toast(id ? 'Event saved' : 'Event added', `${title} · ${L.niceDate(data.date, T())}`);
  } else if (f.dataset.form === 'pitem') {
    const col = f.dataset.k === 'pack' ? 'packs' : 'packlists', o = col === 'packs' ? findPack(f.dataset.id) : findList(f.dataset.id);
    const text = String(fd.get('text') || '').trim(); if (!o || !text) return;
    S.lastCat = fd.get('cat') || 'Other';
    await store.saveDoc(col, o.id, { items: [...(o.items || []), { text, cat: S.lastCat, ...(String(fd.get('qty') || '').trim() ? { qty: String(fd.get('qty')).trim() } : {}), ...(fd.get('power') ? { power: fd.get('power') } : {}), ...(col === 'packs' ? { done: false } : {}) }] });
    setTimeout(() => document.querySelector('[data-form=pitem] [name=text]')?.focus(), 50);
  } else if (f.dataset.form === 'idea') {
    const h = f.dataset.h || 'trip', e = hostObj(h, f.dataset.id), text = String(fd.get('text') || '').trim(); if (!e || !text) return;
    await hostSave(h, e, [...hostIdeas(h, e), { text, kind: fd.get('kind') || 'do', cost: Number(fd.get('cost')) || 0, votes: { [S.me.key]: true }, by: S.me.key, done: false }]);
    setTimeout(() => document.querySelector('[data-form=idea] [name=text]')?.focus(), 50);
  } else if (f.dataset.form === 'dbx') {
    const key = String(fd.get('key') || '').trim();
    if (!key) { toast('Paste the Dropbox App key first', ''); return; }
    if (key !== S.settings.dropboxKey) await store.saveSettings({ dropboxKey: key });
    try { await DBX.connect(key); rerender(); } catch (e) { toast('Couldn’t start Dropbox', e.message); }
  } else if (f.dataset.form === 'dbxcode') {
    try {
      await DBX.finishWithCode(fd.get('code')); rerender(); toast('Dropbox connected', 'Backing up now…');
      setTimeout(() => runBackup(true), 800);
    } catch (e) { toast('Dropbox', e.message); }
  } else if (f.dataset.form === 'cat') {
    const name = String(fd.get('name') || '').trim(); if (!name) return;
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20) || 'cat';
    if (cats().some(c => c.id === id)) { toast('That category already exists', ''); return; }
    await store.saveSettings({ categories: [...cats(), { id, name, color: fd.get('color'), icon: fd.get('icon') }] });
  } else if (f.dataset.form === 'edit') {
    syncForm();
    const e = S.editing, name = String(e.name || '').trim();
    if (!name) { const er = document.getElementById('name-err'); er.hidden = false; document.getElementById('f-name').focus(); return; }
    const t = T();
    const job = {
      name, type: e.type, category: e.category, every: Math.max(1, Number(e.every) || 1), unit: e.unit, countFrom: e.countFrom === 'fixed' ? 'fixed' : 'done',
      onDay: e.onDay === '' || e.onDay === null || e.onDay === undefined ? null : Number(e.onDay), lastDone: e.lastDone || null,
      remindWhen: e.remindWhen, remindAgain: e.remindAgain, remindTime: e.remindTime || '18:00', assignee: e.assignee || 'either', important: !!e.important, notes: e.notes || ''
    };
    job.nextDue = e.nextDue || (job.lastDone ? L.addInterval(job.lastDone, job.every, job.unit) : t);
    // One-off: chosen in "How often", or 0 typed in "Repeat every".
    job.once = e.type !== 'item' && (e.mode === 'once' || String(e.every).trim() === '0');
    if (job.once) Object.assign(job, { every: 1, unit: 'weeks', countFrom: 'fixed', onDay: null, nextDue: e.nextDue || t });
    const id = f.dataset.id;
    // Safety net: repeat changed but the due date wasn't touched, on a job counted from when it's done.
    const orig = id ? findJob(id) : null;
    if (orig && !job.once && job.countFrom === 'done' && job.lastDone && job.nextDue === orig.nextDue &&
        (String(orig.every) !== String(job.every) || orig.unit !== job.unit || orig.countFrom !== job.countFrom || String(orig.onDay ?? '') !== String(job.onDay ?? '') || orig.lastDone !== job.lastDone)) {
      job.nextDue = L.nextDueAfter(job, job.lastDone);
    }
    if (id) { await store.saveJob(id, job); S.editing = null; history.back(); toast('Saved', name); }
    else {
      const nid = await store.saveJob(null, { ...job, steps: [], createdBy: S.me.key, createdAt: nowIso() });
      await store.addHistory({ jobId: nid, jobName: name, kind: 'created', date: t, at: nowIso(), by: S.me.key });
      S.editing = null; location.replace('#/job/' + nid); toast('Added', name);
    }
  }
});
document.addEventListener('keydown', ev => {
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.card[role=button]')) { ev.preventDefault(); ev.target.click(); }
  if (ev.key === 'Escape' && S.sheet) { S.sheet = null; rerender(); }
});
window.addEventListener('hashchange', () => { S.sheet = null; render(); window.scrollTo(0, 0); });

// ---------- start ----------
DBX.finishConnect().then(r => { if (r) { toast(r.ok ? 'Dropbox connected' : 'Dropbox', r.ok ? 'Backing up now…' : r.msg); if (r.ok) { let n = 0; const go = () => S.loaded ? runBackup(true) : (n++ < 40 && setTimeout(go, 500)); setTimeout(go, 1500); } if (S.loaded) rerender(); } }).catch(e => toast('Dropbox', e.message));
let unsubs = [];
store.start(me => {
  unsubs.forEach(u => typeof u === 'function' && u()); unsubs = [];
  S.me = me;
  if (!me) { $app.innerHTML = viewLogin(); return; }
  if (me.key === 'unknown') { $app.innerHTML = viewLogin(`${me.name} isn’t set up in firebase-config.js yet.`); return; }
  if (me.kid) { startKid(me); return; }
  S.loaded = false; let got = 0;
  const ready = () => { if (++got >= 2) { S.loaded = true; setTimeout(() => syncDstTodo().catch(console.error), 2000); } render(); };
  let first = { jobs: true, hist: true };
  unsubs.push(store.onJobs(list => { S.jobs = list.filter(j => !j.completed); S.doneJobs = list.filter(j => j.completed); if (first.jobs) { first.jobs = false; ready(); } else { rerender(); scheduleBackup(); if (S.loaded && !S.dstChecked) setTimeout(() => syncDstTodo().catch(console.error), 1500); } }));
  unsubs.push(store.onHistory(list => { S.history = list; if (first.hist) { first.hist = false; ready(); } else { rerender(); scheduleBackup(); } }));
  unsubs.push(store.onCol('projects', list => { S.projects = list; if (S.loaded) { rerender(); scheduleBackup(); } }));
  unsubs.push(store.onCol('events', list => { S.events = list; if (S.loaded) { rerender(); scheduleBackup(); } }));
  unsubs.push(store.onCol('goals', list => { S.goals = list; if (S.loaded) { rerender(); scheduleBackup(); } }));
  unsubs.push(store.onCol('packs', list => { S.packs = list; if (S.loaded) { rerender(); scheduleBackup(); } }));
  unsubs.push(store.onCol('packlists', list => { S.packlists = list; if (S.loaded) { rerender(); scheduleBackup(); } }));
  unsubs.push(store.onCol('tripinfo', list => { S.tripinfo = list; if (S.loaded) { rerender(); scheduleBackup(); } }));
  unsubs.push(store.onCol('passports', list => { S.passports = list; if (S.loaded) { rerender(); scheduleBackup(); } }));
  unsubs.push(store.onSettings(s => { S.settings = { categories: DEFAULT_CATEGORIES, defaultTime: '18:00', ...s }; if (S.loaded) rerender(); }));
  render();
  // Keep this phone linked for push reminders (see store.linkPush). The bot notes each delivery in users/{key}.
  if (!DEMO) unsubs.push(store.onOne('users', me.key, u => { S.push = u?.push || null; if (S.loaded && location.hash.startsWith('#/settings')) rerender(); }));
  setTimeout(checkPush, 4000);
  // Daily safety net: back up shortly after opening if the last Dropbox backup is over 20 hours old.
  setTimeout(() => { const st = DBX.status(); if (st.connected && (!st.last || Date.now() - Date.parse(st.last) > 20 * 3600e3)) runBackup(false); }, 8000);
}).catch(e => { $app.innerHTML = `<div class="login">${shieldSvg(72)}<div class="err">Couldn’t start TaskForce: ${esc(e.message || e)}</div></div>`; });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(e => console.warn('SW', e));
  navigator.serviceWorker.addEventListener('message', ev => { if (ev.data?.type === 'open' && ev.data.hash) location.hash = ev.data.hash; });
}
