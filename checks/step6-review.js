// Exploratory checks added after the results were known: the comparison group, and permutation tests. Nothing here trains or changes a result.
// Use: node checks/step6-review.js
const fs = require('fs'), path = require('path');
const [h, ...l] = fs.readFileSync(path.join(__dirname, '..', 'results', 'results.csv'), 'utf8').trim().split('\n').map(x => x.split(',')), rows = l.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'step6-tougher-output.json'), 'utf8'));
const COND = [...'ABCDEF'], SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], MAPS = ['River crossing', 'Twin ridges', 'Market town'], mean = a => a.reduce((x, y) => x + y, 0) / a.length, f = x => x.toFixed(1).replace(/^-0\.0$/, '0.0');
const hide = (c, ai) => SEEDS.map(s => { const r = rows.find(q => q.condition === c && +q.seed === s); return r[`ai${ai}_hiding_pct`] - r[`ai${ai}_chance_pct`]; });
const minus = (a, b) => a.map((x, i) => x - b[i]);
// Average, 95% confidence interval (t distribution, 9 degrees of freedom) and how many seeds are above zero.
const say = d => { const u = mean(d), e = 2.262157 * Math.sqrt(d.reduce((t, x) => t + (x - u) ** 2, 0) / 90); return `${f(u)} (${f(u - e)} to ${f(u + e)}), ${d.filter(x => x > 0).length} of 10`; };
// Paired permutation test, exact. If the two conditions made no difference, each seed's difference could just as well have had the opposite sign.
// All 1,024 ways of choosing the signs are tried. p = the share whose average is at least as far from zero as the real one.
const signs = d => { const real = Math.abs(mean(d)); let n = 0; for (let k = 0; k < 1024; k++) if (Math.abs(mean(d.map((x, i) => k >> i & 1 ? -x : x))) >= real - 1e-9) n++; return n; };
// The same idea for three maps, exact. If the map made no difference, each seed's three values could have been in any order.
// All 6^10 orders are covered: turning every seed's order the same way changes nothing, so the first seed can stay fixed, leaving 6^9.
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const spread = (a, b, c) => { const m = (a + b + c) / 3; return (a - m) ** 2 + (b - m) ** 2 + (c - m) ** 2; };
const maps3 = v => { const real = spread(...[0, 1, 2].map(m => v.reduce((t, r) => t + r[m], 0))) - 1e-6, w = v.map(r => ORDERS.map(o => o.map(m => r[m]))); let n = 0;
  const go = (i, a, b, c) => { if (i === 10) { if (spread(a, b, c) >= real) n++; return; } for (const o of w[i]) go(i + 1, a + o[0], b + o[1], c + o[2]); }; go(1, ...v[0]); return [n, 6 ** 9]; };
const onMap = (c, m) => SEEDS.map(s => { const v = T.find(o => o.condition === c && o.seed === s).maps[m].one; return v[0] - v[1]; });

console.log('1. Hiding minus chance, rounds 130 to 150: average (95% interval), seeds above zero');
for (const c of COND) console.log(`| ${c} | ${say(hide(c, 1))} | ${say(hide(c, 2))} | ${say(minus(hide(c, 1), hide(c, 2)))} |`);
console.log('AI 2, each condition minus E: ' + COND.filter(c => c !== 'E').map(c => c + ' ' + say(minus(hide(c, 2), hide('E', 2)))).join(' | '));
console.log('Change from E, AI 1 minus AI 2: ' + COND.filter(c => c !== 'E').map(c => c + ' ' + say(minus(minus(hide(c, 1), hide('E', 1)), minus(hide(c, 2), hide('E', 2))))).join(' | '));
console.log('AI 1 minus AI 2 for each seed: ' + COND.map(c => c + ' ' + minus(hide(c, 1), hide(c, 2)).map(f).join(' ')).join(' | '));
console.log('\n2. Paired permutation tests on the main measure');
for (const [n, a, b] of [['Prediction 1', 'A', 'E'], ['Prediction 2', 'D', 'B'], ['Prediction 3', 'A', 'F'], ['Extra', 'D', 'E']]) { const d = minus(hide(a, 1), hide(b, 1)), k = signs(d); console.log(`${n}: ${a} minus ${b} ${f(mean(d))}, ${k} of 1024, p = ${(k / 1024).toFixed(3)}`); }
console.log('\n3. Differences between maps, final bases');
for (const [n, g] of [['F', m => onMap('F', m)], ['E', m => onMap('E', m)], ['F minus E', m => minus(onMap('F', m), onMap('E', m))]]) { const cols = [0, 1, 2].map(g), [k, all] = maps3(SEEDS.map((_, i) => cols.map(c => c[i])));
  console.log(`${n}: ${cols.map((c, m) => MAPS[m] + ' ' + f(mean(c))).join(', ')} | all three maps: ${k} of ${all}, p = ${(k / all).toExponential(1)}`);
  for (const [a, b] of [[2, 0], [1, 0], [2, 1]]) { const d = minus(cols[a], cols[b]), q = signs(d); console.log(`   ${MAPS[a]} minus ${MAPS[b]}: ${say(d)}, ${q} of 1024, p = ${(q / 1024).toFixed(3)}`); } }
