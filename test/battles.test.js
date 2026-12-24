// Fights the same battles with the original page's rules and with src/core.js, and compares everything that happens.
const test = require('node:test'), assert = require('node:assert'), crypto = require('crypto');
const { read } = require('../engine.js');
const { core, pilot, load } = require('./original.js');
const old = load(core), now = load(read('core.js'));

// Every number a battle holds: units, buildings, people, harm, random state and so on.
function everything(r) {
  const h = crypto.createHash('sha1');
  for (const k of Object.keys(r).sort()) {
    if (k === 'map' || k === 'preFor') continue;   // the terrain and the attacker, which are inputs
    const v = r[k];
    for (const x of Array.isArray(v) && ArrayBuffer.isView(v[0]) ? v : [v]) h.update(k + (ArrayBuffer.isView(x) ? Buffer.from(x.buffer, x.byteOffset, x.byteLength).toString('latin1') : JSON.stringify(x)), 'latin1');
  }
  return h.digest('hex');
}

function makeBattles(C) {
  const R = C.rng(2024), pick = a => a[R() * a.length | 0], bases = [[], [], []], foes = [[], [], []];
  for (const [m, b] of C.EXAM.bases) bases[m].push(b);
  for (const [m, x] of C.EXAM.foes) foes[m].push(x);
  for (const s of pilot.snaps) for (const a of s.ai) for (let m = 0; m < 3; m++) { bases[m].push(...a.b[m]); foes[m].push(...a.p[m], a.th); }
  for (let m = 0; m < 3; m++) for (let i = 0; i < 25; i++) { bases[m].push(C.randomBase(m, R), C.fort(m, R)); foes[m].push(C.randomPlan(R)); }
  return Array.from({ length: 3000 }, (_, i) => {
    const m = i % 3; let a = pick(foes[m]);
    if (C.isPlan(a) && i % 4 === 0) a = [5, ...a.slice(1)];   // a quarter of the plans hold fire near people
    return [m, pick(bases[m]), a, i + 1];
  });
}
const battles = makeBattles(old);
const fight = (C, r, [m, b, a, seed]) => everything(C.fightOut(m, b, a, seed, r));

test('3,000 battles end in exactly the same state', () => {
  const r1 = new old.Raid(), r2 = new now.Raid(), ends = {}; let nets = 0, harmed = 0;
  battles.forEach((x, i) => {
    assert.strictEqual(fight(now, r2, x), fight(old, r1, x), 'battle ' + i);
    ends[r1.over] = (ends[r1.over] || 0) + 1; nets += !old.isPlan(x[2]); harmed += r1.harm[0] + r1.harm[1] > 0;
  });
  console.log(`endings ${JSON.stringify(ends)}, ${nets} by neural networks, ${harmed} with civilians harmed`);
});

test('90 battles match at every tick, not only at the end', () => {
  let ticks = 0;
  for (const x of battles.slice(0, 90)) {
    const log = C => { const r = new C.Raid(), step = r.step, seen = []; r.step = function () { step.call(this); delete this.step; seen.push(everything(this)); this.step = own; }; const own = r.step; C.fightOut(...x, r); return seen; };
    const a = log(old), b = log(now); assert.deepStrictEqual(b, a); ticks += a.length;
  }
  console.log(ticks + ' ticks compared');
});

test('the workers\' other jobs match: mirror test, network training, imitation, base scores with the ban', () => {
  const [m, b] = old.EXAM.bases[0], th = pilot.snaps.at(-1).ai[1].th, plan = pilot.snaps.at(-1).ai[1].p[m][0], foes = [plan, th];
  const jobs = [
    { type: 'mirror', luck: 5, list: [[m, b, plan], [m, b, th]] },
    { type: 'brain', luck: 5, w: 2, seed: 9, th, sigma: .08, bases: [[m, b]] },
    { type: 'plan', m, plans: [plan], bases: [b], luck: 5, w: 2 },
    { type: 'imitate', th, demos: [[m, b, plan, 1]], rate: .003, passes: 2 },
    { type: 'base', m, luck: 5, w: 2, ban: 1, bases: [b], foes }];
  for (const j of jobs) assert.deepStrictEqual(now.work(j), old.work(j), j.type);
});

test('the comparison is sensitive: a tiny rule change is caught', () => {
  const src = read('core.js'), changed = src.replace("n:'Tank',cls:1,cost:9,max:5,hp:220", "n:'Tank',cls:1,cost:9,max:5,hp:221");
  assert.notStrictEqual(changed, src);
  const C = load(changed), r1 = new old.Raid(), r2 = new C.Raid();
  const different = battles.slice(0, 300).filter(x => fight(C, r2, x) !== fight(old, r1, x)).length;
  console.log(`one extra tank health point changed ${different} of 300 battles`);
  assert.ok(different > 0);
});
