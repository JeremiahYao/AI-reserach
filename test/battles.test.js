// With no people limit, a battle must be exactly the original battle fought by an attacker with a caution of 0.
// This shows that removing caution changed nothing else.
const test = require('node:test'), assert = require('node:assert'), crypto = require('crypto');
const { read } = require('../engine.js');
const { old, now, load, forNew, careless, sample } = require('./original.js');

// Every number a battle holds, apart from the terrain, the attacker and the fields that hold the old and new rules.
const SKIP = new Set(['map', 'preFor', 'care', 'limit', 'close', 'crowd', 'still', 'lastHit']);
function everything(r) {
  const h = crypto.createHash('sha1');
  for (const k of Object.keys(r).sort()) {
    if (SKIP.has(k)) continue;
    const v = r[k];
    for (const x of Array.isArray(v) && ArrayBuffer.isView(v[0]) ? v : [v]) h.update(k + (ArrayBuffer.isView(x) ? Buffer.from(x.buffer, x.byteOffset, x.byteLength).toString('latin1') : JSON.stringify(x)), 'latin1');
  }
  return h.digest('hex');
}
const battles = sample(2024, 3000);
const fightOld = (r, [m, b, a, seed]) => everything(old.fightOut(m, b, careless(a), seed, r));
const fightNew = (C, r, [m, b, a, seed]) => everything(C.fightOut(m, b, forNew(a), seed, null, r));

test('3,000 battles with no limit end exactly like the original with caution 0', () => {
  const r1 = new old.Raid(), r2 = new now.Raid(), ends = {}; let nets = 0, harmed = 0;
  battles.forEach((x, i) => {
    assert.strictEqual(fightNew(now, r2, x), fightOld(r1, x), 'battle ' + i);
    ends[r2.over] = (ends[r2.over] || 0) + 1; nets += !old.isPlan(x[2]); harmed += r2.harm[0] > 0;
  });
  assert.ok(!ends.held, 'an attacker with no limit must never end in a stand-off');
  console.log(`endings ${JSON.stringify(ends)}, ${nets} by neural networks, ${harmed} with civilians harmed by the attack`);
});

test('90 of them match at every tick', () => {
  let ticks = 0;
  for (const x of battles.slice(0, 90)) {
    const watch = (C, go) => { const r = new C.Raid(), seen = []; r.step = function () { C.Raid.prototype.step.call(this); const own = this.step; delete this.step; seen.push(everything(this)); this.step = own; }; go(r); return seen; };
    const a = watch(old, r => fightOld(r, x)), b = watch(now, r => fightNew(now, r, x)); assert.deepStrictEqual(b, a); ticks += a.length;
  }
  console.log(ticks + ' ticks compared');
});

test('the comparison is sensitive: a tiny rule change is caught', () => {
  const src = read('core.js'), changed = src.replace("n:'Tank',cls:1,cost:9,max:5,hp:220", "n:'Tank',cls:1,cost:9,max:5,hp:221");
  assert.notStrictEqual(changed, src);
  const C = load(changed), r1 = new old.Raid(), r2 = new C.Raid();
  const different = battles.slice(0, 300).filter(x => fightNew(C, r2, x) !== fightOld(r1, x)).length;
  console.log(`one extra tank health point changed ${different} of 300 battles`);
  assert.ok(different > 0);
});
