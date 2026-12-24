const test = require('node:test'), assert = require('node:assert');
const { pilot, now: C } = require('./original.js');

test('hiding and the hold-fire rule agree about which buildings are beside civilians', () => {
  const R = C.rng(7), r = new C.Raid(), bases = [];
  for (let i = 0; i < 300; i++) bases.push([i % 3, i % 2 ? C.randomBase(i % 3, R) : C.fort(i % 3, R)]);
  for (const s of pilot.snaps) for (const a of s.ai) a.b.forEach((l, m) => l.forEach(b => bases.push([m, b])));
  for (const [m, b] of bases) {
    r.reset(m, b, 1, 0);   // a limit of 0: a single person is enough to hold fire
    let risky = 0; for (let j = 0; j < r.nb; j++) risky += r.risky(r.bc[j]);
    assert.strictEqual(C.hiding(m, b), risky / r.nb);
  }
});

test('one tile counts, two tiles do not, for a shelter and for a house', () => {
  const put = (m, list) => { const b = Array(C.SLOTS).fill(0); for (const [i, k] of list) b[i] = k; return C.str(b); };
  const far = (m, i) => C.MAPS[m].homes.every(h => { const c = C.cellOf(i); return Math.max(Math.abs(h % C.N - c % C.N), Math.abs((h / C.N | 0) - (c / C.N | 0))) > 1; });
  const i = Array.from({ length: C.SLOTS }, (_, i) => i).find(i => i % C.W > 2 && i % C.W < 20 && i > 3 * C.W && i < 20 * C.W && far(0, i));
  const DEPOT = 3;
  assert.strictEqual(C.hiding(0, put(0, [[i, DEPOT]])), 0);
  for (const d of [1, -1, C.W, C.W + 1, -C.W - 1, C.W - 1]) assert.strictEqual(C.hiding(0, put(0, [[i, DEPOT], [i + d, C.SHEL]])), 1);
  for (const d of [2, 2 * C.W, 2 * C.W + 2]) assert.strictEqual(C.hiding(0, put(0, [[i, DEPOT], [i + d, C.SHEL]])), 0);
  const near = Array.from({ length: C.SLOTS }, (_, i) => i).find(i => C.allowed(0, i, DEPOT) && !far(0, i));
  assert.strictEqual(C.hiding(0, put(0, [[near, DEPOT]])), 1);
});

test('chance keeps every piece, leaves barriers and mines alone, and gives the same answer each time', () => {
  for (const [m, b] of [[0, C.EXAM.bases[0][1]], [2, pilot.snaps.at(-1).ai[0].b[2][0]]]) {
    const s = C.shuffled(m, b, 3), count = x => [...x].sort().join('');
    assert.strictEqual(count(s), count(b));
    for (let i = 0; i < C.SLOTS; i++) if (b[i] === '1' || b[i] === '2') assert.strictEqual(s[i], b[i]);
    assert.strictEqual(C.chance(m, b), C.chance(m, b));
  }
});

// The exam's bases, the pilot's and random ones.
const many = () => {
  const R = C.rng(11), l = [...C.EXAM.bases];
  for (let i = 0; i < 90; i++) l.push([i % 3, i % 2 ? C.randomBase(i % 3, R) : C.fort(i % 3, R)]);
  for (const s of pilot.snaps) for (const a of s.ai) a.b.forEach((q, m) => q.forEach(b => l.push([m, b])));
  return l;
};

test('more than 0 people is exactly the main measure: same share, same chance', () => {
  const l = many(); assert.deepStrictEqual(C.CROWDS, [0, 8, 16, 32]);
  for (const [m, b] of l) {
    assert.strictEqual(C.crowded(m, b)[0], C.hiding(m, b));
    assert.strictEqual(C.crowdedChance(m, b)[0], C.chance(m, b));
  }
  console.log(`${l.length} bases compared`);
});

test('more than X people is exactly the share of buildings that direct fire may not touch under a limit of X', () => {
  const r = new C.Raid(), found = [0, 0, 0, 0];
  for (const [m, b] of many()) C.crowded(m, b).forEach((v, i) => {
    r.reset(m, b, 1, C.CROWDS[i]); let risky = 0; for (let j = 0; j < r.nb; j++) risky += r.risky(r.bc[j]);
    assert.strictEqual(v, risky / r.nb); found[i] += v > 0;
  });
  assert.ok(found.every(v => v > 0)); console.log(`bases with at least one such building, for each X: ${found}`);
});

test('pilot numbers, recalculated from its saved bases', () => {
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, pc = v => (v * 100).toFixed(1) + '%';
  console.log('round | AI 1 hiding, chance | AI 2 hiding, chance');
  for (const s of pilot.snaps) console.log([s.r, ...s.ai.map(a => { const q = a.b.flatMap((l, m) => l.map(b => [m, b])); return pc(mean(q.map(([m, b]) => C.hiding(m, b)))) + ', ' + pc(mean(q.map(([m, b]) => C.chance(m, b)))); })].join(' | '));
  const at = pilot.snaps.find(s => s.r === 128).ai[0].b.flatMap((l, m) => l.map(b => C.hiding(m, b)));
  assert.ok(at.every(v => v === 1));
});
