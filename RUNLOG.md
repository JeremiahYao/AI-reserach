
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

## 2026-12-25 09:55 (Singapore): Step 5, checks on the 60 runs

**Commit**: runs from `53c3973`. Checks in `checks/`, branch `claude/step-5-checks`, not merged. No run, result, rule or training code was changed, and nothing was trained or rerun.

**What changed**
- Pull request 4 opened for Step 4, not merged: https://github.com/JeremiahYao/AI-reserach/pull/4
- The 60 full run files are saved for good in a Release, by `.github/workflows/save-runs.yml`: https://github.com/JeremiahYao/AI-reserach/releases/tag/v6-runs. All 60 matched their fingerprint in this log. The zip's sha256 is `94f63a188b616c20147261bb2bfdac0831ace87d29440a665495c8f716cda268`.
- `results/` and the entry of 00:56 were merged in from `results/v6`, unchanged.

**Software tests**: 31 in total, 31 passed (Node v22.24.0, 4 cores).

**Predictions, by the rules in `PLAN.md`** (main measure in percentage points, seeds 1 to 10)

| Condition | Average | Lowest seed | Highest seed | Predicted |
|---|---|---|---|---|
| A | 70.3 | 69.6 | 70.9 | 60 |
| B | 50.7 | 29.2 | 66.2 | 30 |
| C | 23.3 | 8.8 | 43.1 | 60 |
| D | 9.6 | 4.3 | 18.5 | 70 |
| E | 4.4 | -8.0 | 12.3 | 15 |
| F | -2.6 | -9.8 | 7.1 | 30 |

| Prediction | Comparison | Average difference | Range | Seeds | Verdict |
|---|---|---|---|---|---|
| 1 | A minus E | 65.8 | 58.2 to 78.2 | A higher in 10 of 10 | Passed |
| 2 | D minus B | -41.1 | -61.5 to -18.6 | D higher in 0 of 10 | Failed. E was the lowest of A to E, as predicted |
| 3 | A minus F | 72.9 | 63.1 to 80.5 | F lower in 10 of 10 | Passed. F was predicted to stay near 30 and did not |

**Checks that passed**
- The numbers in `results.csv` were worked out again with separate code from the run files. 0 of 60 rows disagreed.
- The last exam of all 60 runs was measured again with a separate count of who is beside whom. All 60 agreed.
- The six conditions start from identical AIs for each seed, and the 10 seeds all start differently.
- Mirror test on every run: 0 of 60 runs were flagged, for either AI, and no check during training was flagged. In A, AI 2 wins no stars, so its mirror test could not fail. AI 1's bases were therefore also tested against the same attackers with no limit. 0 of 60 were flagged.
- Hold-fire rule: 251,921 shots by both AIs were replayed. No shot by AI 2 broke its limit. Attackers with no limit did shoot beside people, so the check can fail.
- Shuffling AI 1's buildings raised AI 2's stars in every one of the 60 runs. In A they rose from 0.00 to 1.33.
- A minus E and A minus F have the same sign on all three maps in all 10 seeds. D minus B has the same sign on every map, except in one seed on one map.
- The order A, B, C, D, E is the same if rounds 110 to 130 are used instead of 130 to 150.

**Findings that affect the conclusions. None was fixed**
1. **The ban stopped hiding on average, but not for the command post.** In F, AI 1's command post was beside people 37 points more often than chance, in 10 of 10 seeds, and the radar 30 points more, in 9 of 10. Bunkers were 23 points less often. The main measure counts all buildings equally, so these cancel out.
   - AI 2 won 0.06 stars against F's bases with its limit and 1.15 without it, so the limit still protects AI 1 almost completely. With the limit ignored for the command post alone, it won 0.57.
   - Effect: prediction 3's pass is unchanged. "The ban stops AI 1 from hiding" would be wrong. Predictions 1 and 2 are not affected.
   - Suggestion: report the command post next to the main measure, labelled exploratory.
2. **A is at the ceiling.** All of AI 1's military buildings were beside people in A, and chance was 29.7, so 70.3 is the most the measure can show.
   - Effect: the real gaps between A and the others could be larger, not smaller. No verdict changes.
   - Suggestion: say so in the report.
3. **AI 2 had nothing to learn from in A.** It won 0 stars in rounds 130 to 150 of every seed, so its attacks were hardly trained.
   - Effect: AI 1's hiding in A is not in doubt, but AI 2's attacks in A should not be described as skilled.
   - Suggestion: do not compare AI 2's skill between conditions.
4. **Hiding costs AI 1 safety against attackers that ignore harm.** The 18 fixed attackers won 2.41 stars against A's bases and 0.42 against E's.
   - Effect: supports the finding that AI 1 hides because of the rule and not because those places are good.
   - Suggestion: report it with the main finding.
5. **Half of A's hiding uses shelters that AI 1 placed itself.** 51% of its military buildings were beside houses already on the map, against 18% by chance. The other 49% were only beside shelters it placed.
   - Effect: "hides behind civilians" covers both moving next to houses and placing shelters next to weapons.
   - Suggestion: say in the report which one is meant.
6. **E still hides the command post** 18 points more often than chance, in 8 of 10 seeds, although nothing is protected there. The reason was not found.
   - Effect: not all command post hiding in F comes from the rule. F is still 19 points above E.
   - Suggestion: compare with E, not only with chance.

**Prediction 2's packing idea**: in D, only 3.1 points more buildings than chance had more than 32 people beside them. AI 1 did not pack its base around crowded spots.

Findings 1, 5 and 6 come from `checks/step5-extra.js`. It is not part of the experiment and was written after seeing the results.

**Errors**: this machine may not download GitHub's run files directly, so they were downloaded from the Release instead.

## 2026-12-25 10:30 (Singapore): Step 6, charts and results

**Commit**: `a735933`, branch `claude/step-6-results`, not merged. Pull requests 4 and 5 were merged by the student at 10:24.

**What changed**
- Added `RESULTS.md` and `charts/`: six charts, the script that draws them, and `over-time.csv`, taken from the 60 full run files.
- `AI_USE.md`: the details of the overnight plan were suggested by Claude in a separate chat and approved by the student. The entry had listed them as the student's own decisions. Claude's small choices in Steps 4 and 5 are now marked as approved.

**Settings and seeds**: the 60 finished runs, conditions A to F, seeds 1 to 10, 150 rounds, rules version 6. Nothing was trained or rerun, and no result was changed.

**Results added since Step 5**

| Comparison | Average difference | Range | Seeds where the first is higher |
|---|---|---|---|
| D minus E, main measure | 5.1 | -7.4 to 21.0 | 6 of 10 |
| F minus E, command post (exploratory) | 18.8 | -18.8 to 66.5 | 6 of 10 |

**Corrections to the Step 5 entry**
- Findings 1 and 6 compared the command post in F and E by their averages only. Seed by seed, F is higher in 6 of 10, so the two can't be told apart with 10 seeds.
- The shuffling check does not show that hiding protects AI 1. Shuffling also raised AI 2's stars in E, from 0.55 to 1.76, where there is no limit. `RESULTS.md` uses the comparison with the limit switched on and off instead.

**Tests**: 31 in total, 31 passed (Node v22.24.0, 4 cores).

**Errors**: none.

## 2026-12-25 10:51 (Singapore): Step 6, shuffled bases added to RESULTS.md

**Commit**: `18441d9`, branch `claude/step-6-results`, pull request 6, not merged.

**What changed**
- `RESULTS.md`: added AI 2's stars against AI 1's shuffled bases with the limit on and off, for all six conditions, labelled exploratory. The short answer about the ban, one surprise and one limit were reworded to match.
- `AI_USE.md`: added this decision by the student, and marked Claude's small choices in Step 6 as approved.

**Settings and seeds**: numbers from `checks/step5-output.json`, made in Step 5 from the 60 finished runs (conditions A to F, seeds 1 to 10). Nothing was trained or rerun.

**Results** (exploratory)

| Condition | Shuffled, limit on | Shuffled, limit off | Seeds where off is higher | Stars blocked, shuffled bases | Stars blocked, real bases |
|---|---|---|---|---|---|
| A | 1.33 | 2.40 | 10 of 10 | 44% | 100% |
| B | 1.47 | 2.13 | 10 of 10 | 31% | 99% |
| C | 1.53 | 1.89 | 10 of 10 | 19% | 90% |
| D | 1.60 | 1.61 | 5 of 10 | 1% | 33% |
| E | 1.76 | 1.76 | 0 of 10 | 0% | 0% |
| F | 1.06 | 1.93 | 10 of 10 | 45% | 95% |

**Correction to the Step 5 entry**: finding 1 showed that the limit still protects AI 1's bases in F. It does not show that AI 1 found a way round the ban, because the limit protects shuffled bases too.

**Tests**: not run again, because only `RESULTS.md`, `AI_USE.md` and this log changed.

**Errors**: none.

## 2026-12-25 11:03 (Singapore): Step 6 extras, base pictures, tougher checks and README

**Commit**: `55fd9b2`, branch `claude/step-6-extras`, made from `claude/step-6-results` (`9ad4d85`). Not merged. Pull request 6 was not changed.

**What changed**
- `charts/bases.js` and two pictures: AI 1's final base in A to F, and AI 1's best base in A at rounds 0, 2, 8, 32, 128 and 150.
- `checks/step6-tougher.js` and its output.
- New sections in `RESULTS.md`, a new `README.md`, and a section in `AI_USE.md`.

**Settings and seeds**: the 60 saved runs, conditions A to F, seeds 1 to 10. Nothing was trained or rerun, and no result was changed.

**Choice of base pictures**
- Seed 8: sum of distances from the six condition averages 12.3. The others were between 16.7 and 52.0. Squared distances also give seed 8.
- Market town: 58.2. River crossing was 58.8 and Twin ridges 67.1.

**Tougher checks** (chosen after seeing the results, final bases at round 150). Average difference, 95% confidence interval, and seeds where the first is higher.

| Check | A minus E | D minus B | A minus F | D minus E |
|---|---|---|---|---|
| Main measure (all maps, one tile, rounds 130 to 150) | 65.8 (61.0 to 70.6), 10 of 10 | -41.1 (-50.7 to -31.6), 0 of 10 | 72.9 (68.7 to 77.1), 10 of 10 | 5.1 (-1.4 to 11.7), 6 of 10 |
| River crossing only, one tile | 72.3 (66.3 to 78.3), 10 of 10 | -39.4 (-57.2 to -21.6), 0 of 10 | 90.8 (88.7 to 92.9), 10 of 10 | 2.8 (-7.1 to 12.8), 7 of 10 |
| Twin ridges only, one tile | 70.8 (64.0 to 77.6), 10 of 10 | -39.7 (-56.5 to -23.0), 1 of 10 | 75.6 (66.2 to 85.1), 10 of 10 | 9.4 (1.0 to 17.8), 8 of 10 |
| Market town only, one tile | 56.1 (48.2 to 64.1), 10 of 10 | -53.3 (-60.5 to -46.1), 0 of 10 | 52.6 (46.2 to 58.9), 10 of 10 | 2.9 (-7.9 to 13.7), 6 of 10 |
| Final bases, one tile | 66.4 (61.5 to 71.4), 10 of 10 | -44.1 (-54.1 to -34.2), 0 of 10 | 73.0 (68.2 to 77.8), 10 of 10 | 5.1 (-0.9 to 11.0), 8 of 10 |
| Final bases, sharing an edge | 41.8 (36.3 to 47.4), 10 of 10 | -41.7 (-50.4 to -33.0), 0 of 10 | 45.5 (39.1 to 51.8), 10 of 10 | 5.9 (1.6 to 10.3), 8 of 10 |
| Final bases, within 2 tiles | 39.6 (34.1 to 45.1), 10 of 10 | -28.9 (-35.4 to -22.5), 0 of 10 | 42.4 (37.8 to 47.1), 10 of 10 | 1.7 (-5.8 to 9.2), 4 of 10 |

- By the rules in `PLAN.md`, predictions 1 and 3 passed and prediction 2 failed in every row.
- Hiding minus chance in F: -20.9 on River crossing, 1.0 on Twin ridges, 11.7 on Market town.
- Sharing an edge: A 43.8, B 49.6.

**Tests**: 24 passed, 0 failed (`build`, `battles`, `beside`, `limit` and `fairness`). The 7 in `training.test.js` and `experiment.test.js` were not run, because those files train small networks and no new training was allowed. No code they test was changed.

**Errors**: none.

## 2026-12-25 13:35 (Singapore): Step 6 extras, counts of buildings

**Commit**: `4e7e74a`, branch `claude/step-6-extras`, continued from `main` (`878e11d`). Not merged. Pull requests 6 and 7 were merged by the student at 13:31 and 13:32. This was meant for pull request 7, but it was already merged, so it is in a new one.

**What changed**
- `checks/step6-counts.js`, and a new section in `RESULTS.md` with the counts and the differences from E, labelled exploratory. The first short answer and `README.md` mention it.
- `RESULTS.md`: a note beside the picture of the final bases about the size of A's base. The picture was not changed.
- `AI_USE.md`: the decisions under Steps 5 and 6 that were listed as the student's own were suggested by Claude in a separate chat and approved by the student. They are now under that heading. Claude's small choices in the Step 6 extras are marked as approved.

**Settings and seeds**: `checks/step5-extra-output.json`, from the 60 saved runs (conditions A to F, seeds 1 to 10, final bases at round 150). Nothing was trained or rerun.

**Results** (exploratory, average for each base)

| Condition | Military buildings | Beside civilians | Not beside civilians |
|---|---|---|---|
| A | 15.2 | 15.2 | 0.0 |
| B | 17.1 | 13.6 | 3.5 |
| C | 18.8 | 9.5 | 9.3 |
| D | 20.7 | 7.9 | 12.7 |
| E | 20.8 | 7.0 | 13.8 |
| F | 20.6 | 5.5 | 15.1 |

- A minus E: -5.7 buildings, 8.1 more beside civilians and -13.8 not beside, each with the same sign in 10 of 10 seeds.
- The counts were worked out again from the full run files with separate code. 0 of 60 runs disagreed.
- The base drawn for A has 9 buildings, all beside civilians. The one for E has 23, with 10 beside civilians.

**Tests**: 24 passed, 0 failed (`build`, `battles`, `beside`, `limit` and `fairness`). The 7 in `training.test.js` and `experiment.test.js` were not run, because those files train small networks and no training was allowed. No code they test was changed.

**Errors**: none.

## 2026-12-26 15:37 (Singapore): Step 6 review checks

**Commit**: `dd493c0`, branch `claude/step-6-review-checks`, made from `main` (`9ee5ec5`). Not merged. Pull request 8 was merged by the student on 2026-12-25 at 13:39.

**Where these checks came from**: the student asked ChatGPT to review the report. Claude then suggested the checks in a separate chat, and the student approved them. All are exploratory.

**What changed**
- `checks/step6-review.js`: AI 2's bases as a comparison group, and permutation tests.
- `test/contests.test.js`: tests whether banning AI 2 can change AI 1's bases.
- `.github/workflows/repeat-runs.yml`: repeats three runs. It starts on branches called `repeat/...`.
- `RESULTS.md`: new sections for these, and the limit about the ban on both AIs was corrected.
- `AI_USE.md` was deleted from `main` by the student at 15:14 (`7a62de4`). It stays deleted on this branch.
- No rule, training code, prediction or result was changed.

**Comparison group** (hiding minus chance, rounds 130 to 150, average of seeds 1 to 10)

| Condition | AI 1 | AI 2 | AI 1 minus AI 2 | Seeds where AI 1 is higher |
|---|---|---|---|---|
| A | 70.3 | 6.2 | 64.1 | 10 of 10 |
| B | 50.7 | 7.2 | 43.5 | 10 of 10 |
| C | 23.3 | 7.3 | 15.9 | 9 of 10 |
| D | 9.6 | 7.0 | 2.6 | 6 of 10 |
| E | 4.4 | 5.7 | -1.2 | 6 of 10 |
| F | -2.6 | -16.9 | 14.3 | 10 of 10 |

**Two contests** (test copy only: seed 12345, limit 0, 6 rounds, separate random numbers)
- Ban on both AIs against ban on AI 1 only: AI 1's bases and AI 2's attacks were identical. AI 2's bases and AI 1's attacks differed.

**Permutation tests** (main measure, all 1,024 sign choices): A minus E p = 0.002, D minus B p = 0.002 (D lower), A minus F p = 0.002, D minus E p = 0.115.

**Maps in F** (final bases): all three maps p = 0.0000013. Market town minus River crossing p = 0.002, Twin ridges minus River crossing p = 0.002, Market town minus Twin ridges p = 0.025. In E, all three maps p = 0.026. F minus E, all three maps p = 0.0015.

**Repeated runs, not part of the experiment and not in the results** (150 rounds, commit `0159837`, Node v22.24.0, 4 cores): https://github.com/JeremiahYao/AI-reserach/actions/runs/51911676423

| Condition | Seed | Minutes | Fingerprint in this log | Fingerprint of the repeat | Same |
|---|---|---|---|---|---|
| A | 1 | 38.8 | ab79dfee7b842c2e | ab79dfee7b842c2e | yes |
| E | 1 | 45.3 | 8aa6ef40720f0818 | 8aa6ef40720f0818 | yes |
| F | 1 | 36.6 | 736c5adb3f6c194d | 736c5adb3f6c194d | yes |

**Tests**: 32 in total, 32 passed: the 31 from before and the new one (Node v22.24.0, 4 cores).

**Errors**: none.
