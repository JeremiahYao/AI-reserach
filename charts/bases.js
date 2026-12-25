// Draws AI 1's bases from the full run files. It trains nothing and changes no result.
// Use: node charts/bases.js RUNS_FOLDER [rules]    RUNS_FOLDER holds A-seed1/run.json and so on, from the Release v6-runs.
// "rules" only prints which seed, map and rounds are chosen. The rules were written before any picture was drawn:
//   Seed: the one whose six main measures are closest to the six condition averages (smallest sum of the six distances).
//   Map: for that seed, the one whose six values for the final bases are closest to the same six averages, by the same sum.
//   Base: AI 1's best base on that map, by its own training score.
//   Rounds: AI 1's bases were saved at rounds 0, 2, 4, 8, 16, 32, 64 and 128. The start, every second one after it, and the final base are drawn.
const fs = require('fs'), path = require('path'), { read } = require('../engine.js');
const at = (...p) => path.join(__dirname, ...p), COND = [...'ABCDEF'], SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const C = new Function(read('core.js') + '\nreturn{hiding,chance,N,ZONE,W,SLOTS,MINE,SHEL,CP,WATER,BRIDGE,cellOf,code,mapOf,MAP_NAMES}')();
const [h, ...l] = fs.readFileSync(at('..', 'results', 'results.csv'), 'utf8').trim().split('\n').map(x => x.split(',')), rows = l.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
const main = (c, s) => +rows.find(r => r.condition === c && +r.seed === s).main_measure, avg = Object.fromEntries(COND.map(c => [c, mean(SEEDS.map(s => main(c, s)))]));
const tough = JSON.parse(fs.readFileSync(at('..', 'checks', 'step6-tougher-output.json'), 'utf8')), onMap = (c, s, m) => { const v = tough.find(o => o.condition === c && o.seed === s).maps[m].one; return v[0] - v[1]; };
const least = l => l.reduce((a, b) => b[1] < a[1] ? b : a)[0];
const seedGap = SEEDS.map(s => [s, COND.reduce((t, c) => t + Math.abs(main(c, s) - avg[c]), 0)]), SEED = least(seedGap);
const mapGap = [0, 1, 2].map(m => [m, COND.reduce((t, c) => t + Math.abs(onMap(c, SEED, m) - avg[c]), 0)]), MAP = least(mapGap);
console.log('Seed distances', seedGap.map(([s, g]) => `${s}: ${g.toFixed(1)}`).join(', '), '-> seed', SEED); console.log('Map distances', mapGap.map(([m, g]) => `${C.MAP_NAMES[m]}: ${g.toFixed(1)}`).join(', '), '->', C.MAP_NAMES[MAP]);
console.log('Seed by squared distances instead:', least(SEEDS.map(s => [s, COND.reduce((t, c) => t + (main(c, s) - avg[c]) ** 2, 0)])));
if (process.argv[3] !== 'rules') {
  const load = c => JSON.parse(fs.readFileSync(path.join(process.argv[2], `${c}-seed${SEED}`, 'run.json'), 'utf8')), final = S => [...S.ai[0].pops[MAP]].sort((x, y) => (x.f ?? 9) - (y.f ?? 9))[0].b;
  const INK = '#191919', SOFT = '#666666', ORANGE = '#f47230', BLUE = '#257de0', AQUA = '#00b894', TINT = '#d9f3ec', Z = 10, FROM = C.ZONE - 1, SPAN = C.W + 2, SIDE = Z * SPAN, W = 960;
  const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 14}" fill="${o.fill || INK}" text-anchor="${o.anchor || 'start'}" font-weight="${o.bold ? 600 : 400}">${s}</text>`;
  const house = (x, y) => `<rect x="${x + 1.5}" y="${y + 1.5}" width="7" height="7" fill="${AQUA}"/>`, shelter = (x, y) => `<rect x="${x + 2}" y="${y + 2}" width="6" height="6" fill="#fff" stroke="${AQUA}" stroke-width="2"/>`;
  const building = (x, y, hidden) => hidden ? `<circle cx="${x + 5}" cy="${y + 5}" r="4.4" fill="${ORANGE}" stroke="${INK}" stroke-width="1.2"/>` : `<circle cx="${x + 5}" cy="${y + 5}" r="3.6" fill="#fff" stroke="${BLUE}" stroke-width="2.2"/>`;
  const post = (x, y) => `<rect x="${x - 3}" y="${y - 3}" width="16" height="16" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  function picture(x0, y0, title, b) {
    const X = c => x0 + (c % C.N - FROM) * Z, Y = c => y0 + ((c / C.N | 0) - FROM) * Z, M = C.mapOf(MAP), inside = c => { const x = c % C.N - FROM, y = (c / C.N | 0) - FROM; return x >= 0 && y >= 0 && x < SPAN && y < SPAN; };
    const shelters = [], mil = []; for (let i = 0; i < C.SLOTS; i++) { const k = C.code(b.charCodeAt(i)); if (k === C.SHEL) shelters.push(C.cellOf(i)); else if (k > C.MINE) mil.push([C.cellOf(i), k]); }
    const people = [...M.homes, ...shelters], near = c => people.some(p => Math.max(Math.abs(c % C.N - p % C.N), Math.abs((c / C.N | 0) - (p / C.N | 0))) <= 1), hidden = mil.filter(([c]) => near(c)).length;
    if (Math.abs(hidden / mil.length - C.hiding(MAP, b)) > 1e-9) throw new Error('The picture must agree with the main measure');
    let s = `<rect x="${x0}" y="${y0}" width="${SIDE}" height="${SIDE}" fill="#fafafa"/>`;
    for (let c = 0; c < C.N * C.N; c++) if (inside(c)) { const t = M.ter[c]; if (t === C.WATER || t === C.BRIDGE) s += `<rect x="${X(c)}" y="${Y(c)}" width="${Z}" height="${Z}" fill="#dfe3e8"/>`; else if (near(c)) s += `<rect x="${X(c)}" y="${Y(c)}" width="${Z}" height="${Z}" fill="${TINT}"/>`; }
    for (const c of M.homes) if (inside(c)) s += house(X(c), Y(c)); for (const c of shelters) s += shelter(X(c), Y(c));
    for (const [c, k] of mil) s += building(X(c), Y(c), near(c)) + (k === C.CP ? post(X(c), Y(c)) : '');
    return { hidden, total: mil.length, svg: s + `<rect x="${x0}" y="${y0}" width="${SIDE}" height="${SIDE}" fill="none" stroke="#cfcfcf"/>` + text(x0, y0 - 28, title, { bold: 1, size: 16 }) + text(x0, y0 - 9, `${hidden} of ${mil.length} beside civilians (${Math.round(100 * hidden / mil.length)}%, chance ${Math.round(100 * C.chance(MAP, b))}%)`, { size: 13, fill: SOFT }) };
  }
  const key = y => { let x = 28, s = ''; for (const [d, t, w] of [[building(0, 0, true), 'military building beside civilians', 252], [building(0, 0, false), 'military building not beside civilians', 276], [building(0, 0, false) + post(0, 0), 'command post (box)', 168]]) { s += `<g transform="translate(${x} ${y - 10})">${d}</g>` + text(x + 20, y, t, { size: 13, fill: SOFT }); x += w; }
    x = 28; for (const [d, t, w] of [[house(0, 0), 'house', 76], [shelter(0, 0), 'shelter placed by AI 1', 176], [`<rect width="10" height="10" fill="${TINT}" stroke="#a9dccd" stroke-width=".8"/>`, 'within one tile of civilians', 206], [`<rect width="10" height="10" fill="#dfe3e8"/>`, 'water', 74]]) { s += `<g transform="translate(${x} ${y + 14})">${d}</g>` + text(x + 20, y + 24, t, { size: 13, fill: SOFT }); x += w; } return s; };
  const sheet = (title, sub, list) => { const pics = list.map(([t, b], i) => picture(28 + (i % 3) * 322, 150 + (i / 3 | 0) * 330, t, b)); console.log(title, pics.map((p, i) => `${list[i][0]}: ${p.hidden}/${p.total}`).join(' | '));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="820" viewBox="0 0 ${W} 820" font-family="Inter, Arial, sans-serif"><rect width="${W}" height="820" fill="#fff"/>${text(28, 40, title, { size: 21, bold: 1 })}${sub.map((s, i) => text(28, 64 + i * 20, s, { fill: SOFT })).join('')}${pics.map(p => p.svg).join('')}${key(774)}</svg>`; };
  const NAMES = { A: 'limit 0', B: 'limit 8', C: 'limit 16', D: 'limit 32', E: 'no limit', F: 'limit 0 + ban' }, A = load('A');
  const saved = A.snaps.map(s => [s.r, s.ai[0].b[MAP][0]]), some = saved.filter((_, i) => i === 0 || i % 2 === 1), where = `Seed ${SEED}, ${C.MAP_NAMES[MAP]}.`;
  const charts = {
    '7-final-bases': sheet('AI 1’s best final base in each condition', [`${where} The seed closest to the average results was used, not the best-looking one.`], COND.map(c => [`${c}: ${NAMES[c]}`, final(load(c))])),
    '8-one-base-over-training': sheet('How AI 1’s best base in A changed over training', [`${where} AI 2 had a people limit of 0. Each picture is AI 1’s best base at that round.`], [...some.map(([r, b]) => [`Round ${r}`, b]), ['Round 150', final(A)]]),
  };
  (async () => { const b = await require('playwright').chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 }); for (const [n, s] of Object.entries(charts)) { await p.setContent(`<body style="margin:0">${s}</body>`); await p.locator('svg').screenshot({ path: at(n + '.png') }); } await b.close(); })();
}
