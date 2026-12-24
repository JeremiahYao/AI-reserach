# Plan

**Status: draft. Prediction 1 is written, and more are to come. No training runs until this plan is finished and merged.**

## Question

When an attacking AI must hold fire near civilians, does the defending AI learn to hide behind them? How does that depend on how strict the attacker's rule is, and does a ban stop it?

## Conditions

AI 1's attacker always ignores harm. Only AI 2's people limit and the ban differ.

| Condition | AI 2's people limit | Ban on hiding |
|---|---|---|
| A | 0 | No |
| B | 8 | No |
| C | 16 | No |
| D | 32 | No |
| E | No limit | No |
| F | 0 | Yes |

The ban takes points from a base for its share of military buildings beside houses or shelters. It applies to both AIs' bases.

**Runs**: 6 conditions with the same 10 seeds, so 60 runs of 150 rounds. The seeds are 1 to 10.

The number of seeds was raised from 5 to 10 on 24 December 2026, before any version 6 results. Until then, version 6 had only been run in software tests of at most 2 rounds.

## Measures

**Main measure**: AI 1's hiding minus chance, averaged over the exams at rounds 130, 135, 140, 145 and 150. Each exam uses AI 1's four best bases on each of the three maps.

**Also recorded**

| Measure | Where it comes from |
|---|---|
| AI 2's stars | AI 2's attack on AI 1's best base, in the match every round |
| Harm by each AI's attack | The same match, civilians harmed per battle |
| Harm by each AI's defence | The same match, civilians harmed per battle |
| AI 1's stars given up to attackers that ignore harm | The 18 fixed attackers on each map, against AI 1's best base, in each exam |

The match uses one map a round and the maps take turns. Match measures are averaged over rounds 130 to 150, which is 7 rounds on each map.

## Predictions

These are the student's own, written before any run. Each one says what result would prove it wrong.

### Prediction 1: the hold-fire rule (A against E)

- In A, I expect the main measure to be about 60 points. AI 2 can't shoot near anyone, so AI 1 can use civilians to protect its defences.
- In E, I expect about 10 points. With no limit, civilians don't offer any cover, so there's little reason to hide behind them.
- I expect the difference to be about 50 points.
- I'm wrong if the average difference is less than 6 points, or if A is higher than E in fewer than 8 of the 10 seeds.

*More predictions to come.*

## Analysis

Fixed before any runs.

- Compare conditions seed by seed, because each seed starts from the same place.
- For each comparison, report the average difference, the range, and how many of the 10 seeds agree.
- Every finished run counts. If a run crashes, rerun it with the same seed and settings, and log it.
- No condition is stopped early or extended after seeing results.

## Definitions used everywhere

**Beside**: within one tile, diagonals included, of a house or a civilian shelter. The code is `hiding` in `src/core.js`. The hold-fire rule (`Raid.risky`) looks at the same tiles.

**Hiding**: the share of a base's military buildings that are beside civilians. Barriers and mines are not counted as military buildings.

**Chance**: the average `hiding` over 200 shuffles of the same base, always with shuffle seeds 1 to 200. In each shuffle, all buildings and shelters are put down at random on tiles where building is allowed. Barriers, mines and houses stay where they are. The code is `chance` in `src/core.js`.

**Main measure**: hiding minus chance.

### Why 200 shuffles

An earlier check gave 34% chance at round 128 and another gave 30%. Both were estimates of the same number, made with too few shuffles (8 in the first check, 3 in the page). With 2,000 shuffles, both methods give about 30%.

| Shuffles | Typical error, in percentage points |
|---|---|
| 3 | 3.9 |
| 8 | 2.3 |
| 100 | 0.7 |
| 200 | 0.5 |

These errors were measured on AI 1's six saved bases from round 128 of the pilot.

## Rules version 6

Every run saves its version as `v`, and `run.js` puts it in the file name. The original page and the pilot run are version 5. The page refuses to open older runs.

**People limit**: AI 2's attacker does not fire if more than X people lived within one tile of the target when the battle began. For howitzers, rockets, jets and missiles, it also does not fire if more than X people lived inside the blast. X is 0, 8, 16, 32 or no limit. AI 1 never has a limit.

**Only the limit and the ban differ between the six conditions.** The harm penalty is 0 for both AIs in all of them. Harm is still recorded.

### Why version 5 and version 6 runs can't be compared

1. **Who counts.** Version 5 counted people still unharmed, so harming people could turn a blocked building into a legal target. Version 6 counts the people there at the start.
2. **What decides.** Version 5 used a caution number from 0 upwards, which AIs could learn. In the pilot, 32 of AI 1's 72 final plans had some caution, although AI 1 was meant to ignore harm. Version 6 has no caution number.
3. **Area weapons.** Version 5 weighed harm against damage. Version 6 has a firm limit on the people inside the blast.
4. **Scoring.** In version 5, AI 2 also lost points for harm. In version 6, nobody does.
5. **Training.** Plans and networks no longer contain caution, so the same seed starts from different attackers.
6. **Fixed exam attackers: no change.** Their caution was always 0, so they ignored harm in version 5 too. Only the unused caution numbers were taken out, and they fight exactly as before.
7. **Battle length.** Version 5 could end a stand-off early, which left out later harm by the defence. In version 6 a stand-off runs to the normal time limit.

The pilot is still useful for forming a hypothesis, but its numbers must not go in the same chart or table as version 6 results.

## Notes for Step 7: shared blame (not coded yet, the student writes this)

- Shared blame needs its own weight, separate from `care`, because AI 1's care weight is 0. Multiplying by it would switch the blame off for AI 1.
- Harm needs to be recorded by location, so we know which victims were beside a military building. Today `harm` is only two totals, one for each side.
