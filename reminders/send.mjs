// TaskForce reminder bot. Runs every hour on GitHub Actions and sends push reminders
// for jobs, calendar events and project prep, using the same rules as the app (logic.js).
// Job reminders pause for anyone marked away on the calendar.
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { shouldNotify, nowIn, daysUntil, niceDate, TZ, eventReminderDue, awayPeople, prepDue, tasksDue, addDays, weekday, eventOccurrences, daysBetween, custodyMine, nextChangeover } from '../logic.js';

const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
if (!sa.project_id) { console.error('FIREBASE_SERVICE_ACCOUNT secret is missing.'); process.exit(1); }
initializeApp({ credential: cert(sa) });
const db = getFirestore();
const fcm = getMessaging();
const APP_URL = process.env.APP_URL || '';
const TEST = process.env.TEST === 'true';

const now = nowIn(TZ);
console.log(`Sydney time ${now.date} ${now.hour}:${String(now.minute).padStart(2, '0')}`);

const users = {};
for (const d of (await db.collection('users').get()).docs) users[d.id] = { ...d.data(), id: d.id };

async function sendTo(keys, data) {
  let sent = 0;
  for (const k of keys) {
    const u = users[k]; const tokens = [...new Set(u?.tokens || [])];
    if (!tokens.length) { console.log('  no phone registered for one person'); continue; }
    const res = await fcm.sendEachForMulticast({
      tokens, data: Object.fromEntries(Object.entries(data).map(([a, b]) => [a, String(b ?? '')])),
      webpush: { headers: { Urgency: 'high', TTL: '86400' } }
    });
    const dead = [];
    console.log(`  sent: ${res.responses.filter(r => r.success).length} of ${tokens.length} phone(s)`);
    res.responses.forEach((r, i) => {
      if (r.success) sent++;
      else { console.log(`  failed: ${r.error?.code}`); if (['messaging/registration-token-not-registered', 'messaging/invalid-argument', 'messaging/invalid-registration-token'].includes(r.error?.code)) dead.push(tokens[i]); }
    });
    // v1.30: note the result on the person, so Settings can show it and the app never re-uses a dead token.
    const ok = res.responses.some(r => r.success), push = {};
    if (ok) push.lastOk = new Date().toISOString();
    if (dead.length) push.dead = [...new Set([...(u.push?.dead || []), ...dead.map(t => t.slice(-24))])].slice(-10);
    u.push = { ...(u.push || {}), ...push }; u.tokens = tokens.filter(t => !dead.includes(t));
    const upd = {}; if (Object.keys(push).length) upd.push = push; if (dead.length) upd.tokens = FieldValue.arrayRemove(...dead);
    if (Object.keys(upd).length) await db.collection('users').doc(k).set(upd, { merge: true });
  }
  return sent;
}

if (TEST) {
  const n = await sendTo(Object.keys(users), { title: 'TaskForce test', body: 'Reminders are working on this phone.', hash: '#/home', tag: 'test' });
  console.log(`Test sent to ${n} phone(s).`);
  process.exit(0);
}

const all = async c => (await db.collection(c).get()).docs.map(d => ({ ...d.data(), id: d.id }));
const [jobs, events, projects, tripinfo] = await Promise.all([all('jobs'), all('events'), all('projects'), all('tripinfo')]);
const appSet = (await db.collection('settings').doc('app').get()).data() || {};
const defHour = Number(String(appSet.defaultTime || '18:00').split(':')[0]) || 18;
const everyone = Object.keys(users);
const away = awayPeople(events, now.date, everyone);
// Logs of a public repo can be read by anyone with a GitHub account: never print names or who is away here.
const due = jobs.filter(j => shouldNotify(j, now));
console.log(`${jobs.length} jobs, ${due.length} reminder(s) due now`);

// Group by person so a busy day is one tidy notification, not a flood.
const perPerson = {};
for (const j of due) {
  const keys = (!j.assignee || j.assignee === 'either' ? everyone : [j.assignee]).filter(k => !away.has(k));
  for (const k of keys) (perPerson[k] = perPerson[k] || []).push(j);
}
const line = j => {
  const n = daysUntil(j, now.date);
  if (n < 0) return `${-n} d late`;
  if (n === 0) return 'due today';
  if (n === 1) return 'due tomorrow';
  return `due ${niceDate(j.nextDue, now.date)}`;
};
for (const [k, list] of Object.entries(perPerson)) {
  if (list.length <= 3) {
    for (const j of list) {
      const title = j.type === 'item' ? `${j.name}: time to replace?` : j.name;
      const body = j.type === 'item' ? `${line(j)} · Replaced or still good?` : `${line(j)} · tap Done when it’s sorted`;
      if (await sendTo([k], { title, body, jobId: j.id, kind: j.type || 'job', tag: j.id })) j._sent = true;
    }
  } else {
    const names = list.slice(0, 3).map(j => j.name).join(', ');
    if (await sendTo([k], { title: `${list.length} to-dos need you`, body: `${names} +${list.length - 3} more`, hash: '#/jobs', tag: 'summary' })) list.forEach(j => { j._sent = true; });
  }
}
// v1.30: only counts as reminded if it reached a phone. Otherwise the next run tries again.
for (const j of due.filter(j => j._sent)) await db.collection('jobs').doc(j.id).update({ notify: { due: j.nextDue, last: now.date } });

// Calendar events
let evSent = 0;
for (const ev of events) {
  const occ = eventReminderDue(ev, now, defHour); if (!occ) continue;
  const keys = ev.visibility === 'private' && ev.owner ? [ev.owner] : everyone;
  const when = occ === now.date ? (ev.allDay === false && ev.start ? `today at ${ev.start}` : 'today') : occ === addDays(now.date, 1) ? 'tomorrow' : niceDate(occ, now.date);
  const n = await sendTo(keys, { title: ev.title, body: `${ev.type || 'Event'} · ${when}`, hash: '#/calendar', tag: 'ev-' + ev.id });
  if (n) await db.collection('events').doc(ev.id).update({ notify: { occ, last: now.date } }); if (n) evSent++;
}
// Project "get ready" reminders
let prepSent = 0;
let taskSent = 0;
for (const p of projects) {
  // A "just me" project only ever reminds its owner.
  const priv = p.visibility === 'private' && p.owner;
  const projKeys = priv ? [p.owner] : !p.assignee || p.assignee === 'either' ? everyone : [p.assignee];
  const upd = {};
  const list = prepDue(p, now, defHour);
  if (list.length) {
    const ok = [];
    for (const x of list) if (await sendTo(projKeys, { title: `Get ready: ${x.text}`, body: `For ${p.name}`, hash: '#/project/' + p.id, tag: 'prep-' + p.id })) ok.push(x);
    if (ok.length) upd.prep = (p.prep || []).map(x => ok.some(y => y.text === x.text && y.date === x.date) ? { ...x, notified: true } : x);
    prepSent += ok.length;
  }
  const tl = tasksDue(p, now, defHour);
  if (tl.length) {
    const ok = [];
    for (const x of tl) {
      const keys = priv ? [p.owner] : x.who && x.who !== 'either' ? [x.who] : projKeys;
      const late = x.due < now.date;
      if (await sendTo(keys, { title: x.text, body: `${p.name} · ${late ? 'was due ' + niceDate(x.due, now.date) : 'due today'}`, hash: '#/project/' + p.id, tag: 'task-' + p.id })) ok.push(x);
    }
    if (ok.length) upd.steps = (p.steps || []).map(x => ok.includes(x) ? { ...x, notified: true } : x);
    taskSent += ok.length;
  }
  if (Object.keys(upd).length) await db.collection('projects').doc(p.id).update(upd);
}
// Trips (v1.23, bookings v1.24): travel insurance missing, and flights tomorrow.
let tripSent = 0;
if (now.hour >= defHour) for (const ev of events.filter(e => e.type === 'Holiday')) {
  const info = tripinfo.find(x => x.id === ev.id) || {}, keys = ev.visibility === 'private' && ev.owner ? [ev.owner] : everyone;
  const left = Math.round((Date.parse(ev.date) - Date.parse(now.date)) / 864e5);
  const upd = {};
  if (!info.insurance?.type && [21, 14, 7, 3, 1].includes(left) && info.insNotified !== now.date) {
    const n = await sendTo(keys, { title: `Travel insurance: ${ev.title}`, body: `${left === 1 ? 'You leave tomorrow' : left + ' days to go'} and no travel insurance is added. Tap to add it.`, hash: '#/trip/' + ev.id, tag: 'ins-' + ev.id });
    if (n) { upd.insNotified = now.date; tripSent++; }
  }
  const tomorrow = addDays(now.date, 1), flown = { ...(info.flightNotified || {}) };
  // v1.24: flights live in bookings (kind 'flight'); older trips may still have legs.
  const flights = [...(info.bookings || []).filter(b => b.kind === 'flight').map(b => ({ id: b.id, flightNo: b.flightNo || b.name, from: b.from, to: b.to, depDate: b.start, depTime: b.startTime, files: b.files, bags: [b.checkedBag && b.checkedBag + ' checked', b.cabinBag && b.cabinBag + ' cabin'].filter(Boolean).join(', '), term: b.depTerminal })), ...(info.legs || [])];
  for (const l of flights) if (l.depDate === tomorrow && flown[l.id] !== now.date) {
    const n = await sendTo(keys, { title: `Flight tomorrow: ${[l.flightNo, l.from && l.to ? l.from + ' → ' + l.to : ''].filter(Boolean).join(' · ') || ev.title}`, body: `${l.depTime ? 'Departs ' + l.depTime + (l.term ? ' from T' + l.term : '') + '. ' : ''}${l.bags ? 'Bags: ' + l.bags + '. ' : ''}${(l.files || []).length ? 'Tickets saved in TaskForce.' : 'Add your boarding pass in TaskForce.'}`, hash: '#/trip/' + ev.id, tag: 'flight-' + l.id });
    if (n) { flown[l.id] = now.date; upd.flightNotified = flown; tripSent++; }
  }
  // v1.25: balance due on a deposit (7 days before, the day before, and on the day)
  const bal = { ...(info.balNotified || {}) };
  for (const b of info.bookings || []) if (b.status === 'deposit' && b.balanceDue) {
    const n = Math.round((Date.parse(b.balanceDue) - Date.parse(now.date)) / 864e5);
    if ([7, 1, 0].includes(n) && bal[b.id] !== now.date) {
      const amt = b.balance != null ? (b.currency && b.currency !== 'AUD' ? `${b.currency} ${b.balance}` : `$${b.balance}`) : 'The balance';
      const got = await sendTo(keys, { title: `Balance due${n === 0 ? ' today' : n === 1 ? ' tomorrow' : ' in 7 days'}: ${b.name || 'booking'}`, body: `${amt} for ${ev.title}. Tap to mark it paid.`, hash: '#/trip/' + ev.id, tag: 'bal-' + b.id });
      if (got) { bal[b.id] = now.date; upd.balNotified = bal; tripSent++; }
    }
  }
  if (Object.keys(upd).length) await db.collection('tripinfo').doc(ev.id).set(upd, { merge: true });
}
// v1.27: Sunday night summary from 6pm (v1.30: or the first run after it) for each adult (switch off per person in Settings › Family).
let sumSent = 0;
if (weekday(now.date) === 0 && now.hour >= 18) {
  const KIDS = ['emma', 'alex', 'brooke'], end = addDays(now.date, 7), sumDone = { ...(appSet.summarySent || {}) };
  for (const k of everyone.filter(x => !KIDS.includes(x))) {
    if ((appSet.summary || {})[k] === false || sumDone[k] === now.date) continue;
    const mine = j => !j.completed && (!j.assignee || j.assignee === 'either' || j.assignee === k);
    const late = jobs.filter(j => mine(j) && j.nextDue && j.nextDue < now.date), week = jobs.filter(j => mine(j) && j.nextDue && j.nextDue >= now.date && j.nextDue <= end).sort((a, b) => a.nextDue.localeCompare(b.nextDue));
    const seen = ev => ev.visibility !== 'private' || ev.owner === k;
    const evs = events.filter(seen).flatMap(ev => eventOccurrences(ev, addDays(now.date, 1), end).map(o => ({ d: o.date < addDays(now.date, 1) ? addDays(now.date, 1) : o.date, t: ev.title, hol: ev.type === 'Holiday' }))).sort((a, b) => a.d.localeCompare(b.d));
    const trips = events.filter(ev => seen(ev) && ev.type === 'Holiday' && ev.date > end && daysBetween(now.date, ev.date) <= 30);
    const lines = [];
    if (week.length) lines.push(`✅ ${week.length} to-do${week.length === 1 ? '' : 's'} this week${late.length ? ` + ${late.length} overdue` : ''}: ${week.slice(0, 3).map(j => j.name).join(', ')}${week.length > 3 ? '…' : ''}`);
    else if (late.length) lines.push(`⚠️ ${late.length} overdue to-do${late.length === 1 ? '' : 's'}: ${late.slice(0, 3).map(j => j.name).join(', ')}`);
    if (evs.length) lines.push(`📅 ${evs.slice(0, 3).map(x => `${niceDate(x.d, now.date).split(' ').slice(0, 2).join(' ')} ${x.t}`).join(' · ')}${evs.length > 3 ? ` +${evs.length - 3}` : ''}`);
    for (const ev of trips) lines.push(`✈️ ${ev.title} in ${daysBetween(now.date, ev.date)} days`);
    const c = appSet.custody;
    if (c?.on && c.start) { const nx = nextChangeover(c, addDays(now.date, 1)), m = custodyMine(c, addDays(now.date, 1)), who = c.names || 'Emma & Alex';
      lines.push(`${m ? '🏠' : '🚗'} ${who} ${m ? 'with you' : 'at ' + (c.other || 'Heidi') + "'s"} this week${nx && nx.date <= end ? `, ${nx.toMine ? 'back to yours' : 'to ' + (c.other || 'Heidi') + "'s"} ${niceDate(nx.date, now.date).split(' ')[0]}` : ''}`); }
    if (!lines.length) lines.push('A clear week. Nothing due.');
    const n = await sendTo([k], { title: 'Your week ahead', body: lines.join('\n'), hash: '#/home', tag: 'summary-' + now.date });
    if (n) { sumDone[k] = now.date; sumSent++; }
  }
  await db.collection('settings').doc('app').set({ summarySent: sumDone }, { merge: true });
}
console.log(`${evSent} event reminder(s), ${prepSent} prep reminder(s), ${taskSent} task reminder(s), ${tripSent} trip reminder(s)`);
await db.collection('settings').doc('bot').set({ lastRun: new Date().toISOString(), lastSent: due.length + evSent + prepSent + taskSent + tripSent + sumSent }, { merge: true });
console.log('Done.');
