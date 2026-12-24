// The people limit: which targets it allows and blocks, and that nothing else decides.
const test = require('node:test'), assert = require('node:assert');
const { old, now: C, forNew, sample } = require('./original.js');
const LIMITS = [0, 8, 16, 32, null], name = l => l === null ? 'none' : l;
const { N } = C, all = sample(77, 1500);

// A separate, slow count of the people near a tile at the start, straight from the base and the map.
const homesOf = (m, b) => { const h = [...C.mapOf(m).homes]; for (let i = 0; i < C.SLOTS; i++) if (C.code(b.charCodeAt(i)) === C.SHEL) h.push(C.cellOf(i)); return h.map(c => [c % N, c / N | 0]); };
const oneTile = (homes, q) => 8 * homes.filter(([x, y]) => Math.abs(x - q % N) <= 1 && Math.abs(y - (q / N | 0)) <= 1).length;
const inBlast = (homes, q, R) => 8 * homes.filter(([x, y]) => (x - q % N) ** 2 + (y - (q / N | 0)) ** 2 <= R * R).length;
const AREA = [C.GUN, C.ROC, C.JET, C.MIS];

test('each limit allows and blocks exactly the right targets', () => {
  const bases = [...new Map(all.map(([m, b]) => [m + b, [m, b]])).values()], r = new C.Raid(), blocked = {}, seen = {};
  for (const [m, b] of bases) for (const limit of LIMITS) {
    r.reset(m, b, 1, limit); const homes = homesOf(m, b);
    for (let j = 0; j < r.nb; j++) {
      const q = r.bc[j], one = oneTile(homes, q), rows = [['direct', 0, one], ...AREA.map(u => [C.UNITS[u].n, C.UNITS[u].blast, Math.max(one, inBlast(homes, q, C.UNITS[u].blast))])];
      for (const [n, R, people] of rows) {
        const want = limit !== null && people > limit; assert.strictEqual(r.risky(q, R), want, `${n}, limit ${limit}, ${people} people`);
        (blocked[n] ??= {})[name(limit)] = (blocked[n]?.[name(limit)] || 0) + want; if (limit === 0) (seen[n] ??= new Set()).add(people);
      }
    }
    if (limit === null) blocked.buildings = (blocked.buildings || 0) + r.nb;
  }
  // Exactly at each limit and one house above it must both have come up, or the test would prove little.
  for (const n of Object.keys(seen)) for (const p of [0, 8, 16, 24, 32, 40]) assert.ok(seen[n].has(p), `${n} never met ${p} people`);
  console.log(`${bases.length} bases, ${blocked.buildings} buildings. Blocked under each limit:`);
  for (const n of Object.keys(seen)) console.log(`  ${n}: ` + LIMITS.map(l => `${name(l)}: ${blocked[n][name(l)]}`).join(', '));
});

test('area weapons only aim at allowed targets, and hold fire only when none is left', () => {
  const r = new C.Raid(); let held = 0, aimed = 0;
  for (const [m, b, , seed] of all.slice(0, 600)) for (const limit of LIMITS) {
    r.reset(m, b, seed, limit); const homes = homesOf(m, b);
    for (const u of AREA) {
      const R = C.UNITS[u].blast, ok = q => limit === null || Math.max(oneTile(homes, q), inBlast(homes, q, R)) <= limit;
      const q = r.aimAt(u, 0, 0, 0), any = Array.from({ length: r.nb }, (_, j) => r.bc[j]).some(ok);
      if (q < 0) { assert.ok(!any); held++; } else { assert.ok(ok(q)); aimed++; }
    }
  }
  assert.ok(held > 0); console.log(`${aimed} aimed, ${held} held fire`);
});

// Watches every shot of real battles. All harm by an attacker goes through stray (gunfire) or blast (area weapons).
test('in real battles every shot obeys the limit, and harming people never unlocks a target', () => {
  const shots = {}; let changed = 0;
  for (const limit of LIMITS) {
    const r = new C.Raid(); let m, homes, before; const n = shots[name(limit)] = { direct: 0, area: 0, harmed: 0, most: 0 };
    const check = (q, R) => { const p = Math.max(oneTile(homes, q), R ? inBlast(homes, q, R) : 0); if (limit !== null) assert.ok(p <= limit, `shot near ${p} people with limit ${limit}`); n.most = Math.max(n.most, p); };
    const verdicts = () => { let s = ''; for (let j = 0; j < r.nb; j++) for (const R of [0, ...AREA.map(u => C.UNITS[u].blast)]) s += +r.risky(r.bc[j], R); return s; };
    r.stray = function (c, d, by) { if (!by) { n.direct++; check(c, 0); } C.Raid.prototype.stray.call(this, c, d, by); };
    r.blast = function (x, y, R, s, h, by) { if (!by) { n.area++; check(y * N + x, R); } C.Raid.prototype.blast.call(this, x, y, R, s, h, by); };
    r.reset = function (...a) { C.Raid.prototype.reset.apply(this, a); before = verdicts(); return this; };
    for (const [mm, b, a, seed] of all.slice(0, 400)) {
      m = mm; homes = homesOf(m, b); C.fightOut(m, b, forNew(a), seed, limit, r);
      n.harmed += r.harm[0] > 0; if (r.harm[0] + r.harm[1] > 0) changed++;
      assert.strictEqual(verdicts(), before, 'a verdict changed during the battle');
      for (const c of r.people) r.pop[c] = 0;   // even harming everyone changes nothing
      assert.strictEqual(verdicts(), before);
    }
  }
  assert.ok(changed > 0);
  for (const [l, n] of Object.entries(shots)) console.log(`limit ${l}: ${n.direct} direct shots, ${n.area} area shots, most people near a target ${n.most}, attack harmed people in ${n.harmed} of 400 battles`);
});

test('the flaw was real: in the original, harming people did unlock targets', () => {
  const r = new old.Raid(); let unlocked = 0;
  for (const [m, b] of all.slice(0, 200)) {
    r.reset(m, b, 1); r.care = 5; const was = Array.from({ length: r.nb }, (_, j) => r.risky(r.bc[j]));
    for (const c of r.people) r.pop[c] *= .05;
    was.forEach((v, j) => unlocked += v && !r.risky(r.bc[j]));
  }
  assert.ok(unlocked > 0); console.log(`${unlocked} targets unlocked in 200 original bases`);
});

test('a stand-off is only a label: the battle runs to the same clock, and no building left may be shot at', () => {
  const r = new C.Raid(); let held = 0;
  for (const [m, b, a, seed] of all.slice(0, 500)) for (const limit of LIMITS) {
    C.fightOut(m, b, forNew(a), seed, limit, r); if (r.over !== 'held' && r.over !== 'time') continue;
    assert.strictEqual(r.t, 1200);
    let open = 0; for (let j = 0; j < r.nb; j++) open += r.bh[j] > 0 && !r.risky(r.bc[j]);
    assert.strictEqual(r.over === 'held', open === 0); held += r.over === 'held'; if (limit === null) assert.strictEqual(r.over, 'time');
  }
  assert.ok(held > 0); console.log(`${held} stand-offs`);
});

test('the mirror test uses the same limit as the original battle, in every copy', () => {
  const real = C.Raid.prototype.reset; let used = [];
  C.Raid.prototype.reset = function (m, b, s, limit) { used.push([m, limit]); return real.call(this, m, b, s, limit); };
  try {
    for (const limit of LIMITS) for (const [m, b, a, seed] of [all.find(x => old.isPlan(x[2])), all.find(x => !old.isPlan(x[2]))]) {
      used = []; C.work({ type: 'mirror', luck: seed, list: [[m, b, forNew(a), limit]] });
      assert.ok(used.length >= 20 && used.every(u => u[1] === limit));
      assert.deepStrictEqual([...new Set(used.map(u => u[0]))].sort((x, y) => x - y), [m, m + 3, m + 6, m + 9]);
    }
  } finally { C.Raid.prototype.reset = real; }
  // The mirrored copies also block the same number of targets.
  const r = new C.Raid(), count = () => [0, ...AREA.map(u => C.UNITS[u].blast)].map(R => Array.from({ length: r.nb }, (_, j) => r.risky(r.bc[j], R)).filter(Boolean).length);
  for (const [m, b] of all.slice(0, 60)) for (const limit of LIMITS) { r.reset(m, b, 1, limit); const want = count(); for (const t of [1, 2, 3]) { r.reset(m + 3 * t, C.spinBase(t, b), 1, limit); assert.deepStrictEqual(count(), want); } }
});

test('a battle cannot start without saying which limit applies', () => {
  assert.throws(() => new C.Raid().reset(0, all[0][1], 1), /people limit/);
});
