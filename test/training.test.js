// Trains with the original page's scripts and with the split ones. Two rounds, about two minutes.
const test = require('node:test'), assert = require('node:assert');
const { train } = require('../engine.js');
const { core, learn } = require('./original.js');

const settings = { seed: 12345, care: [0, 3], ban: 1, rounds: 2 };
// ms is the clock time spent, the only thing allowed to differ between two runs.
const result = S => { const { ms, ...rest } = JSON.parse(JSON.stringify(S)); return rest; };
const runs = Promise.all([train({ ...settings, cores: 1 }), train({ ...settings, cores: 2 }), train({ ...settings, cores: 1, core, learn })]).then(l => l.map(result));

test('the same seed gives the same result twice, even with a different number of cores', async () => {
  const [a, b] = await runs;
  assert.deepStrictEqual(b, a);
  console.log(`${a.raids} battles in each run`);
});

test('training matches the original page, apart from the two "chance" columns', async () => {
  const [a, , o] = await runs;
  const rest = S => ({ ...S, hist: S.hist.map(q => q.filter((_, i) => i !== 15 && i !== 16)) });
  assert.strictEqual(a.hist[0].length, 17);
  assert.deepStrictEqual(rest(a), rest(o));
  assert.notDeepStrictEqual(a.hist, o.hist);   // the chance columns do change, because they now use 200 shuffles
});

test('a different seed gives a different run', async () => {
  const other = result(await train({ ...settings, seed: 12346, cores: 2, rounds: 0 })), same = result(await train({ ...settings, cores: 2, rounds: 0 }));
  assert.notDeepStrictEqual(other.ai, same.ai);
});
