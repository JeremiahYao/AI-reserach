# Plan

The question, predictions, conditions and measures are written together in Step 3. Nothing below is a prediction.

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
