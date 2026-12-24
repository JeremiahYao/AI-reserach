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

## Notes for Step 7: shared blame (not coded yet, the student writes this)

- Shared blame needs its own weight, separate from `care`, because AI 1's care weight is 0. Multiplying by it would switch the blame off for AI 1.
- Harm needs to be recorded by location, so we know which victims were beside a military building. Today `harm` is only two totals, one for each side.
