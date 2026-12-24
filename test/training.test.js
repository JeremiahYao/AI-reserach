// Real training, two rounds, about two minutes. The slowest test, so it runs alongside the others.
const test = require('node:test'), assert = require('node:assert');
const { train } = require('../engine.js');

const settings = { seed: 12345, limit: 8, ban: 1, rounds: 2 };
// ms is the clock time spent, the only thing allowed to differ between two runs.
const result = S => { const { ms, ...rest } = JSON.parse(JSON.stringify(S)); return rest; };

test('the same seed gives the same result twice, even with a different number of cores', async () => {
  const [a, b] = (await Promise.all([train({ ...settings, cores: 1 }), train({ ...settings, cores: 2 })])).map(result);
  assert.deepStrictEqual(b, a);
  assert.strictEqual(a.v, 6);
  assert.ok(a.hist.at(-1)[7] > 0, 'harm is still recorded');
  console.log(`${a.raids} battles in each run. Harm per attack in Market town, last exam: AI 1 ${a.hist.at(-1)[7]}, AI 2 ${a.hist.at(-1)[8]}`);
});
