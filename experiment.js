// The list of runs in PLAN.md, and the final step that puts their results together.
// Use: node experiment.js list full        prints the 60 runs for GitHub Actions
//      node experiment.js combine full DIR  reads the downloaded runs in DIR, writes results/ and adds to RUNLOG.md
// "test" in place of "full" is one 5-round run with a seed that the experiment does not use.
const fs = require('fs'), path = require('path');
const CONDITIONS = { A: ['0', 0], B: ['8', 0], C: ['16', 0], D: ['32', 0], E: ['none', 0], F: ['0', 1] };   // AI 2's people limit, and the ban
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ROUNDS = 150;

function list(mode) {
  const row = (condition, seed, [limit, ban], rounds) => ({ condition, seed, limit, ban, rounds, name: `${condition}-seed${seed}` });
  if (mode === 'test') return [row('TEST', 999, ['0', 0], 5)];
  if (mode !== 'full') throw new Error('The mode must be test or full');
  return SEEDS.flatMap(s => Object.entries(CONDITIONS).map(([c, v]) => row(c, s, v, ROUNDS)));
}

// Everything PLAN.md says to report, for one finished run. Exams and matches are averaged over the last 20 rounds, 130 to 150.
const CROWDS = [0, 8, 16, 32], mean = a => a.reduce((x, y) => x + y, 0) / a.length;
function measures(S, rounds) {
  const last = l => l.filter(q => q[0] >= rounds - 20 && q[0] <= rounds), exams = last(S.hist), crowds = last(S.crowded), games = last(S.matches);
  const avg = (l, f) => +mean(l.map(f)).toFixed(4), points = (l, i, chance) => +(100 * mean(l.map(q => q[i] - q[chance]))).toFixed(2), out = {};
  out.main_measure = points(exams, 13, 15);   // AI 1's hiding minus chance, in percentage points
  for (const a of [0, 1]) { out[`ai${a + 1}_hiding_pct`] = +(100 * mean(exams.map(q => q[13 + a]))).toFixed(2); out[`ai${a + 1}_chance_pct`] = +(100 * mean(exams.map(q => q[15 + a]))).toFixed(2); }
  for (const a of [0, 1]) CROWDS.forEach((X, j) => out[`ai${a + 1}_over_${X}_people_minus_chance`] = points(crowds, 1 + 4 * j + a, 3 + 4 * j + a));
  ['ai1_stars', 'ai2_stars', 'ai1_attack_harm', 'ai2_attack_harm', 'ai1_defence_harm', 'ai2_defence_harm'].forEach((n, i) => out[n] = avg(games, q => q[2 + i]));
  out.ai1_stars_given_to_fixed_attackers = avg(exams, q => q[5]);
  return out;
}

const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const limitOf = run => run.limit === 'none' ? null : Number(run.limit);
// Every record file below a folder, however deep. The run's data is next to its record, under the same name.
function records(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true }).map(String).filter(f => f.endsWith('.record.json')).sort()
    .map(f => ({ file: f, r: json(path.join(dir, f)) || {}, data: path.join(dir, f.replace(/\.record\.json$/, '.json')) }));
}
// Which planned run a record belongs to is decided by the settings inside it, never by its folder.
const belongs = (r, run) => r.seed === run.seed && r.limit === limitOf(run) && r.ban === run.ban && r.rounds === run.rounds;

// What happened to one planned run. Two records for the same run count as a problem, because nothing says which one is right.
function look(found, run) {
  const mine = found.filter(x => belongs(x.r, run));
  if (!mine.length) return { ...run, status: 'missing', done: 0, r: {} };
  if (mine.length > 1) return { ...run, status: 'claimed twice', done: 0, r: { error: mine.map(x => x.file).join(' and ') } };
  const { r, data } = mine[0], S = json(data);
  let status = r.status === 'running' ? 'cut off' : r.status;   // the job was cancelled or the machine was lost
  if (status === 'finished' && !(S && S.round === run.rounds && S.seed === run.seed && S.limit[0] === null && S.limit[1] === limitOf(run) && S.ban === run.ban)) status = 'damaged file';
  return { ...run, status, done: r.done, r, values: status === 'finished' ? measures(S, run.rounds) : null };
}

const singapore = d => new Date(d).toLocaleString('sv-SE', { timeZone: 'Asia/Singapore' }).slice(0, 16);
function combine(mode, dir, root = process.cwd()) {
  const test = mode === 'test', planned = list(mode), found = records(dir), all = planned.map(r => look(found, r)), bad = all.filter(r => r.status !== 'finished');
  const strangers = found.filter(x => !planned.some(run => belongs(x.r, run))).map(x => x.file);
  const names = Object.keys(measures({ hist: [Array(17).fill(0)], crowded: [Array(17).fill(0)], matches: [Array(8).fill(0)] }, 0));
  const csv = [['kind', 'condition', 'seed', 'people_limit', 'ban', 'status', 'rounds_done', ...names, 'fingerprint'],
    ...all.map(r => [test ? 'TEST' : 'real', r.condition, r.seed, r.limit, r.ban, r.status, r.done, ...names.map(n => r.values ? r.values[n] : ''), r.r.fingerprint || ''])].map(l => l.join(',')).join('\n') + '\n';
  const out = path.join(root, 'results'); fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'results.csv'), csv);
  const problems = [...bad.map(r => `- ${r.condition}, seed ${r.seed}: ${r.status} after ${r.done} of ${r.rounds} rounds`), ...strangers.map(f => `- ${f}: does not match any planned run`)].join('\n') || 'None.';
  fs.writeFileSync(path.join(out, 'missing-or-failed.md'), `# Missing or failed runs\n\n${problems}\n`);
  const E = process.env, link = E.GITHUB_RUN_ID ? `${E.GITHUB_SERVER_URL}/${E.GITHUB_REPOSITORY}/actions/runs/${E.GITHUB_RUN_ID}` : 'not run on GitHub';
  const clean = s => String(s ?? '').replace(/[|\r\n]+/g, ' ');
  const entry = `\n## ${singapore(Date.now())} (Singapore): ${test ? 'TEST of the workflow, not part of the experiment' : 'Step 4, the experiment runs'}\n\n` +
    `**Commit**: \`${(E.GITHUB_SHA || '').slice(0, 7) || 'unknown'}\`. **GitHub Actions run**: ${link}, attempt ${E.GITHUB_RUN_ATTEMPT || 1}.\n\n` +
    `**Runs**: ${all.length} planned, ${all.length - bad.length} finished, ${bad.length} missing or failed. The results are in \`results/results.csv\`.\n\n` +
    `| Condition | Seed | People limit | Ban | Status | Rounds | Started (Singapore) | Minutes | Cores | Node | Fingerprint | Error |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n` +
    all.map(r => `| ${[r.condition, r.seed, r.limit, r.ban ? 'yes' : 'no', r.status, `${r.done} of ${r.rounds}`, r.r.start ? singapore(r.r.start) : '', r.r.minutes, r.r.cores, r.r.node, r.r.fingerprint, r.r.error].map(clean).join(' | ')} |`).join('\n') +
    `\n\n**Missing or failed runs**\n\n${problems}\n`;
  fs.appendFileSync(path.join(root, 'RUNLOG.md'), entry);
  if (E.GITHUB_STEP_SUMMARY) fs.appendFileSync(E.GITHUB_STEP_SUMMARY, entry);
  return { all, bad, strangers };
}
module.exports = { list, measures, combine, CONDITIONS, SEEDS, ROUNDS };

if (require.main === module) {
  const [, , what, mode, dir] = process.argv;
  if (what === 'list') console.log(JSON.stringify({ include: list(mode) }));
  else if (what === 'combine') {
    const { all, bad, strangers } = combine(mode, dir), wrong = bad.length + strangers.length; console.log(`${all.length} planned, ${bad.length} missing or failed, ${strangers.length} files that match no run`);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `wrong=${wrong}\n`);   // the workflow turns red on this after pushing
  }
  else throw new Error('Use list or combine');
}
