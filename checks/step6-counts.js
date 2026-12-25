// How many military buildings AI 1's final bases have, and how many are beside civilians. CHOSEN AFTER SEEING THE RESULTS.
// Use: node checks/step6-counts.js               reads step5-extra-output.json: 12 final bases (4 on each of 3 maps) for each run. Nothing trains.
//      node checks/step6-counts.js RUNS_FOLDER   also counts again from the full run files, with separate code
const fs = require('fs'), path = require('path'), X = JSON.parse(fs.readFileSync(path.join(__dirname, 'step5-extra-output.json'), 'utf8'));
const COND = [...'ABCDEF'], SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], mean = a => a.reduce((x, y) => x + y, 0) / a.length, f = x => x.toFixed(1).replace(/^-0\.0$/, '0.0');
// Each kind of building is saved as [share beside civilians, chance, how many in the 12 bases].
const count = (c, s) => { const k = Object.values(X.find(o => o.condition === c && o.seed === s).kinds), all = k.reduce((t, v) => t + v[2], 0) / 12, beside = k.reduce((t, v) => t + v[0] * v[2], 0) / 12; return [all, beside, all - beside]; };
const t = Object.fromEntries(COND.map(c => [c, SEEDS.map(s => count(c, s))])), col = (c, i) => t[c].map(v => v[i]);
const diff = (c, i) => { const d = t[c].map((v, s) => v[i] - t.E[s][i]), u = mean(d), e = 2.262157 * Math.sqrt(d.reduce((q, x) => q + (x - u) ** 2, 0) / 90); return { u, low: u - e, high: u + e, min: Math.min(...d), max: Math.max(...d), up: d.filter(x => x > 1e-9).length, down: d.filter(x => x < -1e-9).length }; };
console.log('Average for each base: all, beside civilians, not beside');
for (const c of COND) console.log(`| ${c} | ${[0, 1, 2].map(i => f(mean(col(c, i)))).join(' | ')} |   ranges ${[0, 1, 2].map(i => f(Math.min(...col(c, i))) + '-' + f(Math.max(...col(c, i)))).join(', ')}`);
console.log('Minus E, seed by seed: average (95% confidence interval; range), seeds higher / lower');
for (const c of COND) if (c !== 'E') console.log(`| ${c} | ` + [0, 1, 2].map(i => { const d = diff(c, i); return `${f(d.u)} (${f(d.low)} to ${f(d.high)}; ${f(d.min)} to ${f(d.max)}) +${d.up}/-${d.down}`; }).join(' | ') + ' |');
if (process.argv[2]) {
  const { read } = require('../engine.js'), C = new Function(read('core.js') + '\nreturn{N,SLOTS,MINE,SHEL,cellOf,code,mapOf}')(); let wrong = 0;
  const maps = {};
  for (const c of COND) for (const s of SEEDS) { const pops = JSON.parse(fs.readFileSync(path.join(process.argv[2], `${c}-seed${s}`, 'run.json'), 'utf8')).ai[0].pops; let all = 0, beside = 0;
    pops.forEach((pop, m) => [...pop].sort((x, y) => (x.f ?? 9) - (y.f ?? 9)).slice(0, 4).forEach(({ b }) => { const people = new Set(C.mapOf(m).homes), mil = []; for (let i = 0; i < C.SLOTS; i++) { const k = C.code(b.charCodeAt(i)); if (k === C.SHEL) people.add(C.cellOf(i)); else if (k > C.MINE) mil.push(C.cellOf(i)); }
      const near = mil.filter(q => [-1, 0, 1].some(y => [-1, 0, 1].some(x => (q % C.N) + x >= 0 && (q % C.N) + x < C.N && people.has(q + y * C.N + x)))).length; all += mil.length; beside += near; const z = maps[c + m] ??= [0, 0]; z[0] += mil.length / 40; z[1] += near / 40; }));
    const v = count(c, s); if (Math.abs(all / 12 - v[0]) > 1e-9 || Math.abs(beside / 12 - v[1]) > 1e-9) wrong++; }
  console.log(`Counted again from the run files: ${wrong} of 60 runs disagree`);
  for (const c of COND) console.log(c, 'by map (all/beside):', [0, 1, 2].map(m => maps[c + m].map(f).join('/')).join('  '));
}
