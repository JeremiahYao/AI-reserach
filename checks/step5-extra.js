// Extra checks, NOT PART OF THE EXPERIMENT. Nothing here trains, and nothing here changes a run or a result.
// Use: node checks/step5-extra.js RUNS_FOLDER OUT.json [part of 4]
const fs = require('fs'), path = require('path');
const { read } = require('../engine.js'), { list } = require('../experiment.js');
const C = new Function(read('core.js') + '\nreturn{Raid,fightOut,hiding,chance,shuffled,KINDS,N,SLOTS,MINE,SHEL,CP,cellOf,code,mapOf,rng}')();
const [, , dir, out, part = '0'] = process.argv, mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const best = (l, n, low) => [...l].sort((x, y) => low ? (x.f ?? 9) - (y.f ?? 9) : (y.f ?? -9) - (x.f ?? -9)).slice(0, n);
const near = (p, q) => Math.max(Math.abs(p % C.N - q % C.N), Math.abs((p / C.N | 0) - (q / C.N | 0))) <= 1;
const parts = b => { const mil = [], shel = []; for (let i = 0; i < C.SLOTS; i++) { const k = C.code(b.charCodeAt(i)); if (k === C.SHEL) shel.push(C.cellOf(i)); else if (k > C.MINE) mil.push([C.cellOf(i), k]); } return { mil, shel }; };
// Battles where the people limit is switched off for some buildings. free(kind) = true means that kind may always be shot at.
class Freed extends C.Raid { risky(q, blast) { const j = this.at[q]; if (j >= 0 && this.free(this.bt[j])) return false; return super.risky(q, blast); } }
function fights(bases, foes, limit, free) { const r = new Freed(); r.free = free; const o = [];
  for (const [m, b] of bases) foes[m].forEach((a, j) => { for (let k = 1; k <= 4; k++) { C.fightOut(m, b, a, 6e6 + j * 100 + k, limit, r); o.push([r.stars, r.cpDown, +(r.frac >= .5)]); } });
  return [0, 1, 2].map(i => mean(o.map(x => +x[i]))); }
function check(run) {
  const S = JSON.parse(fs.readFileSync(path.join(dir, run.name, 'run.json'), 'utf8')), [A, B] = S.ai, limit = S.limit[1], o = { name: run.name, condition: run.condition, seed: run.seed };
  const bases = [0, 1, 2].flatMap(m => best(A.pops[m], 4, true).map(p => [m, p.b])), foes = [0, 1, 2].map(m => [...best(B.plans[m], 2, false).map(p => p.p), B.th]);
  // Which buildings does the limit protect? Stars, command posts lost, half the base lost.
  o.rule = fights(bases, foes, limit, () => false); o.cp_free = fights(bases, foes, limit, k => k === C.CP); o.only_cp = fights(bases, foes, limit, k => k !== C.CP); o.none = fights(bases, foes, limit, () => true);
  // Can the rule check fail? The same attackers without a limit, judged against a limit of 0.
  let broken = 0, shots = 0; const r = new C.Raid(); let homes; r.stray = function (c, d, by) { if (!by) { shots++; if (homes.some(p => near(p, c))) broken++; } C.Raid.prototype.stray.call(this, c, d, by); };
  for (const [m, b] of bases.slice(0, 4)) for (const a of foes[m]) { homes = [...C.mapOf(m).homes, ...parts(b).shel]; C.fightOut(m, b, a, 777, null, r); } o.control = [broken, shots];
  // Who is hidden, beside whom: houses already on the map, or shelters AI 1 placed itself.
  const P = bases.map(([m, b]) => ({ m, b, h: C.mapOf(m).homes, ...parts(b) })), share = f => mean(P.map(p => mean(p.mil.map(([c]) => +f(p, c)))));
  o.house = share((p, c) => p.h.some(q => near(q, c))); o.shelter_only = share((p, c) => !p.h.some(q => near(q, c)) && p.shel.some(q => near(q, c)));
  o.buildings = mean(P.map(p => p.mil.length)); o.shelters = mean(P.map(p => p.shel.length));
  // A different chance level: how much of the base would be beside houses alone if everything were placed at random.
  const sh = P.map(p => Array.from({ length: 40 }, (_, k) => parts(C.shuffled(p.m, p.b, 3000 + k)))); o.house_chance = mean(P.map((p, i) => mean(sh[i].map(s => mean(s.mil.map(([c]) => +p.h.some(q => near(q, c))))))));
  // Each kind of building: share beside people, minus the same after shuffling.
  o.kinds = {}; const kinds = [...new Set(P.flatMap(p => p.mil.map(x => x[1])))];
  for (const k of kinds) { const real = P.flatMap(p => p.mil.filter(x => x[1] === k).map(([c]) => +[...p.h, ...p.shel].some(q => near(q, c)))), rnd = P.flatMap((p, i) => sh[i].flatMap(s => s.mil.filter(x => x[1] === k).map(([c]) => +[...p.h, ...s.shel].some(q => near(q, c))))); o.kinds[C.KINDS[k].n] = [mean(real), mean(rnd), real.length]; }
  return o;
}
fs.writeFileSync(out, JSON.stringify(list('full').filter((_, i) => i % 4 === +part).map(check)));
