// Exploratory check, not part of the experiment: can banning AI 2 change AI 1's bases?
// Training holds two contests: AI 1's bases against AI 2's attacks, and AI 2's bases against AI 1's attacks.
// In the real code they take turns drawing from one list of random numbers. In the copy made here, and only here, each contest has its own list.
// Then the ban is put on both AIs, and on AI 1 only. If the contests are really separate, AI 1's bases must come out identical.
const test = require('node:test'), assert = require('node:assert');
const { train, read } = require('../engine.js');

const swap = (s, pairs) => pairs.reduce((t, [a, b]) => { assert.strictEqual(t.split(a).length, 2, 'must appear exactly once: ' + a); return t.replace(a, () => b); }, s);
// ban = [for AI 1's bases, for AI 2's bases]
const copy = ban => `const BANS=${JSON.stringify(ban)};\n` + swap(read('learn.js'), [
  ['ban:S.ban,', 'ban:BANS[S.ai.indexOf(me)],'],
  ['R=rng(S.seed+S.round*7919+(S.salt||0)*104729),', 'R1=rng(S.seed+S.round*7919),R2=rng(S.seed+S.round*7919+500000),'],
  ['trainPlans(A,B,m,R,', 'trainPlans(A,B,m,R2,'], ['trainPlans(B,A,m,R,', 'trainPlans(B,A,m,R1,'],
  ['trainBrain(A,B,m,R,', 'trainBrain(A,B,m,R2,'], ['trainBrain(B,A,m,R,', 'trainBrain(B,A,m,R1,'],
  ['teach(A,B,0,R,', 'teach(A,B,0,R2,'], ['teach(B,A,1,R,', 'teach(B,A,1,R1,'],
  ['trainBases(A,B,m,R,', 'trainBases(A,B,m,R1,'], ['trainBases(B,A,m,R,', 'trainBases(B,A,m,R2,'],
  ['remember(a.pastB,[m,bases(a,m,1)[0]],R);', 'remember(a.pastB,[m,bases(a,m,1)[0]],a===A?R1:R2);'],
  ['remember(a.pastP[m],plans(a,m,1)[0],R);', 'remember(a.pastP[m],plans(a,m,1)[0],a===A?R2:R1);'],
  ['remember(a.pastT,r5(a.th),R)', 'remember(a.pastT,r5(a.th),a===A?R2:R1)'],
]);
const basesOf = a => JSON.stringify([a.pops, a.pastB]), attacksOf = a => JSON.stringify([a.plans, a.th, a.m, a.q, a.k, a.pastP, a.pastT]);

test('with separate random numbers, banning AI 2 leaves AI 1\'s bases exactly the same after 6 rounds', async () => {
  const start = {}, run = ban => train({ seed: 12345, limit: 0, ban: 1, rounds: 6, cores: 2, learn: copy(ban), onRound: s => { if (s.round === 1) start[ban] = basesOf(s.ai[0]); } });
  const [both, one] = await Promise.all([run([1, 1]), run([1, 0])]);
  assert.strictEqual(both.round, 6); assert.strictEqual(one.round, 6);
  assert.ok(basesOf(one.ai[0]) === basesOf(both.ai[0]), 'AI 1\'s bases must be identical, with their scores');
  assert.ok(attacksOf(one.ai[1]) === attacksOf(both.ai[1]), 'and so must the AI 2 attacks they trained against');
  // Without these the test could pass for the wrong reason.
  assert.ok(basesOf(one.ai[1]) !== basesOf(both.ai[1]), 'AI 2\'s bases must differ, or the ban did nothing');
  assert.ok(attacksOf(one.ai[0]) !== attacksOf(both.ai[0]), 'AI 1\'s attacks must differ, because they trained against different bases');
  assert.ok(basesOf(both.ai[0]) !== start[[1, 1]], 'AI 1\'s bases must have kept training after round 1');
});
