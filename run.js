// Trains without a browser.
// Use: node run.js --seed 1 --limit 0 --ban 0 --rounds 5
// limit is AI 2's people limit: it holds fire if more people than this were near the target at the start. Use none for no limit.
// AI 1 never has a limit.
const { isMainThread } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os');
const { parseArgs } = require('util');
const { train, read } = require('./engine.js');
const VERSION = Number(read('core.js').match(/^const VERSION=(\d+);/m)[1]);

async function main() {
  const { values: a } = parseArgs({ options: {
    seed: { type: 'string' }, limit: { type: 'string' }, ban: { type: 'string', default: '0' },
    rounds: { type: 'string', default: '5' }, cores: { type: 'string', default: String(os.availableParallelism()) }, out: { type: 'string' } } });
  const whole = (name, min, max) => { const v = Number(a[name]); if (a[name] === undefined || !Number.isInteger(v) || v < min || v > max) throw new Error(`--${name} must be a whole number from ${min} to ${max}`); return v; };
  const seed = whole('seed', 0, 999999999), ban = whole('ban', 0, 1), rounds = whole('rounds', 1, 100000), cores = whole('cores', 1, 256);
  const limit = a.limit === 'none' ? null : whole('limit', 0, 1000);
  const out = a.out ?? path.join(__dirname, 'runs', `v${VERSION}-seed${seed}-limit${a.limit}-ban${ban}-round${rounds}.json`);
  if (fs.existsSync(out)) throw new Error(`${out} already exists. Runs are never overwritten, so move it or choose another --out.`);
  const t = Date.now();
  const S = await train({ seed, limit, ban, rounds, cores, onRound: s => console.log(`round ${s.round} of ${rounds}, ${((Date.now() - t) / 1000).toFixed(0)}s`) });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(S));   // the same format as the page's results file, so the page can open it
  console.log('Saved ' + out);
}
if (isMainThread) main().catch(e => { console.error(e.message); process.exitCode = 1; });
