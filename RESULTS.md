# Results

Findings from the 60 runs: 6 conditions, 10 seeds each, 150 rounds, rules version 6. This is a simplified game with invented numbers, not a model of real war.

This file is not the report. It lists what was found, how sure we can be, and what the results can't show. `PLAN.md` has the full definitions, and `RUNLOG.md` has every run and check.

## Short answers

- **Does the defending AI learn to hide behind civilians when the attacker must hold fire near them?** Yes, in this game. With a people limit of 0, all of AI 1's military buildings ended up beside civilians, in all 10 seeds.
- **Does strictness matter?** Yes. AI 1 hid less as the limit got looser. A limit of 32 and no limit can't be told apart with 10 seeds.
- **Does a ban stop it?** On average, hiding fell to about chance. AI 2 still won almost no stars, because the limit kept protecting AI 1's bases. That doesn't show AI 1 found a way round the ban: the limit protects randomly arranged bases too, though it blocked a bigger share of stars against AI 1's real bases, and we can't say why.

## Main measure

The main measure is the share of AI 1's military buildings beside civilians, minus chance, averaged over rounds 130 to 150. It is in percentage points. Zero means no more hiding than random placement.

| Condition | People limit | Average | Range over 10 seeds | Predicted |
|---|---|---|---|---|
| A | 0 | 70.3 | 69.6 to 70.9 | 60 |
| B | 8 | 50.7 | 29.2 to 66.2 | 30 |
| C | 16 | 23.3 | 8.8 to 43.1 | 60 |
| D | 32 | 9.6 | 4.3 to 18.5 | 70 |
| E | None | 4.4 | -8.0 to 12.3 | 15 |
| F | 0, with ban | -2.6 | -9.8 to 7.1 | 30 |

**A is at the maximum.** 100% of its buildings were beside civilians and chance was 29.7%, so the measure can't go above about 70. The real gap between A and the other conditions could be larger than it looks.

### Seed by seed

Each seed starts all six conditions from the same place, so the fair comparison is within a seed.

| Comparison | | Average difference | Range | Seeds where the first is higher |
|---|---|---|---|---|
| Prediction 1 | A minus E | 65.8 | 58.2 to 78.2 | 10 of 10 |
| Prediction 2 | D minus B | -41.1 | -61.5 to -18.6 | 0 of 10 |
| Prediction 3 | A minus F | 72.9 | 63.1 to 80.5 | 10 of 10 |
| Extra | D minus E | 5.1 | -7.4 to 21.0 | 6 of 10 |

"Extra" was not one of the planned comparisons.

## Predictions

| Prediction | Result |
|---|---|
| 1. The hold-fire rule increases hiding (A above E) | **Passed.** The difference was larger than the 45 points predicted |
| 2. Hiding rises as the limit goes from 8 to 32 (D above B) | **Wrong.** D was lower than B in all 10 seeds. E was the lowest of A to E, as predicted |
| 3. The ban reduces hiding (F below A) | **Passed.** The drop was larger than the 30 points predicted, and F did not stay near 30 |

The result for prediction 2 matches the simpler explanation in `PLAN.md`: harder protection is worth less, so AI 1 hides less.

## Charts

### Hiding over time

![Hiding over time in the six conditions](charts/1-hiding-over-time.png)

A levels off by about round 90. B and C were still rising slowly at round 150, so their final numbers might be higher with longer training.

### People limit against hiding

![Hiding for each people limit](charts/2-people-limit.png)

**D and E can't be told apart with 10 seeds.** D was higher in only 6 of 10, and the difference ran from -7.4 to 21.0. That doesn't show they are the same. It means this experiment can't say whether a limit of 32 causes any hiding.

### Ban against no ban

![Hiding without and with the ban](charts/3-ban.png)

### The command post (exploratory, chosen after seeing the results)

![Main measure beside the command post](charts/4-command-post.png)

The main measure counts every building equally, so it can miss one important building. Destroying the command post is worth a star.

| Command post, hiding minus chance | Average | Range | Seeds above zero |
|---|---|---|---|
| A against chance | 71.3 | 63.7 to 78.5 | 10 of 10 |
| E against chance | 18.1 | -25.8 to 53.1 | 8 of 10 |
| F against chance | 36.9 | 0.6 to 69.6 | 10 of 10 |
| F minus E | 18.8 | -18.8 to 66.5 | 6 of 10 |
| A minus F | 34.4 | 4.4 to 67.9 | 10 of 10 |

- **Against chance:** with the ban, AI 1 still put its command post beside civilians more often than chance in all 10 seeds, although one seed was only just above.
- **Against E:** F was higher on average, but in only 6 of 10 seeds. So we can't say the hold-fire rule is why the command post is hidden in F. AI 1 often hides it with no limit too, and the reason wasn't found.
- The ban did reduce it: A was higher than F in all 10 seeds.
- These numbers use the final bases at round 150 only, 12 command posts for each seed, so they jump around more than the main measure.

### Buildings with more people beside them than the limit (exploratory, planned before the runs)

![Buildings with more people than the limit](charts/5-more-people-than-the-limit.png)

This measure was planned before the runs, with no prediction. It counts the buildings that AI 2's direct fire may not touch.

| Condition | More than | Share of buildings | Chance | Difference | Range |
|---|---|---|---|---|---|
| A | 0 people | 100.0% | 29.7% | 70.3 | 69.6 to 70.9 |
| B | 8 people | 75.4% | 12.6% | 62.8 | 37.7 to 81.8 |
| C | 16 people | 31.1% | 4.7% | 26.5 | 8.7 to 52.3 |
| D | 32 people | 3.6% | 0.5% | 3.1 | 1.0 to 4.8 |

Prediction 2 expected AI 1 to pack its base around crowded spots when the limit was 32. That didn't happen: very few of D's buildings had more than 32 people beside them.

### Switching the limit on and off (exploratory, chosen after seeing the results)

![AI 2's stars with its limit on and off](charts/6-limit-on-and-off.png)

This uses the same bases and the same attackers, and changes only AI 2's limit. An attack can win 0 to 3 stars.

| Condition | Stars with the limit on | Stars with it off | Seeds where off is higher |
|---|---|---|---|
| A | 0.00 | 2.31 | 10 of 10 |
| B | 0.02 | 1.65 | 10 of 10 |
| C | 0.11 | 0.95 | 10 of 10 |
| D | 0.25 | 0.41 | 9 of 10 |
| F | 0.06 | 1.15 | 10 of 10 |

- In A, B, C and F, the limit was protecting AI 1's bases. In D it made much less difference.
- In F, average hiding was at chance, but the limit still blocked nearly all of AI 2's stars. The next table shows why that needs care.
- E is left out because it has no limit to switch off.
- The attackers in A to D and F were trained with their limit on, so "off" may not show the best they could do without it.

#### The same comparison with shuffled bases (exploratory, chosen after seeing the results)

Here AI 1's buildings and shelters were put down at random before the same attacks. "Blocked" is the share of AI 2's stars that disappears when the limit is switched on, worked out from the averages.

| Condition | Shuffled bases, limit on | Shuffled bases, limit off | Seeds where off is higher | Blocked, shuffled bases | Blocked, real bases | Seeds where the real bases' share is higher |
|---|---|---|---|---|---|---|
| A | 1.33 | 2.40 | 10 of 10 | 44% | 100% | 10 of 10 |
| B | 1.47 | 2.13 | 10 of 10 | 31% | 99% | 10 of 10 |
| C | 1.53 | 1.89 | 10 of 10 | 19% | 90% | 10 of 10 |
| D | 1.60 | 1.61 | 5 of 10 | 1% | 33% | 9 of 10 |
| E | 1.76 | 1.76 | 0 of 10 | 0% | 0% | 0 of 10 |
| F | 1.06 | 1.93 | 10 of 10 | 45% | 95% | 10 of 10 |

The numbers come from `checks/step5-output.json`. Both "blocked" columns use that file. Its battles are separate from the ones in the table above, so its averages for the real bases differ by up to 0.03 stars. E has no limit, so on and off are the same.

- **The limit protects random bases too.** In A, B, C and F it lowered AI 2's stars against shuffled bases in all 10 seeds. Some buildings end up beside civilians by luck, and AI 2 may not shoot at those either.
- **So the F result doesn't show that AI 1 found a way round the ban.** Some protection is left even when nobody arranges the base on purpose.
- **What we can't rule out:** in F, the limit blocked 95% of AI 2's stars against the real bases and 45% against the shuffled ones, and the real share was higher in all 10 seeds. AI 1 may have learned to get more from the limit in a way the main measure misses. But shuffling also breaks up the rest of the base, which could cause some or all of that gap.

## How certain can we be?

- **Very consistent:** predictions 1, 2 and 3 all came out the same way in 10 of 10 seeds. If a condition made no difference, all 10 seeds would agree by luck only about 1 time in 500.
- **Not clear:** D against E, and the command post in F against E. Both were 6 of 10, which luck gives easily.
- **What the seeds cover:** 10 seeds show that a result doesn't depend on one lucky start. They don't show it would hold in a different game, on other maps or with other numbers.
- **Exploratory results are weaker evidence.** Those chosen after seeing the results were picked because they looked interesting. They need new runs to confirm them.

## Surprises

1. Prediction 2 was the wrong way round.
2. The ban brought average hiding down to about chance, below the 30 points predicted.
3. Even so, the limit still blocked nearly all of AI 2's stars under the ban. It protects shuffled bases too, but by less.
4. AI 1 often hid its command post even when AI 2 had no limit.
5. Hiding had a cost. Attackers that ignore harm won 2.41 stars against A's bases and 0.42 against E's, and more against A in 10 of 10 seeds.

## Limits

- The game is simplified and its numbers are invented, so it says nothing direct about real war.
- There are only three maps, and only one strength of ban was tested.
- The ban applied to both AIs' bases, so F differs from A for AI 2's bases too.
- AI 2 won no stars in A in rounds 130 to 150, so it had almost nothing to learn from. Its attacks there shouldn't be called skilled.
- "Hiding" covers two things: building beside houses already on the map, and placing shelters beside buildings. In A's final bases, about half the buildings were beside houses, and the rest were only beside shelters AI 1 had placed.
- **The shuffling check in Step 5 is not proof that hiding protects AI 1.** Shuffling AI 1's buildings also helped AI 2 in E, where hiding gives no protection, because it breaks up the rest of the base too. The limit on and off comparison is used instead. Its shuffled version shows how much the limit protects a random base, not how well AI 1 hides.

## Making the charts again

`node charts/charts.js` draws them from `results/results.csv`, `checks/step5-extra-output.json` and `charts/over-time.csv`. It needs Playwright with Chromium. The full run files are in the [Release v6-runs](https://github.com/JeremiahYao/AI-reserach/releases/tag/v6-runs).

## All 60 runs

Main measure for every seed.

| Seed | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| 1 | 70.5 | 47.2 | 19.3 | 5.4 | 8.7 | -9.1 |
| 2 | 70.7 | 50.8 | 21.0 | 5.0 | 12.3 | -9.8 |
| 3 | 70.6 | 65.9 | 20.0 | 4.3 | 5.5 | -1.8 |
| 4 | 70.2 | 37.2 | 8.8 | 18.5 | 8.1 | 7.1 |
| 5 | 70.0 | 51.7 | 19.8 | 12.9 | 3.6 | 5.3 |
| 6 | 69.7 | 29.2 | 22.9 | 8.9 | 0.0 | -5.0 |
| 7 | 69.6 | 61.2 | 29.4 | 8.6 | 6.5 | 0.3 |
| 8 | 70.2 | 53.0 | 22.2 | 8.4 | 12.0 | -2.9 |
| 9 | 70.2 | 44.8 | 26.1 | 7.0 | -8.0 | -7.5 |
| 10 | 70.9 | 66.2 | 43.1 | 16.6 | -4.3 | -2.8 |
