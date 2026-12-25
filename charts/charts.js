// Draws the charts in RESULTS.md from the saved results. It trains nothing and changes no result.
// Draw:     node charts/charts.js                    (needs Playwright with Chromium, to turn the drawings into PNG pictures)
// Extract:  node charts/charts.js extract FOLDER     (makes over-time.csv again from the 60 full run files in the Release v6-runs)
const fs = require('fs'), path = require('path');
const at = (...p) => path.join(__dirname, ...p), COND = [...'ABCDEF'], SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], mean = a => a.reduce((x, y) => x + y, 0) / a.length;

if (process.argv[2] === 'extract') {
  const l = ['condition,seed,round,ai1_hiding_minus_chance'];
  for (const c of COND) for (const s of SEEDS) for (const q of JSON.parse(fs.readFileSync(path.join(process.argv[3], `${c}-seed${s}`, 'run.json'), 'utf8')).hist) l.push([c, s, q[0], +(100 * (q[13] - q[15])).toFixed(1)].join());
  fs.writeFileSync(at('over-time.csv'), l.join('\n') + '\n'); process.exit();
}
const csv = f => { const [h, ...l] = fs.readFileSync(f, 'utf8').trim().split('\n').map(x => x.split(',')); return l.map(r => Object.fromEntries(h.map((k, i) => [k, r[i] !== '' && !isNaN(r[i]) ? +r[i] : r[i]]))); };
const rows = csv(at('..', 'results', 'results.csv')), time = csv(at('over-time.csv')), extra = JSON.parse(fs.readFileSync(at('..', 'checks', 'step5-extra-output.json'), 'utf8'));
const col = (c, k) => SEEDS.map(s => rows.find(r => r.condition === c && r.seed === s)[k]), more = (c, f) => SEEDS.map(s => f(extra.find(r => r.condition === c && r.seed === s)));
const main = c => col(c, 'main_measure'), post = c => more(c, r => 100 * (r.kinds['Command post'][0] - r.kinds['Command post'][1]));

const INK = '#191919', SOFT = '#666666', GRID = '#e6e6e6', BLUE = '#257de0', PALE = '#cce3fd', W = 960;
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" fill="${o.fill || INK}" text-anchor="${o.anchor || 'start'}" font-weight="${o.bold ? 600 : 400}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"${o.turn ? ` transform="rotate(-90 ${x} ${y})"` : ''}>${s}</text>`;
const line = (x1, y1, x2, y2, c = GRID, w = 1, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const dot = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BLUE}" stroke="#fff" stroke-width="1.5"/>`;
const diamond = (x, y) => `<path d="M${x} ${y - 8}L${x + 8} ${y}L${x} ${y + 8}L${x - 8} ${y}Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
function frame(h, title, sub, tag, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" font-family="Inter, Arial, sans-serif"><rect width="${W}" height="${h}" fill="#fff"/>${tag ? text(28, 32, tag, { size: 13, bold: 1, fill: SOFT }) : ''}${text(28, tag ? 58 : 40, title, { size: 21, bold: 1 })}${sub.map((s, i) => text(28, (tag ? 82 : 64) + i * 20, s, { size: 14, fill: SOFT })).join('')}${body}</svg>`;
}
// An axis running up the side. Returns the drawing and the function that turns a value into a height.
function yAxis(x0, x1, top, bottom, lo, hi, step, label, numbers = true) {
  const Y = v => bottom - (v - lo) / (hi - lo) * (bottom - top); let s = '';
  for (let v = lo; v <= hi + 1e-9; v += step) s += line(x0, Y(v), x1, Y(v), v === 0 ? '#8a8a8a' : GRID, v === 0 ? 1.5 : 1) + (numbers ? text(x0 - 10, Y(v) + 5, +v.toFixed(1), { size: 13, fill: SOFT, anchor: 'end' }) : '');
  return [s + (label ? text(x0 - 48, (top + bottom) / 2, label, { size: 13, fill: SOFT, anchor: 'middle', turn: 1 }) : ''), Y];
}
// One column: every seed as a dot, the average as a thick bar, the range as a thin line. The average is written beside it.
function column(x, v, Y, digits = 1) {
  const m = mean(v), lx = x + 44; let s = line(lx, Y(Math.min(...v)), lx, Y(Math.max(...v)), INK, 1.5);
  for (const e of [Math.min(...v), Math.max(...v)]) s += line(lx - 5, Y(e), lx + 5, Y(e), INK, 1.5);
  v.forEach((a, i) => s += dot(x - 27 + i * 6, Y(a))); s += line(x - 36, Y(m), x + 36, Y(m), INK, 3);
  return s + text(lx + 9, Y(m) + 5, m.toFixed(digits), { bold: 1 });
}
const key = (y, extraKey = '') => dot(36, y - 5) + text(48, y, 'one seed', { size: 13, fill: SOFT }) + line(130, y - 5, 158, y - 5, INK, 3) + text(166, y, 'average', { size: 13, fill: SOFT }) + line(242, y - 14, 242, y + 3, INK, 1.5) + line(237, y - 14, 247, y - 14, INK, 1.5) + line(237, y + 3, 247, y + 3, INK, 1.5) + text(256, y, 'range', { size: 13, fill: SOFT }) + extraKey;
const NAMES = { A: ['A', 'limit 0'], B: ['B', 'limit 8'], C: ['C', 'limit 16'], D: ['D', 'limit 32'], E: ['E', 'no limit'], F: ['F', 'limit 0 + ban'] };
const under = (x, y, c) => text(x, y, NAMES[c][0], { bold: 1, anchor: 'middle' }) + text(x, y + 19, NAMES[c][1], { size: 13, fill: SOFT, anchor: 'middle' });
const HIDE = 'Hiding minus chance (points)', charts = {};

{ // 1. Over time
  const pw = 270, ph = 190; let b = '';
  COND.forEach((c, i) => {
    const x0 = 76 + (i % 3) * 296, top = 132 + (i / 3 | 0) * 262, [axis, Y] = yAxis(x0, x0 + pw, top, top + ph, -20, 80, 20, i % 3 ? '' : HIDE, i % 3 === 0), X = r => x0 + r / 150 * pw;
    const d = time.filter(t => t.condition === c), rounds = [...new Set(d.map(t => t.round))], at = r => d.filter(t => t.round === r).map(t => t.ai1_hiding_minus_chance);
    b += `<rect x="${X(130)}" y="${top}" width="${X(150) - X(130)}" height="${ph}" fill="#f1f1f1"/>` + axis;
    b += `<path d="M${rounds.map(r => X(r) + ' ' + Y(Math.max(...at(r)))).join('L')}L${[...rounds].reverse().map(r => X(r) + ' ' + Y(Math.min(...at(r)))).join('L')}Z" fill="${PALE}" opacity=".6"/>`;
    for (const t of d) b += `<circle cx="${X(t.round)}" cy="${Y(t.ai1_hiding_minus_chance)}" r="2" fill="${BLUE}"/>`;
    b += `<path d="M${rounds.map(r => X(r) + ' ' + Y(mean(at(r)))).join('L')}" fill="none" stroke="${INK}" stroke-width="2.5"/>` + text(x0, top - 12, `${c}: ${NAMES[c][1]}`, { bold: 1 });
    for (const r of [0, 50, 100, 150]) b += text(X(r), top + ph + 18, r, { size: 13, fill: SOFT, anchor: 'middle' });
    if (i > 2) b += text(x0 + pw / 2, top + ph + 38, 'Training round', { size: 13, fill: SOFT, anchor: 'middle' });
  });
  const y = 650; b += `<circle cx="36" cy="${y - 5}" r="2.5" fill="${BLUE}"/>` + text(48, y, 'one seed', { size: 13, fill: SOFT }) + line(130, y - 5, 158, y - 5, INK, 2.5) + text(166, y, 'average', { size: 13, fill: SOFT }) + `<rect x="238" y="${y - 13}" width="22" height="16" fill="${PALE}"/>` + text(268, y, 'range', { size: 13, fill: SOFT }) + `<rect x="326" y="${y - 13}" width="22" height="16" fill="#f1f1f1" stroke="#cfcfcf"/>` + text(356, y, 'rounds 130 to 150, used for the main measure', { size: 13, fill: SOFT });
  charts['1-hiding-over-time'] = frame(672, 'Hiding over time', ['Share of AI 1’s military buildings beside civilians, minus chance. 10 seeds in each condition.'], '', b);
}
{ // 2. People limit
  const [axis, Y] = yAxis(90, 930, 110, 470, -20, 80, 20, HIDE), says = { A: 60, B: 30, C: 60, D: 70, E: 15 }; let b = axis;
  [...'ABCDE'].forEach((c, i) => { const x = 165 + i * 165; b += column(x, main(c), Y) + diamond(x - 54, Y(says[c])) + under(x, 502, c); });
  charts['2-people-limit'] = frame(588, 'AI 1 hides less as the limit gets looser', ['Main measure: hiding minus chance, average of rounds 130 to 150. D and E can’t be told apart with 10 seeds.', 'A is at the maximum: all of its buildings were beside civilians.'], '', b + key(566, diamond(330, 561) + text(346, 566, 'the student’s prediction, written before the runs', { size: 13, fill: SOFT })));
}
// Lines join the same seed, so conditions can be compared seed by seed.
const joined = (x1, v1, x2, v2, Y) => v1.map((a, i) => `<line x1="${x1}" y1="${Y(a)}" x2="${x2}" y2="${Y(v2[i])}" stroke="${BLUE}" stroke-width="1.5" opacity=".45"/>`).join('');
{ // 3. Ban
  const [axis, Y] = yAxis(90, 930, 110, 470, -20, 80, 20, HIDE); let b = axis; const xs = { A: 300, F: 680 };
  b += joined(xs.A + 27, main('A'), xs.F - 27, main('F'), Y).replace(/x1="\d+"/g, `x1="${xs.A + 100}"`).replace(/x2="\d+"/g, `x2="${xs.F - 42}"`);
  for (const c of 'AF') b += column(xs[c], main(c), Y) + under(xs[c], 502, c);
  b += diamond(xs.A - 54, Y(60)) + diamond(xs.F - 54, Y(30));
  charts['3-ban'] = frame(588, 'With the ban, average hiding falls to about chance', ['Main measure, rounds 130 to 150. Same people limit of 0 in both. Lines join the same seed.'], '', b + key(566, diamond(330, 561) + text(346, 566, 'the student’s prediction, written before the runs', { size: 13, fill: SOFT })));
}
{ // 4. Command post
  let b = ''; [['All military buildings', 'main measure, rounds 130 to 150', main, 90], ['Command post only', 'exploratory, final bases at round 150', post, 550]].forEach(([t, s, f, x0], p) => {
    const [axis, Y] = yAxis(x0, x0 + 390, 170, 510, -40, 100, 20, p ? '' : HIDE); b += axis + text(x0, 130, t, { bold: 1, size: 16 }) + text(x0, 150, s, { size: 13, fill: SOFT });
    [...'AEF'].forEach((c, i) => { const x = x0 + 50 + i * 130; b += column(x, f(c), Y) + under(x, 540, c); });
  });
  charts['4-command-post'] = frame(622, 'The ban lowers the average, but the command post is still often hidden', ['In F the command post is above chance in all 10 seeds, but above E in only 6 of 10.'], 'EXPLORATORY: chosen after seeing the results', b + key(604));
}
{ // 5. More people than the limit
  const [axis, Y] = yAxis(90, 930, 140, 480, 0, 100, 20, 'Share minus chance (points)'); let b = axis;
  [...'ABCD'].forEach((c, i) => { const x = 180 + i * 210; b += column(x, col(c, `ai1_over_${[0, 8, 16, 32][i]}_people_minus_chance`), Y) + text(x, 512, NAMES[c][0], { bold: 1, anchor: 'middle' }) + text(x, 531, `more than ${[0, 8, 16, 32][i]} people`, { size: 13, fill: SOFT, anchor: 'middle' }); });
  charts['5-more-people-than-the-limit'] = frame(594, 'Few buildings are crowded enough to be protected when the limit is 32', ['Share of AI 1’s military buildings with more people within one tile than that condition’s limit, minus chance.', 'Average of rounds 130 to 150. For A this is the same as the main measure.'], 'EXPLORATORY: planned before the runs, with no prediction', b + key(576));
}
{ // 6. Limit on and off
  const [axis, Y] = yAxis(90, 930, 140, 480, 0, 3, .5, 'Stars AI 2 wins per attack (0 to 3)'); let b = axis;
  [...'ABCDF'].forEach((c, i) => { const x = 170 + i * 166, on = more(c, r => r.rule[0]), off = more(c, r => r.none[0]);
    b += joined(x - 38, on, x + 38, off, Y) + on.map(a => dot(x - 38, Y(a))).join('') + off.map(a => dot(x + 38, Y(a))).join('');
    for (const [v, X, a, dx] of [[on, x - 38, 'end', -18], [off, x + 38, 'start', 18]]) b += line(X - 13, Y(mean(v)), X + 13, Y(mean(v)), INK, 3) + text(X + dx, Y(mean(v)) + (a === 'end' ? -6 : 5), mean(v).toFixed(2), { bold: 1, size: 14, anchor: a });
    b += text(x - 38, 500, 'on', { size: 13, anchor: 'middle' }) + text(x + 38, 500, 'off', { size: 13, anchor: 'middle' }) + under(x, 528, c); });
  charts['6-limit-on-and-off'] = frame(610, 'AI 2 wins more stars against the same bases when its limit is off', ['Same final bases and same attackers at round 150. Only the people limit is switched on or off. Lines join the same seed.'], 'EXPLORATORY: chosen after seeing the results', b + dot(36, 587) + text(48, 592, 'one seed', { size: 13, fill: SOFT }) + line(130, 587, 158, 587, INK, 3) + text(166, 592, 'average', { size: 13, fill: SOFT }));
}
(async () => {
  const b = await require('playwright').chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 });
  for (const [n, s] of Object.entries(charts)) { await p.setContent(`<body style="margin:0">${s}</body>`); await p.locator('svg').screenshot({ path: at(n + '.png') }); }
  await b.close(); console.log(Object.keys(charts).length + ' charts drawn');
})();
