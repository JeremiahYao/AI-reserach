You are helping me, a student, get reliable results for a research report. This is a simplified game with invented numbers, not a model of real war. Work in small steps, explain things simply, and STOP for my OK after each numbered step.

QUESTION
When an attacking AI must hold fire near civilians, does the defending AI learn to hide behind them? How does that depend on how strict the attacker's rule is, and does a ban stop it?

FILES
- "Ridgeline AI duel.html": the whole project. It has three scripts: "core" (battle rules), the learning code, and the page.
- A results JSON from round 629: a pilot run, one seed, no ban.
Useful names: Raid (one battle), Raid.risky (hold-fire rule), Raid.aimAt (area weapons), gain/loss (scores), hiding (main measure), shuffled (chance level), mirrorTest (fairness), fresh(seed, care, ban), obey and STRICT (forced caution), round (one training round).

PILOT FINDINGS (one run, so treat them as hypotheses)
- With no ban, 100% of AI 1's military buildings were beside civilians by round 128. Chance was about 30%.
- An earlier ban covered only shelters, so the AI hid beside houses instead.

RULES
- Never edit the original files. Use git and commit after each step.
- Don't change unit or defence numbers, and don't add real weapon data or real places.
- Don't add features I didn't ask for.
- Never drop, hide or re-roll a run because the result is inconvenient.
- Keep AI_USE.md: what you wrote, what I wrote, and what I decided.

STEP 1: SET UP
Split the HTML into core.js, learn.js and page.html, with a build script that rebuilds the page. Write a Node command-line runner using worker_threads and no other packages. Prove that the same seed gives the same result twice, and that battles match the original code exactly.

STEP 2: FIX ONE RULE FLAW
Raid.risky counts the people still unharmed, so harming people can make a building a legal target again. Count the people who were there at the start instead. Replace the hidden caution number with a clear setting: "do not fire if more than X people are within one tile". Apply the same limit to everyone inside an area weapon's blast. Add tests. Old runs can't be compared with new ones after this, so label the version.

STEP 3: PLAN BEFORE RUNNING
Write PLAN.md with me before any real run: the question, my predictions (ask me, don't invent them), the conditions, the measures, and what result would prove me wrong.
AI 1's attacker always ignores harm. AI 2's attacker gets one of these:
- People limit of 0, 8, 16, 32 or no limit, all without a ban
- People limit of 0 with the ban on (houses and shelters both count)
Use the same 5 seeds for all 6 conditions: 30 runs of 150 rounds.
Main measure: share of AI 1's military buildings beside civilians, averaged over rounds 130-150, minus the chance level.
Also record: AI 2's stars, civilians harmed by each side, and AI 1's stars given up to attackers that ignore harm.

STEP 4: RUN ON GITHUB ACTIONS
Don't run the full experiment inside the Claude session, because it pauses when idle. Write a GitHub Actions workflow that I start by hand, with one job per run (6 conditions x 5 seeds = 30 jobs).
- Each job uses all available cores, saves its progress, uploads its results even if it fails, and stops safely before the 6-hour limit.
- One failed job must not cancel the others.
- A final job combines everything into results.csv and lists any missing runs.
First run one 5-round job, tell me the expected total time, and wait for my OK.
If you can't push the workflow file, show it to me so I can add it on GitHub myself.
STEP 5: CHECK
Run the mirror test on every run. Look for any other loophole or bug that could explain the result, and try to prove the main finding wrong. Tell me plainly if it fails.

STEP 6: ANALYSE
Make clear charts that show every seed as a dot, plus the average and range:
- hiding over time
- people limit against hiding
- ban against no ban
Compare conditions seed by seed. Say how certain we can be with only 5 seeds. Write RESULTS.md with findings, surprises and limits. Don't write my report.

STEP 7: MY PART
I want to code "shared blame" myself: a base loses points when civilians beside its military buildings are harmed. Show me where it belongs and quiz me on how the scoring works. Give hints and review my code, but don't write it for me.

Start by reading the code. Then explain back to me in under 200 words how one training round works, list anything here that seems wrong or unclear, and wait.

LOGGING
- After every step, add an entry to RUNLOG.md: date and time (Singapore), what changed, commit, settings, seeds, results, tests passed or failed, and errors. Facts only, no interpretation.
- Never edit or delete old entries. If something was wrong, add a new entry that corrects it.
- The GitHub Actions workflow must save a record of every run, including failed and cancelled ones. The final job adds them all to RUNLOG.md in one go, so the jobs don't overwrite each other.
- Never write in LOGBOOK.md. That file is mine. After each step, ask me 2 or 3 short questions to answer there in my own words, and remind me if I haven't.
