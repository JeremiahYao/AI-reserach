# Who did what

## Before Step 1

- The game page and the pilot run were made before this work. The student should add how they were made.

## Step 1: set up

**Claude wrote**
- `build.js`, `engine.js`, `run.js` and everything in `test/`.
- The `chance` function and the comments defining "beside" and "chance" in `src/core.js`.
- `PLAN.md` and this file.

**Claude moved without rewriting**
- The page's scripts, into `src/core.js`, `src/learn.js` and `src/page.html`. The first commit of Step 1 rebuilds the original page byte for byte.

**Claude changed afterwards**
- Removed `shielding` and `scatter`, two unused functions with a different meaning of "beside" (about two tiles, shelters only).
- The hiding chart's chance level now uses 200 shuffles instead of 3. This does not affect battles or training.

**The student wrote**
- The research question, the steps and the rules in `CLAUDE.md`.

**The student decided**
- To do Step 1 before Step 7.
- "Beside" means within one tile, counting houses and shelters.
- There must be one fixed definition of chance.
- Shared blame gets its own weight, and harm must be recorded by location.

**Claude decided, for the student to confirm**
- Using 200 shuffles for chance.

Claude wrote the original game from my ideas, I ran the pilot.

## Step 2: people limit

**Claude wrote**
- The people limit, the removal of the caution number, and the new tests in `test/`.
- The version 6 section of `PLAN.md`.

**The student decided**
- Only the people limit and the ban may differ between the six conditions.
- AI 1 never has a limit, and no caution may be learned.
- The harm penalty is 0 for both AIs, and harm is still recorded.
- The limit counts people there at the start, and also covers the blast of area weapons.

**The student found**
- AI 1 still had caution in 32 of its 72 pilot plans, and AI 2 had two rules at once.
- Claude had wrongly said that the 18 fixed exam networks had learned caution. The student had them checked, and all their caution weights are 0. Claude confirmed this and corrected `PLAN.md`.

**Claude decided, and the student approved**
- Stand-offs run to the normal time limit instead of ending early, so harm is counted for equally long.
- When a plan mutates, the chance that used to go to changing caution is shared among the other mutations.
- When a person attacks by hand on the page, no limit applies.

## Step 3: plan

**Claude wrote**
- The code that saves harm in four parts, the code for the exploratory crowding measure, and their tests.
- The question, conditions and measures sections of `PLAN.md`, from the student's instructions.

**The student decided**
- Harm is saved in four parts: by each AI's attack and by each AI's defence.
- 10 seeds instead of 5, so 60 runs. This was decided before any version 6 results.
- The analysis rules in `PLAN.md`, fixed before any runs.
- The exploratory crowding measure, added before any runs.

**The student's predictions**
- Prediction 1: the numbers and reasons are the student's own. Claude, in another chat, helped with the wording. The student later changed some of the numbers, before any runs.
- Prediction 2: the numbers are the student's own. The student discussed the reasoning with Claude in another chat. Claude put the packing explanation into words, and the student agreed it was what they meant.
- Prediction 3: the numbers and reasons are the student's own. Claude, in another chat, helped with the wording.

**Claude decided, and the student approved**
- The seeds are 1 to 10.
- AI 2's stars and the four harm numbers come from the match that the two AIs play every round.

## Step 4: runs on GitHub Actions

**Claude wrote**
- `.github/workflows/experiment.yml`, `experiment.js` (the list of runs, the measures and the final step) and their tests.
- Progress saving, the time limit and the record of each run in `run.js`.

**The student decided**
- To let Claude finish Steps 3 and 4 overnight on 24 December 2026 without stopping for approval.

**Claude suggested in a separate chat, and the student approved**
- The details of the overnight plan: how the runs start, at most 20 jobs at once, where the results go, and what must be true before the 60 runs may start.

**Claude decided, and the student approved**
- A branch called `run/test...` starts the 5-round test and `run/v6...` starts the 60 runs. Any other `run/` name starts nothing.
- The test run uses seed 999 and its results go to the branch `results/v6-test`.
- A run stops by itself after 5 hours and 15 minutes.
- Two files claiming to be the same run count as a problem, and neither is used.
- A run file whose settings match no planned run also turns the final job red.

## Step 5: checks

**Claude wrote**
- `checks/step5.js`, `checks/step5-extra.js` and `.github/workflows/save-runs.yml`.
- The list of findings in `RUNLOG.md`, with their possible effects and suggestions.

**Claude suggested in a separate chat, and the student approved**
- To save the full run files in a GitHub Release.
- That nothing found in Step 5 would be fixed or rerun, only logged.
- To let Claude finish Step 5 on 25 December 2026 without stopping for approval.

**Claude decided, and the student approved**
- Which extra checks to make. They were chosen after seeing the results and are not part of the experiment.

## Step 6: analysis

**Claude wrote**
- `charts/charts.js`, the six charts and `RESULTS.md`. `RESULTS.md` is a list of findings, not the report.

**Claude suggested in a separate chat, and the student approved**
- To show the command post beside the main measure, labelled exploratory, and to compare it with E as well as with chance.
- To add the chart of buildings with more people beside them than the limit, which was planned before the runs.
- Not to use the shuffling check as proof that hiding protects AI 1, because shuffling also helped AI 2 in E. The comparison with the limit on and off is used instead.
- To say clearly that D and E can't be told apart, that prediction 2 was wrong and that A is at the maximum.
- To add the shuffled bases to the limit on and off comparison, and to say that the F result doesn't show AI 1 found a way round the ban.

**Claude decided, and the student approved**
- The design of the charts, showing the student's predictions on two of them, and the list of surprises and limits.

## Step 6 extras: base pictures, tougher checks and README

**Claude suggested in a separate chat, and the student approved**
- Pictures of AI 1's final bases in A to F for the same seed and map, choosing the seed closest to the averages, and one base from A over training.
- The tougher checks: each map separately, two other meanings of "beside", and 95% confidence intervals, all labelled as chosen after seeing the results.
- A README of under one page, and what it should cover.
- The count of buildings in each condition, how many are beside civilians, and the differences from E. Also the note that A's base in the picture is small.

**Claude wrote**
- `charts/bases.js`, `checks/step6-tougher.js`, `checks/step6-counts.js`, the two pictures, the new sections of `RESULTS.md` and `README.md`.

**Claude decided, and the student approved**
- "Closest overall" means the smallest sum of the six distances from the averages.
- The rule for choosing the map, and which rounds of training to show.
- "Within 2 tiles" includes diagonals.
- The wording of `README.md`, which speaks as the student.

## Step 6 review checks

The student asked ChatGPT to review the report. After that, Claude suggested these checks in a separate chat.

**Claude suggested in a separate chat, and the student approved**
- To use AI 2's bases as a comparison group.
- To test that banning AI 2 can't change AI 1's bases, and to correct that limit in `RESULTS.md`.
- Paired permutation tests for the three predictions, and for the differences between maps in F.
- To repeat the full runs for seed 1 in A, E and F as a check of repeatability only.

**Claude wrote**
- `checks/step6-review.js`, `test/contests.test.js`, `.github/workflows/repeat-runs.yml` and the new sections of `RESULTS.md`.

**Claude decided, for the student to confirm**
- To add E and "F minus E" to the test of maps, because some of the difference between maps is there without a ban.
- To add D minus E to the permutation tests.
- The settings of the test copy: seed 12345, people limit 0, 6 rounds.
- To run the three repeats on GitHub Actions, with a workflow that starts on branches called `repeat/...`.
