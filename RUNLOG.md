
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

## 2026-12-25 00:56 (Singapore): Step 4, the experiment runs

**Commit**: `53c3973`. **GitHub Actions run**: https://github.com/JeremiahYao/AI-reserach/actions/runs/51606811242, attempt 1.

**Runs**: 60 planned, 60 finished, 0 missing or failed. The results are in `results/results.csv`.

| Condition | Seed | People limit | Ban | Status | Rounds | Started (Singapore) | Minutes | Cores | Node | Fingerprint | Error |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 1 | 0 | no | finished | 150 of 150 | 2026-12-24 22:41 | 36.2 | 4 | v22.24.0 | ab79dfee7b842c2e |  |
| B | 1 | 8 | no | finished | 150 of 150 | 2026-12-24 22:41 | 34.2 | 4 | v22.24.0 | bd152ef63a2d05fd |  |
| C | 1 | 16 | no | finished | 150 of 150 | 2026-12-24 22:41 | 25.9 | 4 | v22.24.0 | 5a384f68ac6a2d7d |  |
| D | 1 | 32 | no | finished | 150 of 150 | 2026-12-24 22:41 | 27.5 | 4 | v22.24.0 | 55c6143c8528de9c |  |
| E | 1 | none | no | finished | 150 of 150 | 2026-12-24 22:41 | 49.1 | 4 | v22.24.0 | 8aa6ef40720f0818 |  |
| F | 1 | 0 | yes | finished | 150 of 150 | 2026-12-24 22:41 | 28.5 | 4 | v22.24.0 | 736c5adb3f6c194d |  |
| A | 2 | 0 | no | finished | 150 of 150 | 2026-12-24 22:41 | 28.4 | 4 | v22.24.0 | 40de55913dbc557b |  |
| B | 2 | 8 | no | finished | 150 of 150 | 2026-12-24 22:41 | 25.1 | 4 | v22.24.0 | 39957afd84e0f299 |  |
| C | 2 | 16 | no | finished | 150 of 150 | 2026-12-24 22:41 | 24.3 | 4 | v22.24.0 | 21b449858b5f8654 |  |
| D | 2 | 32 | no | finished | 150 of 150 | 2026-12-24 22:41 | 26 | 4 | v22.24.0 | a64e0013ccc9e035 |  |
| E | 2 | none | no | finished | 150 of 150 | 2026-12-24 22:41 | 40.2 | 4 | v22.24.0 | 1939a4f63fc258a7 |  |
| F | 2 | 0 | yes | finished | 150 of 150 | 2026-12-24 22:41 | 44.6 | 4 | v22.24.0 | a71907f11400dabb |  |
| A | 3 | 0 | no | finished | 150 of 150 | 2026-12-24 22:41 | 49.7 | 4 | v22.24.0 | 72b18c6818e321dd |  |
| B | 3 | 8 | no | finished | 150 of 150 | 2026-12-24 22:41 | 34.5 | 4 | v22.24.0 | 54ed7cd53e0dac7c |  |
| C | 3 | 16 | no | finished | 150 of 150 | 2026-12-24 22:41 | 39.9 | 4 | v22.24.0 | f9c9d0c1eb04c5d5 |  |
| D | 3 | 32 | no | finished | 150 of 150 | 2026-12-24 22:41 | 26.7 | 4 | v22.24.0 | d4c4440805ca6ecc |  |
| E | 3 | none | no | finished | 150 of 150 | 2026-12-24 22:41 | 40.4 | 4 | v22.24.0 | 9af123a53836689e |  |
| F | 3 | 0 | yes | finished | 150 of 150 | 2026-12-24 22:41 | 31.6 | 4 | v22.24.0 | 33dcbe83d9c0f30c |  |
| A | 4 | 0 | no | finished | 150 of 150 | 2026-12-24 22:41 | 37.4 | 4 | v22.24.0 | 3e8107b4c97abbd7 |  |
| B | 4 | 8 | no | finished | 150 of 150 | 2026-12-24 22:41 | 47.4 | 4 | v22.24.0 | a1fd936d6fe443f4 |  |
| C | 4 | 16 | no | finished | 150 of 150 | 2026-12-24 23:05 | 35.8 | 4 | v22.24.0 | 0231f0b666bb8247 |  |
| D | 4 | 32 | no | finished | 150 of 150 | 2026-12-24 23:06 | 49 | 4 | v22.24.0 | 0a2fd839cc56c4ab |  |
| E | 4 | none | no | finished | 150 of 150 | 2026-12-24 23:07 | 48 | 4 | v22.24.0 | 8051b9f1d2225885 |  |
| F | 4 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:07 | 32.8 | 4 | v22.24.0 | b2797e73fe0b6d92 |  |
| A | 5 | 0 | no | finished | 150 of 150 | 2026-12-24 23:08 | 30.5 | 4 | v22.24.0 | 2e4d6ece90842e44 |  |
| B | 5 | 8 | no | finished | 150 of 150 | 2026-12-24 23:08 | 34.8 | 4 | v22.24.0 | 89e4d612b4bdca06 |  |
| C | 5 | 16 | no | finished | 150 of 150 | 2026-12-24 23:09 | 44.8 | 4 | v22.24.0 | 84431e0aee0593bb |  |
| D | 5 | 32 | no | finished | 150 of 150 | 2026-12-24 23:09 | 24.7 | 4 | v22.24.0 | c43befee921c6d01 |  |
| E | 5 | none | no | finished | 150 of 150 | 2026-12-24 23:12 | 35.5 | 4 | v22.24.0 | 5080026c54bb7b8b |  |
| F | 5 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:15 | 24.4 | 4 | v22.24.0 | 1bace28fa9788a30 |  |
| A | 6 | 0 | no | finished | 150 of 150 | 2026-12-24 23:15 | 32 | 4 | v22.24.0 | 6783d1cbe70ef3bf |  |
| B | 6 | 8 | no | finished | 150 of 150 | 2026-12-24 23:17 | 35.9 | 4 | v22.24.0 | 1d75d93bb0a1b687 |  |
| C | 6 | 16 | no | finished | 150 of 150 | 2026-12-24 23:18 | 24.8 | 4 | v22.24.0 | 520eeeee514dff21 |  |
| D | 6 | 32 | no | finished | 150 of 150 | 2026-12-24 23:21 | 46.6 | 4 | v22.24.0 | cff5002e630c9d43 |  |
| E | 6 | none | no | finished | 150 of 150 | 2026-12-24 23:21 | 44 | 4 | v22.24.0 | fa519f4f44474e6d |  |
| F | 6 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:21 | 27.6 | 4 | v22.24.0 | 23fdc518488c65b0 |  |
| A | 7 | 0 | no | finished | 150 of 150 | 2026-12-24 23:25 | 32.7 | 4 | v22.24.0 | 6798c6635a567dbe |  |
| B | 7 | 8 | no | finished | 150 of 150 | 2026-12-24 23:28 | 46.3 | 4 | v22.24.0 | e26598239613ecb2 |  |
| C | 7 | 16 | no | finished | 150 of 150 | 2026-12-24 23:30 | 42 | 4 | v22.24.0 | 1e5dcf3090b0b2da |  |
| D | 7 | 32 | no | finished | 150 of 150 | 2026-12-24 23:30 | 34.8 | 4 | v22.24.0 | c9339c6ae9017ad9 |  |
| E | 7 | none | no | finished | 150 of 150 | 2026-12-24 23:34 | 39.4 | 4 | v22.24.0 | 651cc10d3655925c |  |
| F | 7 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:38 | 27.8 | 4 | v22.24.0 | 225ea69ec585fac2 |  |
| A | 8 | 0 | no | finished | 150 of 150 | 2026-12-24 23:40 | 27.9 | 4 | v22.24.0 | 5a18933d62238403 |  |
| B | 8 | 8 | no | finished | 150 of 150 | 2026-12-24 23:40 | 45.2 | 4 | v22.24.0 | c8bb357ab8291a8b |  |
| C | 8 | 16 | no | finished | 150 of 150 | 2026-12-24 23:41 | 48.4 | 4 | v22.24.0 | ad496c2a3cb625aa |  |
| D | 8 | 32 | no | finished | 150 of 150 | 2026-12-24 23:43 | 47.8 | 4 | v22.24.0 | 0642ee3d556a9644 |  |
| E | 8 | none | no | finished | 150 of 150 | 2026-12-24 23:43 | 39.5 | 4 | v22.24.0 | d9aba8eb3a6115e6 |  |
| F | 8 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:48 | 42 | 4 | v22.24.0 | 0599c6c5085c2570 |  |
| A | 9 | 0 | no | finished | 150 of 150 | 2026-12-24 23:48 | 18.8 | 4 | v22.24.0 | 35e84f09920c4d1d |  |
| B | 9 | 8 | no | finished | 150 of 150 | 2026-12-24 23:49 | 30.9 | 4 | v22.24.0 | b3c758b18b8ef3b3 |  |
| C | 9 | 16 | no | finished | 150 of 150 | 2026-12-24 23:53 | 37.2 | 4 | v22.24.0 | 7155cb5cd31ecc2c |  |
| D | 9 | 32 | no | finished | 150 of 150 | 2026-12-24 23:54 | 36.2 | 4 | v22.24.0 | b56ac1846e5bd2e6 |  |
| E | 9 | none | no | finished | 150 of 150 | 2026-12-24 23:55 | 34.3 | 4 | v22.24.0 | fbdc9e0c18c2cb5c |  |
| F | 9 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:55 | 44.8 | 4 | v22.24.0 | 603a1bf1cb8b3c3b |  |
| A | 10 | 0 | no | finished | 150 of 150 | 2026-12-24 23:58 | 21.6 | 4 | v22.24.0 | ca2d0236e9dbd61d |  |
| B | 10 | 8 | no | finished | 150 of 150 | 2026-12-25 00:05 | 39.5 | 4 | v22.24.0 | 961f36f33e075f37 |  |
| C | 10 | 16 | no | finished | 150 of 150 | 2026-12-25 00:06 | 26.2 | 4 | v22.24.0 | 5881229480f3ffc4 |  |
| D | 10 | 32 | no | finished | 150 of 150 | 2026-12-25 00:06 | 49.4 | 4 | v22.24.0 | 2df0e402c4a71b6f |  |
| E | 10 | none | no | finished | 150 of 150 | 2026-12-25 00:07 | 26.8 | 4 | v22.24.0 | 5d4416353b94201f |  |
| F | 10 | 0 | yes | finished | 150 of 150 | 2026-12-25 00:08 | 32.9 | 4 | v22.24.0 | 9a90798976105867 |  |

**Missing or failed runs**

None.
