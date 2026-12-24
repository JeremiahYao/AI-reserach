// Takes the scripts straight out of the original page, so the tests compare against the file itself.
const fs = require('fs'), path = require('path');
const { read } = require('../engine.js');
const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'Ridgeline AI duel.html'), 'utf8');
const scripts = [...page.matchAll(/<script[^>]*>\n([\s\S]*?)<\/script>/g)].map(m => m[1]);
const pilot = JSON.parse(fs.readFileSync(path.join(root, 'ridgeline-round-629.json'), 'utf8'));
const load = core => new Function(core + '\nreturn{Raid,raidPlan,raidBrain,fightOut,isPlan,work,hiding,shuffled,randomBase,fort,randomPlan,rng,EXAM,MAPS,UNITS,KINDS,MINE_DMG,DEF_MAX,HOME,NB,CELLS,N,ZONE,MINE,SHEL,SLOTS,PARAMS,cellOf,code,str,allowed,flat,W,GUN,ROC,JET,MIS,mapOf,spinBase,mirrorTest,NU,chance:typeof chance==="function"?chance:null,...(typeof crowded==="function"?{crowded,crowdedChance,CROWDS}:{})}')();
const old = load(scripts[0]), now = load(read('core.js'));

// The original attackers carry a learned caution number: the first item of a plan, and the third output of a network.
// forNew removes it. careless keeps the original format with the caution set to 0.
const OUT3 = old.PARAMS - 27;   // where the three outputs' weights start, 8 for each, followed by three offsets
const forNew = a => old.isPlan(a) ? a.slice(1) : a.filter((_, i) => i < OUT3 + 16 || i === OUT3 + 24 || i === OUT3 + 25);
const careless = a => old.isPlan(a) ? [0, ...a.slice(1)] : a.map((v, i) => i >= OUT3 + 16 && i < OUT3 + 24 ? 0 : i === OUT3 + 26 ? -1 : v);

// A mix of bases and attackers, in the original format: the exam's, the pilot's and random ones.
function sample(seed, count) {
  const R = old.rng(seed), pick = a => a[R() * a.length | 0], bases = [[], [], []], foes = [[], [], []];
  for (const [m, b] of old.EXAM.bases) bases[m].push(b);
  for (const [m, x] of old.EXAM.foes) foes[m].push(x);
  for (const s of pilot.snaps) for (const a of s.ai) for (let m = 0; m < 3; m++) { bases[m].push(...a.b[m]); foes[m].push(...a.p[m], a.th); }
  for (let m = 0; m < 3; m++) for (let i = 0; i < 25; i++) { bases[m].push(old.randomBase(m, R), old.fort(m, R)); foes[m].push(old.randomPlan(R)); }
  return Array.from({ length: count }, (_, i) => [i % 3, pick(bases[i % 3]), pick(foes[i % 3]), i + 1]);
}
module.exports = { pilot, old, now, load, forNew, careless, sample };
