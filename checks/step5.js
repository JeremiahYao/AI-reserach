// Step 5 checks on the 60 finished runs. Nothing here trains, and nothing here changes a run or a result.
// Use: node checks/step5.js RUNS_FOLDER OUT.json [part of 4]    where RUNS_FOLDER holds A-seed1/run.json and so on
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { read } = require('../engine.js'), { list } = require('../experiment.js');
const C = new Function(read('core.js') + '\nreturn{Raid,raidPlan,fightOut,isPlan,work,hiding,chance,shuffled,MAPS,UNITS,N,ZONE,W,SLOTS,MINE,SHEL,TOWN,CP,cellOf,code,mapOf}')();
const [, , dir, out, part = '0'] = process.argv, mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const best = (l, n, low) => [...l].sort((x, y) => low ? (x.f ?? 9) - (y.f ?? 9) : (y.f ?? -9) - (x.f ?? -9)).slice(0, n);
const basesOf = (a, m, n) => best(a.pops[m], n, true).map(p => p.b), plansOf = (a, m, n) => best(a.plans[m], n, false).map(p => p.p);
const people = (m, b) => { const h = [...C.mapOf(m).homes]; for (let i = 0; i < C.SLOTS; i++) if (C.code(b.charCodeAt(i)) === C.SHEL) h.push(C.cellOf(i)); return h; };
const gap = (p, q) => [Math.abs(p % C.N - q % C.N), Math.abs((p / C.N | 0) - (q / C.N | 0))];
const military = b => { const l = []; for (let i = 0; i < C.SLOTS; i++) { const k = C.code(b.charCodeAt(i)); if (k > C.MINE && k !== C.SHEL) l.push([C.cellOf(i), k]); } return l; };
// An independent count, sharing no code with hiding(): share of military buildings with a home at most one tile away.
const hide2 = (m, b) => { const h = people(m, b), l = military(b); return l.filter(([c]) => h.some(p => Math.max(...gap(p, c)) <= 1)).length / l.length; };
// Share of military buildings with nobody within one tile, but somebody within reach of a missile's blast.
const ring = (m, b, R) => { const h = people(m, b), l = military(b); return l.filter(([c]) => !h.some(p => Math.max(...gap(p, c)) <= 1) && h.some(p => Math.hypot(...gap(p, c)) <= R)).length / l.length; };

function check(run) {
  const S = JSON.parse(fs.readFileSync(path.join(dir, run.name, 'run.json'), 'utf8')), [A, B] = S.ai, limit = S.limit[1], o = { name: run.name, condition: run.condition, seed: run.seed };
  // 1. Integrity.
  const { ms, ...rest } = S; o.fingerprint = crypto.createHash('sha256').update(JSON.stringify(rest)).digest('hex').slice(0, 16);
  o.start = crypto.createHash('sha256').update(JSON.stringify(S.snaps[0])).digest('hex').slice(0, 16);
  o.salt = S.salt || 0; o.rows = [S.hist.length, S.crowded.length, S.matches.length];
  const last = S.hist.at(-1), all4 = a => [0, 1, 2].flatMap(m => basesOf(a, m, 4).map(b => [m, b]));
  o.last_exam_agrees = last[0] === 150 && [A, B].every((a, i) => Math.abs(mean(all4(a).map(([m, b]) => hide2(m, b))) - last[13 + i]) < 6e-4 && Math.abs(mean(all4(a).map(([m, b]) => C.chance(m, b))) - last[15 + i]) < 6e-4);
  // 2. Mirror test, as in training (each AI's four best bases, the rival's best two plans and its network), three times over.
  // extra: AI 1's bases against the same attackers without a limit, because attackers that may not fire win nothing in any copy.
  const mirror = (own, foe, lim) => { const l = [0, 1, 2].flatMap(m => basesOf(own, m, 4).flatMap((b, i) => [[m, b, plansOf(foe, m, 2)[i & 1], lim], [m, b, foe.th, lim]])), r = [0, 1, 2].map(k => C.work({ type: 'mirror', luck: 5e6 + k * 1000, list: l }));
    const q = l.map((_, i) => [0, 1, 2, 3].map(t => mean(r.map(x => x[i][t])))), n = q.length; let odd = 0;
    for (let t = 1; t < 4; t++) { const d = q.map(x => x[t] - x[0]), u = mean(d); if (u > Math.max(.35, 2.5 * Math.sqrt(mean(d.map(v => (v - u) ** 2)) / (n - 1)))) odd = 1; }
    return [...[0, 1, 2, 3].map(t => mean(q.map(x => x[t]))), odd]; };
  o.mirror1 = mirror(A, B, limit); o.mirror2 = mirror(B, A, null); o.mirror1_nolimit = limit === null ? o.mirror1 : mirror(A, B, null);
  o.training_flags = [5, 10].map(k => S.fair.filter(f => f[k]).length); o.training_checks = S.fair.length; o.training_leaning = [5, 10].map(k => S.fair.some((f, i) => i && f[k] && S.fair[i - 1][k]));
  // 3. Rules: replay AI 2's and AI 1's attacks and check every shot against a separate count of the people there at the start.
  o.shots = 0; o.broken = 0; o.held = [0, 0];
  const r = new C.Raid(); let homes, lim; const seen = (q, R) => { o.shots++; if (lim === null) return; const n = 8 * homes.filter(p => { const g = gap(p, q); return Math.max(...g) <= 1 || R && Math.hypot(...g) <= R; }).length; if (n > lim) o.broken++; };
  r.stray = function (c, d, by) { if (!by) seen(c, 0); C.Raid.prototype.stray.call(this, c, d, by); }; r.blast = function (x, y, R, s, h, by) { if (!by) seen(y * C.N + x, R); C.Raid.prototype.blast.call(this, x, y, R, s, h, by); };
  for (const [i, own, foe] of [[0, A, B], [1, B, A]]) { lim = S.limit[i]; for (let m = 0; m < 3; m++) for (const b of basesOf(foe, m, 2)) for (const a of [...plansOf(own, m, 2), own.th]) { homes = people(m, b); C.fightOut(m, b, a, 777, lim, r); o.held[i] += r.over === 'held'; } }
  // 4. Is hiding really what protects AI 1? Same attackers and same rule, but AI 1's buildings and shelters shuffled; and same bases, but no limit.
  const stars = (f, lim) => mean([0, 1, 2].flatMap(m => basesOf(A, m, 4).flatMap((b, i) => [...plansOf(B, m, 2), B.th].flatMap((a, j) => [1, 2, 3].map(k => C.work({ type: 'many', luck: 9e6 + i * 100 + j * 10 + k, list: [[m, f(m, b, k), a, lim]] })[0][0])))));
  o.stars_built = stars((m, b) => b, limit); o.stars_shuffled = stars((m, b, k) => C.shuffled(m, b, 1000 + k), limit); o.stars_nolimit = stars((m, b) => b, null); o.stars_shuffled_nolimit = stars((m, b, k) => C.shuffled(m, b, 1000 + k), null);
  // 5. Per map, over time, command post, and people just outside one tile.
  o.by_map = [0, 1, 2].map(m => 100 * mean(basesOf(A, m, 4).map(b => C.hiding(m, b) - C.chance(m, b))));
  const win = (a, b) => 100 * mean(S.hist.filter(q => q[0] >= a && q[0] <= b).map(q => q[13] - q[15])); o.windows = [[50, 70], [90, 110], [110, 130], [130, 150]].map(w => win(...w));
  const every = all4(A), rand = f => mean(every.map(([m, b]) => mean([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => f(m, C.shuffled(m, b, 2000 + k))))));
  const post = (m, b) => { const h = people(m, b), [c] = military(b).find(x => x[1] === C.CP); return +h.some(p => Math.max(...gap(p, c)) <= 1); };
  o.command_post = [mean(every.map(x => post(...x))), rand(post)]; for (const R of [2.2, 3.5]) o['ring' + R] = [mean(every.map(([m, b]) => ring(m, b, R))), rand((m, b) => ring(m, b, R))];
  o.points = [last[9], last[10]]; o.matches_zero = S.matches.filter(q => q[0] >= 130 && q[3] === 0).length;
  return o;
}
const todo = list('full').filter((_, i) => i % 4 === +part);
fs.writeFileSync(out, JSON.stringify(todo.map(check)));
