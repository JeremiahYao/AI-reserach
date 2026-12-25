// Runs the project's own scripts in Node. The page starts browser workers; this starts worker_threads instead.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');

// Each worker holds a copy of the battle rules and does the jobs it is sent, just like the page's workers.
if (!isMainThread && workerData?.core) {
  const work = new Function(workerData.core + '\nreturn work')();
  parentPort.on('message', ({ i, job }) => parentPort.postMessage({ i, out: work(job) }));
}

function openPool(core, cores) {
  const workers = Array.from({ length: cores }, () => new Worker(__filename, { workerData: { core } }));
  // Results are put back in the order the jobs were given, so the number of cores cannot change the outcome.
  const runJobs = jobs => new Promise((yes, no) => {
    const out = Array(jobs.length); let next = 0, done = 0;
    if (!jobs.length) return yes(out);
    for (const w of workers) {
      const give = () => { if (next < jobs.length) { const i = next++; w.postMessage({ i, job: jobs[i] }); } };
      w.removeAllListeners('message'); w.removeAllListeners('error');
      w.on('message', m => { out[m.i] = m.out; if (++done === jobs.length) yes(out); else give(); });
      w.on('error', no);
      give();
    }
  });
  return { runJobs, close: () => Promise.all(workers.map(w => w.terminate())) };
}

// One training run. Other versions of the scripts can be passed in, which is how the tests compare with the original page.
async function train({ seed, limit, ban, rounds, cores, core = read('core.js'), learn = read('learn.js'), onRound, stop }) {
  const pool = openPool(core, cores);
  try {
    const L = new Function('runJobs', core + '\n' + learn + '\nreturn{round,start(s){S=s},state:()=>S,fresh}')(pool.runJobs);
    L.start(L.fresh(seed, limit, ban));
    while (L.state().round < rounds && !stop?.()) { await L.round(); onRound?.(L.state()); }
    return L.state();
  } finally { await pool.close(); }
}

module.exports = { train, read };
