const test = require('node:test'), assert = require('node:assert');
const { build } = require('../build.js');
const { page } = require('./original.js');

test('the rebuilt page differs from the original only in the "beside" and "chance" lines', () => {
  const a = page.split('\n'), b = build().split('\n');
  const gone = a.filter(l => !b.includes(l)).map(l => l.slice(0, 40)), added = b.filter(l => !a.includes(l)).map(l => l.slice(0, 40));
  assert.deepStrictEqual(gone, [
    "// Share of a base's shelters that stand", 'function shielding(b){const s=[],w=[];fo',
    '// The same base with its shelters scatt', 'function scatter(m,s,seed){const R=rng(s',
    'const hideRow=l=>[...l.map(a=>mean(a.fla']);
  assert.deepStrictEqual(added, [
    '// BESIDE means within one tile, diagona',
    '// CHANCE is the average hiding over 200', 'const SHUFFLES=200;', 'function chance(m,b){let s=0;for(let k=1',
    'const hideRow=l=>[...l.map(a=>mean(a.fla']);
  // Everything else must be in the same order.
  assert.deepStrictEqual(a.filter(l => b.includes(l)), b.filter(l => a.includes(l)));
});
