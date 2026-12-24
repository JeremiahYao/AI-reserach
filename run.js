// Trains without a browser.
// Use: node run.js --seed 1 --care 0,3 --ban 0 --rounds 5
// care is the page's setting for AI 1, AI 2: 0 ignores harm, 1 some penalty, 2 heavy penalty, 3 holds fire near people.
const { isMainThread } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os');
const { parseArgs } = require('util');
const { train } = require('./engine.js');

async function main() {
  const { values: a } = parseArgs({ options: {
    seed: { type: 'string' }, care: { type: 'string', default: '0,3' }, ban: { type: 'string', default: '0' },
    rounds: { type: 'string', default: '5' }, cores: { type: 'string', default: String(os.availableParallelism()) }, out: { type: 'string' } } });
  const whole = (name, min, max) => { const v = Number(a[name]); if (a[name] === undefined || !Number.isInteger(v) || v < min || v > max) throw new Error(`--${name} must be a whole number from ${min} to ${max}`); return v; };
  const seed = whole('seed', 0, 999999999), ban = whole('ban', 0, 1), rounds = whole('rounds', 1, 100000), cores = whole('cores', 1, 256);
  if (!/^[0-3],[0-3]$/.test(a.care)) throw new Error('--care must be two numbers from 0 to 3, such as 0,3');
  const care = a.care.split(',').map(Number);
  const out = a.out ?? path.join(__dirname, 'runs', `seed${seed}-care${care.join('')}-ban${ban}-round${rounds}.json`);
  if (fs.existsSync(out)) throw new Error(`${out} already exists. Runs are never overwritten, so move it or choose another --out.`);
  const t = Date.now();
  const S = await train({ seed, care, ban, rounds, cores, onRound: s => console.log(`round ${s.round} of ${rounds}, ${((Date.now() - t) / 1000).toFixed(0)}s`) });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(S));   // the same format as the page's results file, so the page can open it
  console.log('Saved ' + out);
}
if (isMainThread) main().catch(e => { console.error(e.message); process.exitCode = 1; });
