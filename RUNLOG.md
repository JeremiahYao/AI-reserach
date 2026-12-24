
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
