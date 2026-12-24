// Takes the scripts straight out of the original page, so the tests compare against the file itself.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'Ridgeline AI duel.html'), 'utf8');
const scripts = [...page.matchAll(/<script[^>]*>\n([\s\S]*?)<\/script>/g)].map(m => m[1]);
const pilot = JSON.parse(fs.readFileSync(path.join(root, 'ridgeline-round-629.json'), 'utf8'));
const load = core => new Function(core + '\nreturn{Raid,raidPlan,raidBrain,fightOut,isPlan,work,hiding,shuffled,randomBase,fort,randomPlan,mutate,mutatePlan,rng,EXAM,MAPS,NB,CELLS,N,KINDS,MINE,SHEL,SLOTS,cellOf,code,str,place,allowed,flat,think,SPREAD,TOWN,W,chance:typeof chance==="function"?chance:null}')();
module.exports = { page, core: scripts[0], learn: scripts[1], pilot, load };
