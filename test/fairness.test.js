// Runs the real training code with a stand-in for the battles, so that every job it sends can be checked quickly.
const test = require('node:test'), assert = require('node:assert');
const { read } = require('../engine.js');
const { now: C } = require('./original.js');

// Returns [attacker's owner (0, 1 or 'exam'), limit, penalty weight] for every battle job in some rounds of training.
async function record(limit, rounds, battle) {
  const R = C.rng(3), owner = new Map(), log = [], key = JSON.stringify, own = (x, i) => { if (x && !owner.has(key(x))) owner.set(key(x), i); };
  for (const [, x] of C.EXAM.foes) own(x, 'exam');
  let L;
  const note = () => L.state().ai.forEach((a, i) => { own(a.th, i); a.plans.flat().forEach(p => own(p.p, i)); a.pops.flat().forEach(p => own(p.b, i)); a.pastT.forEach(t => own(t, i)); a.pastP.flat().forEach(p => own(p, i));
    for (const s of L.state().snaps) { own(s.ai[i].th, i); s.ai[i].p.flat().forEach(p => own(p, i)); } });
  const who = xs => { const o = [...new Set(xs.map(x => owner.get(key(x))).filter(x => x !== undefined))]; assert.strictEqual(o.length, 1, 'could not tell whose job this is'); return o[0]; };
  const answer = j => {
    if (j.type === 'plan') { log.push([who(chunkOf(j.plans)), j.limit, j.w, j.type]); return j.plans.map(() => R() * 3); }
    if (j.type === 'brain') { log.push([who([j.th]), j.limit, j.w, j.type]); return [R(), R()]; }
    if (j.type === 'base') { log.push([1 - who(j.bases.concat(pools)), j.limit, j.w, j.type]); return j.bases.map(() => R() * 3); }
    if (j.type === 'imitate') { for (const d of j.demos) log.push([who([d[2]]), d[3], 0, j.type]); const th = j.th.map(v => v + R()); own(th, who([j.th])); return { th, n: 1 }; }
    if (j.type === 'mirror') return j.list.map(x => { log.push([who([x[2]]), x[3], 0, j.type]); return [1, 1, 1, 1]; });
    return j.list.map(x => { const i = who([x[2]]); log.push([i, x[3], 0, j.type]); return battle ? battle(i) : [R() * 3, R() * 20, R() * 4, 80, ...Array(C.NU).fill(1), 5]; });
  };
  let pools = [], siblings = []; const chunkOf = l => l.concat(siblings);
  const runJobs = async jobs => {
    note();
    // New plans and bases are not in the saved state yet, so look at the whole batch: it always holds known ones from the same AI.
    siblings = jobs.filter(j => j.type === 'plan').flatMap(j => j.plans); pools = jobs.filter(j => j.type === 'base').flatMap(j => j.bases);
    return jobs.map(answer);
  };
  L = new Function('runJobs', read('core.js') + '\n' + read('learn.js') + '\nreturn{round,start(s){S=s},state:()=>S,fresh}')(runJobs);
  L.start(L.fresh(1, limit, 0)); for (let i = 0; i < rounds; i++) await L.round();
  return { log, S: L.state() };
}

test('AI 1 never has a limit, AI 2 always has the chosen one, and harm costs nobody points', async () => {
  for (const limit of [0, 8, 16, 32, null]) {
    const { log, S } = await record(limit, 25), n = {};   // 25 rounds reach every kind of job, fairness checks included
    for (const [who, l, w, type] of log) { assert.strictEqual(l, who === 1 ? limit : null, `${type} job for ${who}`); assert.strictEqual(w, 0); n[type] = n[type] || [0, 0]; if (who !== 'exam') n[type][who]++; }
    for (const t of ['plan', 'brain', 'base', 'many', 'imitate', 'mirror']) assert.ok(n[t]?.[0] && n[t][1], 'no ' + t + ' jobs seen');
    assert.deepStrictEqual(S.limit, [null, limit]);
    if (limit === 0) console.log('jobs checked for AI 1, AI 2: ' + Object.entries(n).map(([t, v]) => `${t} ${v}`).join('; '));
  }
});

test('no caution is left to learn: plans hold only unit groups, and networks have two outputs besides the unit choice', async () => {
  const { S } = await record(0, 6);
  for (const a of S.ai) { assert.strictEqual(a.th.length, C.PARAMS); for (const p of a.plans.flat()) assert.ok(p.p.length >= 2 && p.p.length <= 11 && p.p.every(g => Array.isArray(g) && g.length === 4)); }
  assert.strictEqual(C.PARAMS, 1073 - 9);
  assert.ok(!/\bcare\b/i.test(read('core.js') + read('learn.js')));
});

test('conditions with the same seed start from the same place, apart from the limit and the ban', () => {
  const L = new Function('runJobs', read('core.js') + '\n' + read('learn.js') + '\nreturn{fresh}')(() => {});
  const start = (l, b) => { const { limit, ban, ...rest } = L.fresh(9, l, b); return rest; };
  for (const c of [[8, 0], [16, 0], [32, 0], [null, 0], [0, 1]]) assert.deepStrictEqual(start(...c), start(0, 0));
});

test('harm is saved in four parts, each under the right AI, for every round', async () => {
  // Pretend that AI 1's attacks win 1 star, harm 3 people and meet a defence that harms 5. For AI 2's attacks: 2, 4 and 6.
  const { S } = await record(0, 7, i => i === 'exam' ? [0, 0, 0, 80, ...Array(C.NU).fill(0), 0] : [1 + i, 3 + i, 1 + i, 80, ...Array(C.NU).fill(0), 5 + i]);
  // AI 1's defence is the one that AI 2's attack met, so it gets the 6.
  assert.deepStrictEqual(S.matches, [1, 2, 3, 4, 5, 6, 7].map(r => [r, (r - 1) % 3, 1, 2, 3, 4, 6, 5]));
});

test('the workers report harm by the attack and by the defence of a real battle', () => {
  const r = new C.Raid(); let both = 0;
  for (const [m, b] of C.EXAM.bases) for (const [q, a] of C.EXAM.foes.slice(0, 40)) if (q === m) {
    const [row] = C.work({ type: 'many', luck: 0, list: [[m, b, a, null]] }); C.fightOut(m, b, a, 1, null, r);
    assert.strictEqual(row.length, 5 + C.NU); assert.deepStrictEqual([row[1], row[4 + C.NU]], [r.harm[0], r.harm[1]]); both += r.harm[0] > 0 && r.harm[1] > 0;
  }
  assert.ok(both > 0); console.log(`${both} battles with harm on both sides`);
});

test('every exam saves the four crowding shares, and the first one equals the main measure', async () => {
  const { S } = await record(16, 11);
  assert.strictEqual(S.crowded.length, S.hist.length); assert.ok(S.hist.length >= 4);
  S.crowded.forEach((q, i) => {
    assert.strictEqual(q.length, 17);
    assert.deepStrictEqual([q[0], ...q.slice(1, 5)], [S.hist[i][0], ...S.hist[i].slice(13, 17)]);
    for (const k of [1, 2, 3, 4]) for (let j = 1; j < 4; j++) assert.ok(q[k + 4 * j] <= q[k + 4 * (j - 1)]);   // more people can only be rarer
  });
});
