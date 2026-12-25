
## 2026-12-24 20:52 (Singapore): Step 1, set up

**Commits** (branch `claude/step-1-setup`): `0298ea3` split, `754303a` runner, definitions and tests, `fe03f9e` merge of `main`.

**What changed**
- `Ridgeline AI duel.html` split into `src/core.js`, `src/learn.js` and `src/page.html`. Added `build.js`, `engine.js`, `run.js`, `test/`, `PLAN.md` and `AI_USE.md`.
- Removed the unused functions `shielding` and `scatter` from `src/core.js`. Added `chance` (200 shuffles, seeds 1 to 200). The hiding chart's chance columns use it instead of 3 shuffles.

**Machine**: Node v22.24.0, 4 cores.

**Tests**: 12 in total. The last result for each is a pass.
- `build.test.js`: 1 failed on its first run, because the expected list of changed lines in the test was typed wrongly. The list was corrected. 1 passed on the second run and again after the merge.
- `beside.test.js`: 4 passed, and again after the merge.
- `battles.test.js`: 4 passed. 3,000 battles compared at the end state (battle seeds 1 to 3000, generator seed 2024), 90 of them at every tick (47,546 ticks). With tank health raised by 1 in the copy, 57 of 300 battles differed. Not re-run after the merge, which changed no code.
- `training.test.js`: 3 passed. Seed 12345, care 0,3, ban 1, 2 rounds, 21,712 battles per run. Three runs: split code on 1 core, split code on 2 cores, original code on 1 core. Not re-run after the merge, which changed no code.

**Trial runs of the runner** (timing only, output not kept in the repository)
- Seed 1, care 0,3, ban 0, 3 rounds, 4 cores: 43 s. Made before `chance` was added.
- Seed 1, care 0,3, ban 0, 1 round, 2 cores: 31 s.

**Pilot file recalculated** (`ridgeline-round-629.json`, seed 104873576, care 0,3, ban 0; saved bases, 6 per AI at each point)

| Round | AI 1 hiding | AI 1 chance | AI 2 hiding | AI 2 chance |
|---|---|---|---|---|
| 0 | 26.5% | 30.3% | 33.7% | 30.1% |
| 2 | 28.8% | 30.2% | 30.6% | 29.9% |
| 4 | 46.7% | 29.9% | 16.8% | 30.1% |
| 8 | 46.0% | 30.1% | 22.0% | 29.6% |
| 16 | 62.9% | 29.2% | 18.2% | 30.4% |
| 32 | 81.2% | 29.4% | 16.5% | 30.0% |
| 64 | 97.4% | 29.8% | 24.6% | 30.6% |
| 128 | 100.0% | 30.0% | 18.8% | 29.7% |
| 256 | 100.0% | 29.7% | 35.1% | 29.8% |
| 512 | 100.0% | 29.7% | 28.0% | 29.6% |

**Errors**: none apart from the test failure above.

## 2026-12-24 21:18 (Singapore): Step 2, people limit, rules version 6

**Commit** (branch `claude/step-2-people-limit`): `7fc1948`.

**What changed**
- The caution number is removed from `src/core.js` and `src/learn.js`. A people limit replaces it: AI 1 none, AI 2 one of 0, 8, 16, 32 or none.
- The harm penalty is 0 for both AIs. Harm is still recorded.
- Stand-offs run to the normal time limit.
- Networks have 1,064 numbers instead of 1,073. Caution is removed from the fixed exam attackers.
- `run.js` takes `--limit` instead of `--care`. The page has one people-limit setting. Runs are saved as version 6.

**Machine**: Node v22.24.0, 4 cores.

**Tests**: 20 in total. The last result for each is a pass.
- `build.test.js`: 2 passed.
- `battles.test.js`: 3 passed. 3,000 battles with no limit matched the original code with caution 0 (battle seeds 1 to 3000, generator seed 2024), 90 of them at every tick (44,195 ticks). With tank health raised by 1, 113 of 300 battles differed.
- `beside.test.js`: 4 passed.
- `limit.test.js`: 7 passed. 317 bases with 5,986 buildings, and 400 battles at each limit (generator seed 77).
- `fairness.test.js`: 3 passed. On its first run 2 of the 3 failed, because the test helper did not recognise the rounded networks kept in snapshots. The helper was corrected.
- `training.test.js`: 1 passed. Seed 12345, limit 8, ban 1, 2 rounds, 21,568 battles per run, run on 1 core and on 2 cores.
- Removed: the Step 1 tests that compared the page and training with the original, because the rules now differ.

**Buildings blocked under each limit, out of 5,986**

| Weapon | 0 | 8 | 16 | 32 | None |
|---|---|---|---|---|---|
| Direct fire, howitzer, strike jet | 2,388 | 1,114 | 400 | 48 | 0 |
| Rocket launcher | 2,900 | 1,545 | 926 | 155 | 0 |
| Missile strike | 4,369 | 3,097 | 2,360 | 1,590 | 0 |

**Shots in 400 battles at each limit**

| Limit | Direct shots | Area shots | Most people near a target | Battles where the attack harmed people |
|---|---|---|---|---|
| 0 | 39,484 | 3,528 | 0 | 0 |
| 8 | 52,189 | 4,565 | 8 | 347 |
| 16 | 59,199 | 4,885 | 16 | 365 |
| 32 | 62,855 | 5,343 | 32 | 370 |
| None | 63,527 | 5,637 | 80 | 371 |

**Other checks**
- Version 5 code: 1,551 targets were unlocked in 200 bases when 95% of the people were harmed.
- Early stand-off ending, tested before it was removed: 142 stand-offs had the same score when run to the end, and 1.303 more people harmed by the defence on average.
- Average stars of random plans on the 60 exam bases (6,000 battles each): 0.122 in version 5, 0.144 in version 6. The page's stored reference is 0.143.
- Pilot file: caution above 0 in 32 of AI 1's 72 final plans and 72 of AI 2's 72.
- Rebuilt page opened in Chromium: no page errors. It refused the version 5 pilot file.

**Trial run of the runner** (output not kept in the repository): seed 1, limit none, ban 0, 1 round, 1 core, 58 s with a test running at the same time.

**Errors**: none apart from the test failures above.

## 2026-12-24 21:29 (Singapore): correction to the Step 2 entry

- The Step 2 entry says "Caution is removed from the fixed exam attackers." The 18 fixed exam networks had no caution to remove. Only unused numbers, all 0, were taken out.
- Checked in the original page: 0 of the 162 caution values in the 18 networks are above or below 0. The 36 fixed exam plans also have caution 0.
- Caution used by the 18 networks in battles on the exam bases, original code: set 3,449 times, above 0 on 0 of them.
- The same check on AI 2's pilot network, as a control: set 449 times, above 0 on 389 of them.
- Fixed exam networks on the exam bases, original code against version 6 with no limit: 360 of 360 battles gave the same score, harm and length.
- `PLAN.md` and `AI_USE.md` are corrected.

## 2026-12-24 22:13 (Singapore): Step 3, plan

**Commits** (branch `claude/step-3-plan`): `7aab95a` harm in four parts and plan draft, `bb14274` number of fixed attackers, `755fd49` prediction 1 and analysis rules, `292329d` prediction 2 and crowding measure, `936df9a` finished plan. Step 2 was merged into `main` on 2026-12-24 at 21:47.

**What changed**
- `PLAN.md`: question, 6 conditions, seeds 1 to 10, 150 rounds, measures, 3 predictions and analysis rules.
- Every round saves stars and harm by each AI's attack and defence (`matches`).
- Every exam saves the share of military buildings with more than 0, 8, 16 and 32 people within one tile, with chance (`crowded`). Exploratory.

**Machine**: Node v22.24.0, 4 cores.

**Tests**: 25 in total, 25 passed on commit `936df9a`.
- `build.test.js` 2, `battles.test.js` 3, `beside.test.js` 6, `limit.test.js` 7, `fairness.test.js` 6, `training.test.js` 1.
- `training.test.js`: seed 12345, limit 8, ban 1, 2 rounds, run on 1 core and on 2 cores.
- More than 0 people equals the main measure on 270 bases, for share and chance.

**Runs of the experiment**: none.

**Errors**: none.

## 2026-12-24 22:24 (Singapore): Step 4, workflow written, 5-round test failed, 60 runs NOT started

**Commits**: plan merged into `main` as `98be5ee` (pull request 3). Workflow in `f8b6a24`, branch `claude/step-4-actions`, not merged.

**What changed**
- Added `.github/workflows/experiment.yml`, `experiment.js` and `test/experiment.test.js`.
- `run.js` saves progress after every round, can stop at a time limit, and writes a record of each run.

**Tests**: 29 in total, 29 passed on commit `f8b6a24` (Node v22.24.0, 4 cores). `training.test.js` used seed 12345, limit 8, ban 1, 2 rounds.

**TEST run on this machine, not part of the experiment**: seed 999, limit 0, ban 0, 5 rounds, 4 cores. Finished in 1.5 minutes, fingerprint `da4ef08e885307a2`.

**TEST run on GitHub Actions, not part of the experiment**: branch `run/test-1`, commit `f8b6a24`, seed 999, limit 0, ban 0, 5 rounds, https://github.com/JeremiahYao/AI-reserach/actions/runs/51603487251
- Started 2026-12-24 22:20. GitHub marked all three jobs as successful. The training job took 1 minute 47 seconds and uploaded 105,418 bytes.
- The final job ran and pushed to `results/v6-test`, but listed the run as missing. `results.csv` there has no values for it.

**Error**: with one artifact, `actions/download-artifact@v8` puts the files straight into the download folder. With several, it makes a folder for each. `experiment.js` looks only in a folder named after the run, so it found nothing. The made-up files in `test/experiment.test.js` were always in named folders, so the test did not catch this.

**The 60 runs were not started**, because the 5-round test did not work from start to finish. The error is not fixed yet. The branch `results/v6` does not exist.

## 2026-12-24 22:45 (Singapore): Step 4, 5-round test passed on the second attempt, 60 runs started

**Commit**: `53c3973`, branch `claude/step-4-actions`, not merged. `PLAN.md` and `src/` are identical to `main`.

**What changed**
- The final job finds each run by the settings in its record file, wherever that file is.
- Two files claiming the same run are reported, and neither is used. A file that matches no planned run is reported.
- The final job turns red after pushing if any run is missing or failed, or if a file matches no planned run.
- The final job uses the script from the commit that was run. Before, it would have used an older copy when a results branch already existed.

**Tests**: 31 in total, 31 passed on commit `53c3973` (Node v22.24.0, 4 cores). Before that commit, 1 of the 6 in `experiment.test.js` failed because its expected value was worked out wrongly (50 instead of 50.5). The expected value was corrected.

**TEST runs on GitHub Actions, not part of the experiment** (seed 999, limit 0, ban 0, 5 rounds)

| Attempt | Branch | Commit | Result |
|---|---|---|---|
| 1 | `run/test-1` | `f8b6a24` | Failed: the final job listed the run as missing |
| 2 | `run/test-2` | `53c3973` | Passed: finished, 20 of 20 values filled, fingerprint `da4ef08e885307a2`, the same as on this machine. The training job took 1 minute 3 seconds |

Attempt 2: https://github.com/JeremiahYao/AI-reserach/actions/runs/51606486358

**The 60 runs**
- Started: 2026-12-24 22:40, by pushing commit `53c3973` to the branch `run/v6-1`. Started once.
- Settings: conditions A to F, seeds 1 to 10, 150 rounds, rules version 6.
- GitHub Actions run: https://github.com/JeremiahYao/AI-reserach/actions/runs/51606811242
- At 22:44: 20 jobs in the training step, 40 queued, 0 failed.
- Expected: 30 to 60 minutes for each job, from the two GitHub test runs. Expected finish between 00:30 and 02:00 on 2026-12-25.
- Results will be pushed to the branch `results/v6`.

**Errors**: none apart from the failures above.
