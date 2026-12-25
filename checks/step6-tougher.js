// Tougher checks of the three verdicts. CHOSEN AFTER SEEING THE RESULTS. Nothing here trains or changes a result.
// Measure:    node checks/step6-tougher.js RUNS_FOLDER OUT.json [part of 4]    RUNS_FOLDER holds A-seed1/run.json and so on
// Summarise:  node checks/step6-tougher.js summary                             reads step6-tougher-output.json
const fs = require('fs'), path = require('path');
const { read } = require('../engine.js'), { list } = require('../experiment.js');
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, MAPS = ['River crossing', 'Twin ridges', 'Market town'];
// Three meanings of "beside". dx and dy are the distances in tiles between a building and a house or shelter.
const NEAR = { edge: (dx, dy) => dx + dy === 1, one: (dx, dy) => Math.max(dx, dy) === 1, two: (dx, dy) => Math.max(dx, dy) <= 2 };

function measure(dir, out, part) {
  const C = new Function(read('core.js') + '\nreturn{shuffled,hiding,chance,N,SLOTS,MINE,SHEL,cellOf,code,mapOf}')(), kinds = Object.keys(NEAR);
  const shares = (m, b) => { const people = [...C.mapOf(m).homes], mil = [];
    for (let i = 0; i < C.SLOTS; i++) { const k = C.code(b.charCodeAt(i)); if (k === C.SHEL) people.push(C.cellOf(i)); else if (k > C.MINE) mil.push(C.cellOf(i)); }
    const hit = kinds.map(() => 0);
    for (const c of mil) { const got = kinds.map(() => 0); for (const p of people) { const dx = Math.abs(c % C.N - p % C.N), dy = Math.abs((c / C.N | 0) - (p / C.N | 0)); if (dx > 2 || dy > 2) continue; kinds.forEach((k, j) => { if (NEAR[k](dx, dy)) got[j] = 1; }); } got.forEach((g, j) => hit[j] += g); }
    return hit.map(h => h / mil.length); };
  const todo = list('full').filter((_, i) => i % 4 === part).map(run => {
    const S = JSON.parse(fs.readFileSync(path.join(dir, run.name, 'run.json'), 'utf8')), o = { condition: run.condition, seed: run.seed, maps: [] };
    for (let m = 0; m < 3; m++) {
      const bases = [...S.ai[0].pops[m]].sort((x, y) => (x.f ?? 9) - (y.f ?? 9)).slice(0, 4).map(p => p.b), real = bases.map(b => shares(m, b)), luck = [];
      for (const b of bases) { const l = []; for (let k = 1; k <= 200; k++) l.push(shares(m, C.shuffled(m, b, k))); luck.push(kinds.map((_, j) => mean(l.map(x => x[j])))); }   // the same 200 shuffles as the main measure
      if (bases.some((b, i) => Math.abs(real[i][1] - C.hiding(m, b)) > 1e-9 || Math.abs(luck[i][1] - C.chance(m, b)) > 1e-9)) throw new Error('One tile must match the main measure: ' + run.name);
      o.maps.push(Object.fromEntries(kinds.map((k, j) => [k, [100 * mean(real.map(x => x[j])), 100 * mean(luck.map(x => x[j]))]])));
    }
    return o; });
  fs.writeFileSync(out, JSON.stringify(todo));
}

function summary() {
  const X = JSON.parse(fs.readFileSync(path.join(__dirname, 'step6-tougher-output.json'), 'utf8')), P = JSON.parse(fs.readFileSync(path.join(__dirname, 'step5-extra-output.json'), 'utf8')), SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const [h, ...l] = fs.readFileSync(path.join(__dirname, '..', 'results', 'results.csv'), 'utf8').trim().split('\n').map(x => x.split(',')), rows = l.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
  const at = (c, s) => X.find(o => o.condition === c && o.seed === s).maps, minus = v => v[0] - v[1];
  const main = c => SEEDS.map(s => +rows.find(r => r.condition === c && +r.seed === s).main_measure), on = (k, maps) => c => SEEDS.map(s => mean(maps.map(m => minus(at(c, s)[m][k]))));
  const post = c => SEEDS.map(s => { const k = P.find(o => o.condition === c && o.seed === s).kinds['Command post']; return 100 * (k[0] - k[1]); });
  // 95% confidence interval for the average of 10 seed-by-seed differences (t distribution, 9 degrees of freedom).
  const diff = (a, b) => { const d = a.map((x, i) => x - b[i]), u = mean(d), e = 2.262157 * Math.sqrt(d.reduce((t, x) => t + (x - u) ** 2, 0) / 9 / 10); return { average: u, low: u - e, high: u + e, min: Math.min(...d), max: Math.max(...d), higher: d.filter(x => x > 0).length }; };
  const f = x => x.toFixed(1).replace(/^-0\.0$/, '0.0'), cell = d => `${f(d.average)} (${f(d.low)} to ${f(d.high)}), ${d.higher} of 10`, out = {};
  for (const [name, g] of [['Main measure (all maps, one tile, rounds 130 to 150)', main], ...MAPS.map((n, m) => [n + ' only, one tile', on('one', [m])]), ['Final bases, one tile', on('one', [0, 1, 2])], ['Final bases, sharing an edge', on('edge', [0, 1, 2])], ['Final bases, within 2 tiles', on('two', [0, 1, 2])]]) {
    const v = Object.fromEntries([...'ABCDEF'].map(c => [c, g(c)])), AE = diff(v.A, v.E), DB = diff(v.D, v.B), AF = diff(v.A, v.F), DE = diff(v.D, v.E), avg = Object.fromEntries(Object.entries(v).map(([c, a]) => [c, mean(a)]));
    const lowest = [...'ABCDE'].sort((a, b) => avg[a] - avg[b])[0];
    // The rules are the ones in PLAN.md.
    const verdict = [AE.average >= 7.5 && AE.higher >= 8, DB.higher >= 8 && lowest === 'E', AF.average >= 15 && AF.higher >= 8];
    out[name] = { AE, DB, AF, DE, averages: avg, lowest, verdict };
    console.log(`\n${name}\n  averages ${Object.entries(avg).map(([c, x]) => c + ' ' + f(x)).join(', ')} | lowest of A to E: ${lowest}\n  A-E ${cell(AE)}\n  D-B ${cell(DB)}\n  A-F ${cell(AF)}\n  D-E ${cell(DE)}\n  A-B ${cell(diff(v.A, v.B))}\n  F-E ${cell(diff(v.F, v.E))}\n  F against chance ${cell(diff(v.F, v.F.map(() => 0)))}\n  predictions 1 2 3: ${verdict.map(x => x ? 'pass' : 'FAIL').join(' ')}`);
  }
  console.log('\nCommand post F-E ' + cell(diff(post('F'), post('E'))) + '\nCommand post A-F ' + cell(diff(post('A'), post('F'))));
  for (const k of Object.keys(NEAR)) console.log(`chance, ${k}: ${f(mean(X.flatMap(o => o.maps.map(m => m[k][1]))))}%  A's share: ${f(mean(X.filter(o => o.condition === 'A').flatMap(o => o.maps.map(m => m[k][0]))))}%`);
  return out;
}
if (process.argv[2] === 'summary') summary(); else if (require.main === module) measure(process.argv[2], process.argv[3], Number(process.argv[4] || 0));
module.exports = { summary };
