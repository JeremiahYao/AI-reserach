const test = require('node:test'), assert = require('node:assert');
const { build } = require('../build.js');
const { read } = require('../engine.js');
const { old, now, forNew } = require('./original.js');

test('the page is built from the same scripts the runner uses', () => {
  const page = build();
  assert.ok(page.includes(read('core.js')) && page.includes(read('learn.js')) && !page.includes('@@'));
});

test('unit numbers, defence numbers, maps and exam bases are the same as in the original page', () => {
  for (const k of ['UNITS', 'KINDS', 'MINE_DMG', 'DEF_MAX', 'HOME', 'MAPS']) assert.deepStrictEqual(String(JSON.stringify(now[k])), String(JSON.stringify(old[k])), k);
  assert.deepStrictEqual(now.EXAM.bases, old.EXAM.bases);
  assert.deepStrictEqual(now.EXAM.foes, old.EXAM.foes.map(([m, a]) => [m, forNew(a)]));   // only the caution is gone
});
