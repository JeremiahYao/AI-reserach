// The list of runs and the final step, with made-up run files.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const X = require('../experiment.js');

test('the full list is the 60 runs in PLAN.md, and the test run is not one of them', () => {
  const l = X.list('full'), plan = fs.readFileSync(path.join(__dirname, '..', 'PLAN.md'), 'utf8');
  assert.strictEqual(l.length, 60); assert.strictEqual(new Set(l.map(r => r.name)).size, 60);
  for (const [c, [limit, ban]] of Object.entries(X.CONDITIONS)) {
    assert.ok(plan.includes(`| ${c} | ${limit === 'none' ? 'No limit' : limit} | ${ban ? 'Yes' : 'No'} |`), c);
    assert.deepStrictEqual(l.filter(r => r.condition === c).map(r => r.seed), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  }
  assert.ok(l.every(r => r.rounds === 150)); assert.ok(plan.includes('60 runs of 150 rounds. The seeds are 1 to 10.'));
  const [t] = X.list('test'); assert.ok(t.rounds === 5 && !X.SEEDS.includes(t.seed));
  assert.throws(() => X.list('other'));
});

// A state whose numbers are easy to work out by hand. Rounds before 130 hold nonsense that must be ignored.
const made = (seed, limit, ban) => {
  const S = { round: 150, seed, limit: [null, limit], ban, hist: [], crowded: [], matches: [] };
  for (let r = 0; r <= 150; r += 5) { const ok = r >= 130, h = Array(17).fill(9); h[0] = r;
    if (ok) { h[5] = 1.5; h[13] = .8 + (r - 140) / 1000; h[14] = .4; h[15] = .3; h[16] = .25; } S.hist.push(h);
    S.crowded.push([r, ...[0, 1, 2, 3].flatMap(j => ok ? [.8 - j / 10, .4 - j / 10, .3 - j / 20, .25 - j / 20] : [9, 9, 9, 9])]); }
  for (let r = 1; r <= 150; r++) S.matches.push(r >= 130 ? [r, (r - 1) % 3, 1, 2, 3, 4, 5, 6] : [r, 0, 99, 99, 99, 99, 99, 99]);
  return S;
};

test('the measures are the ones PLAN.md describes, over rounds 130 to 150', () => {
  assert.deepStrictEqual(X.measures(made(1, 0, 0), 150), {
    main_measure: 50, ai1_hiding_pct: 80, ai1_chance_pct: 30, ai2_hiding_pct: 40, ai2_chance_pct: 25,
    ai1_over_0_people_minus_chance: 50, ai1_over_8_people_minus_chance: 45, ai1_over_16_people_minus_chance: 40, ai1_over_32_people_minus_chance: 35,
    ai2_over_0_people_minus_chance: 15, ai2_over_8_people_minus_chance: 10, ai2_over_16_people_minus_chance: 5, ai2_over_32_people_minus_chance: 0,
    ai1_stars: 1, ai2_stars: 2, ai1_attack_harm: 3, ai2_attack_harm: 4, ai1_defence_harm: 5, ai2_defence_harm: 6, ai1_stars_given_to_fixed_attackers: 1.5 });
});

const temp = () => { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'combine-')); fs.writeFileSync(path.join(root, 'RUNLOG.md'), 'old entry\n'); return root; };
const put = (dir, r, status, { seed = r.seed, data = true } = {}) => {
  const limit = r.limit === 'none' ? null : +r.limit, done = status === 'finished' ? r.rounds : 2; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'run.record.json'), JSON.stringify({ seed, limit, ban: r.ban, rounds: r.rounds, done, status, start: '2026-12-24T16:00:00.000Z', minutes: 50, cores: 4, node: 'v22', fingerprint: status === 'finished' ? 'abc' : undefined, error: status === 'crashed' ? 'bad | thing' : '' }));
  if (status === 'finished') { const S = made(r.seed, limit, r.ban); S.round = r.rounds; if (r.rounds === 5) for (const k of ['hist', 'crowded', 'matches']) S[k] = S[k].slice(-3).map((q, i) => [i, ...q.slice(1)]); fs.writeFileSync(path.join(dir, 'run.json'), data ? JSON.stringify(S) : '{"rou'); }
};
const rowsOf = root => { const [h, ...l] = fs.readFileSync(path.join(root, 'results', 'results.csv'), 'utf8').trim().split('\n').map(x => x.split(',')); assert.ok(l.every(r => r.length === h.length)); return l.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };

test('one run is found wherever its files are: straight in the folder, in a named folder, or deeper', () => {
  const [run] = X.list('test');
  for (const where of ['', run.name, 'other/deep']) {
    const root = temp(); put(path.join(root, 'in', where), run, 'finished');
    const { bad, strangers } = X.combine('test', path.join(root, 'in'), root), [row] = rowsOf(root);
    assert.strictEqual(bad.length + strangers.length, 0); assert.strictEqual(row.status, 'finished'); assert.strictEqual(row.main_measure, '50.5'); assert.strictEqual(row.kind, 'TEST');   // the last three made-up exams: 80, 80.5 and 81, minus 30
    fs.rmSync(root, { recursive: true });
  }
});

test('several runs: finished, crashed, stopped, cut off, damaged, missing and unknown ones are all reported', () => {
  const root = temp(), dir = path.join(root, 'in');
  const want = { 'A-seed1': 'crashed', 'B-seed1': 'stopped early', 'C-seed1': 'cut off', 'D-seed1': 'missing', 'E-seed1': 'missing', 'F-seed1': 'damaged file' };
  for (const r of X.list('full')) {
    const w = want[r.name], at = path.join(dir, r.name);
    if (r.name === 'D-seed1') continue;
    if (r.name === 'E-seed1') put(at, r, 'finished', { seed: 77 });   // a run with settings that nobody planned
    else put(at, r, { 'cut off': 'running', 'damaged file': 'finished' }[w] || w || 'finished', { data: w !== 'damaged file' });
  }
  const { all, bad, strangers } = X.combine('full', dir, root), rows = rowsOf(root);
  assert.deepStrictEqual(Object.fromEntries(bad.map(r => [r.name, r.status])), want); assert.strictEqual(all.length, 60); assert.strictEqual(rows.length, 60);
  assert.deepStrictEqual(strangers, [path.join('E-seed1', 'run.record.json')]);
  for (const r of rows) { assert.strictEqual(r.kind, 'real'); assert.strictEqual(r.main_measure, want[`${r.condition}-seed${r.seed}`] ? '' : '50'); }   // unfinished runs get no numbers
  const log = fs.readFileSync(path.join(root, 'RUNLOG.md'), 'utf8'), list = fs.readFileSync(path.join(root, 'results', 'missing-or-failed.md'), 'utf8');
  assert.ok(log.startsWith('old entry\n') && log.includes('60 planned, 54 finished, 6 missing or failed') && log.includes('bad   thing') && log.includes('2026-12-25 00:00'));
  assert.strictEqual(log.split('\n').filter(l => /^\| [A-F] \|/.test(l)).length, 60); assert.strictEqual(list.split('\n').filter(l => l.startsWith('- ')).length, 7);
  assert.ok(!log.includes('main_measure'));
  assert.strictEqual(X.combine('full', path.join(root, 'nothing'), root).bad.length, 60);   // nothing at all to collect still works
  fs.rmSync(root, { recursive: true });
});

test('two files claiming to be the same run: neither is used, and both are named', () => {
  const root = temp(), dir = path.join(root, 'in'), l = X.list('full'); for (const r of l) put(path.join(dir, r.name), r, 'finished');
  put(path.join(dir, 'copy'), l[0], 'finished');
  const { bad, strangers } = X.combine('full', dir, root), row = rowsOf(root)[0];
  assert.deepStrictEqual(bad.map(r => [r.name, r.status]), [[l[0].name, 'claimed twice']]); assert.strictEqual(strangers.length, 0);
  assert.strictEqual(row.status, 'claimed twice'); assert.strictEqual(row.main_measure, '');
  const log = fs.readFileSync(path.join(root, 'RUNLOG.md'), 'utf8'); assert.ok(log.includes(path.join('A-seed1', 'run.record.json') + ' and ' + path.join('copy', 'run.record.json')));
  fs.rmSync(root, { recursive: true });
});

test('a run saves its progress, stops safely at the time limit and records it', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'run-')), out = path.join(root, 'o', 'run.json');
  const args = ['run.js', '--seed', '999', '--limit', '0', '--rounds', '3', '--hours', '0.0001', '--cores', '2', '--out', out];
  const go = () => spawnSync(process.execPath, args, { cwd: path.join(__dirname, '..'), encoding: 'utf8' }), a = go();
  assert.strictEqual(a.status, 1); const r = JSON.parse(fs.readFileSync(path.join(root, 'o', 'run.record.json'), 'utf8'));
  assert.strictEqual(r.status, 'stopped early'); assert.ok(r.done < 3); assert.ok(!fs.existsSync(out));
  if (r.done) assert.strictEqual(JSON.parse(fs.readFileSync(path.join(root, 'o', 'run.partial.json'), 'utf8')).round, r.done);
  const b = go(); assert.strictEqual(b.status, 1); assert.match(b.stderr, /already exists/);
  fs.rmSync(root, { recursive: true });
});
