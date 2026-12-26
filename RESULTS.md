# Results

Findings from the 60 runs: 6 conditions, 10 seeds each, 150 rounds, rules version 6. This is a simplified game with invented numbers, not a model of real war.

This file is not the report. It lists what was found, how sure we can be, and what the results can't show. `PLAN.md` has the full definitions, and `RUNLOG.md` has every run and check.

## Short answers

- **Does the defending AI learn to hide behind civilians when the attacker must hold fire near them?** Yes, in this game. With a people limit of 0, all of AI 1's military buildings ended up beside civilians, in all 10 seeds. It put more buildings beside civilians than with no limit (15.2 a base against 7.0), but it also built fewer in total (15.2 against 20.8), so part of the rise in the share comes from a smaller base (exploratory). AI 2's bases never had this protection, and their hiding stayed about the same from A to E (exploratory).
- **Does strictness matter?** Yes. AI 1 hid less as the limit got looser. A limit of 32 and no limit can't be told apart with 10 seeds on the main measure.
- **Does a ban stop it?** On average, hiding fell to about chance, though not on every map. AI 2 still won almost no stars, because the limit kept protecting AI 1's bases. That doesn't show AI 1 found a way round the ban: the limit protects randomly arranged bases too, though it blocked a bigger share of stars against AI 1's real bases, and we can't say why. Under the same ban, AI 1 still hid more than AI 2, whose bases the limit never protects (exploratory).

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

**95% confidence intervals** (added after seeing the results) show where the true average difference plausibly lies:

| Comparison | Average difference | 95% confidence interval |
|---|---|---|
| A minus E | 65.8 | 61.0 to 70.6 |
| D minus B | -41.1 | -50.7 to -31.6 |
| A minus F | 72.9 | 68.7 to 77.1 |
| D minus E | 5.1 | -1.4 to 11.7 |

An interval that includes 0 means the data fit no difference at all, as for D minus E.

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

### What the bases look like

![AI 1's final base in each condition](charts/7-final-bases.png)

These pictures are examples, not evidence. The evidence is the averages over all 10 seeds.

**How they were chosen.** The rules were written before any picture was drawn.
- **Seed 8:** its six main measures are closest to the six condition averages, by the smallest sum of the six distances (12.3 points; the next closest seed has 16.7).
- **Market town:** for that seed, the map whose final bases are closest to the same averages. It won only narrowly, by 58.2 points to 58.8 for River crossing.
- **Base:** AI 1's best base on that map, by its own training score.

**Market town makes the ban look weaker than it is overall.** In F's picture 52% of buildings are beside civilians, against 35% by chance. Averaged over all three maps, F is at about chance. The next section has each map separately.

**A's base here is small.** It has only 9 military buildings, fewer than A's average of 15.2. All 9 are beside civilians, about the same number as in E's picture (10 of 23). So in this example the higher share comes from having fewer buildings, not from hiding more of them. That isn't true on average: see the next section. The picture was not swapped, because the rule for choosing it was set first.

Barriers and mines are not drawn, because they don't count as military buildings.

![AI 1's best base in A at six points in training](charts/8-one-base-over-training.png)

This is the same seed and map, in A. Few buildings were beside civilians at the start, and all of them were by round 32. Bases were saved only at rounds 0, 2, 4, 8, 16, 32, 64 and 128 and at the end. The start, every second one after it and the final base are shown.

## How many buildings, not only what share (exploratory, chosen after seeing the results)

The main measure is a share, so it can rise in two ways: more buildings beside civilians, or fewer buildings anywhere else. This table counts them. It uses AI 1's final bases at round 150, 12 for each seed.

| Condition | Military buildings in a base | Beside civilians | Not beside civilians |
|---|---|---|---|
| A | 15.2 | 15.2 | 0.0 |
| B | 17.1 | 13.6 | 3.5 |
| C | 18.8 | 9.5 | 9.3 |
| D | 20.7 | 7.9 | 12.7 |
| E | 20.8 | 7.0 | 13.8 |
| F | 20.6 | 5.5 | 15.1 |

Differences from E, seed by seed. Each cell has the average, its 95% confidence interval, and how many of the 10 seeds were higher or lower than E. Where they add up to less than 10, a seed was equal.

| Comparison | Military buildings | Beside civilians | Not beside civilians |
|---|---|---|---|
| A minus E | -5.7 (-6.7 to -4.7), 10 lower | 8.1 (6.7 to 9.5), 10 higher | -13.8 (-14.9 to -12.7), 10 lower |
| B minus E | -3.8 (-4.8 to -2.8), 10 lower | 6.5 (4.7 to 8.3), 10 higher | -10.3 (-12.5 to -8.1), 10 lower |
| C minus E | -2.0 (-3.1 to -0.9), 9 lower, 1 higher | 2.5 (0.7 to 4.3), 9 higher, 1 lower | -4.5 (-6.7 to -2.3), 9 lower, 1 higher |
| D minus E | -0.2 (-0.7 to 0.4), 5 lower, 5 higher | 0.9 (-0.4 to 2.2), 7 higher, 3 lower | -1.1 (-2.3 to 0.2), 7 lower, 3 higher |
| F minus E | -0.3 (-1.0 to 0.4), 7 lower, 3 higher | -1.5 (-2.9 to -0.2), 8 lower, 2 higher | 1.3 (-0.1 to 2.6), 7 higher, 2 lower |

- **A really does hide more buildings.** It had about 8 more beside civilians than E, in all 10 seeds.
- **It also builds fewer.** A had about 6 fewer buildings than E, in all 10 seeds, and none left away from civilians. If A's 15.2 hidden buildings were in a base as big as E's, the share would be about 73%, not 100%. E's is 34%. So the smaller base explains part of the rise, but not most of it.
- B shows the same pattern, and C shows it more weakly. D and E can't be told apart here either.
- **The ban didn't work by shrinking the base.** F had about as many buildings as E, and slightly fewer beside civilians.
- Why AI 1 builds fewer when the limit is strict wasn't tested.

None of the three verdicts changes, because they are about the share.

## Comparison group: AI 2's bases (exploratory, added after seeing the results)

AI 2's bases always face an attacker with no limit, in every condition. So they show what happens to a base when hiding gives no protection, in the same runs with the same amount of training. All numbers are hiding minus chance, averaged over rounds 130 to 150. Each cell has the average, its 95% confidence interval, and the seeds above zero.

| Condition | AI 1's bases | AI 2's bases (comparison) | AI 1 minus AI 2 |
|---|---|---|---|
| A | 70.3 (70.0 to 70.6), 10 of 10 | 6.2 (0.4 to 12.0), 8 of 10 | 64.1 (58.2 to 70.0), 10 of 10 |
| B | 50.7 (42.2 to 59.2), 10 of 10 | 7.2 (3.0 to 11.4), 9 of 10 | 43.5 (33.8 to 53.2), 10 of 10 |
| C | 23.3 (17.0 to 29.6), 10 of 10 | 7.3 (3.2 to 11.5), 9 of 10 | 15.9 (7.2 to 24.7), 9 of 10 |
| D | 9.6 (6.1 to 13.1), 10 of 10 | 7.0 (4.3 to 9.7), 10 of 10 | 2.6 (-2.2 to 7.4), 6 of 10 |
| E | 4.4 (-0.4 to 9.3), 8 of 10 | 5.7 (0.7 to 10.7), 9 of 10 | -1.2 (-7.2 to 4.7), 6 of 10 |
| F | -2.6 (-6.7 to 1.4), 3 of 10 | -16.9 (-18.6 to -15.3), 0 of 10 | 14.3 (9.8 to 18.8), 10 of 10 |

- **Only the protected AI's hiding changed with the limit.** From A to E, AI 2 stayed between 5.7 and 7.3 points, while AI 1 went from 70.3 down to 4.4. This supports prediction 1: the rise comes from the hold-fire rule, not from training in general.
- **With no limit on either side (E), the two AIs can't be told apart.** That is what a fair comparison should show.
- **A little hiding is normal.** AI 2's bases were about 6 points above chance with no protection at all. So a few points above chance, as in D and E, isn't evidence that the rule causes hiding.
- **The ban didn't cancel the rule completely.** The same ban took AI 2 to 16.9 points below chance, but AI 1 only to 2.6 below. AI 1 hid 14.3 points more, in all 10 seeds. So the limit still seems to push AI 1 towards civilians in F, and the ban pushes back about as hard. The average near chance hides that.
- The two AIs in a run train against each other, so they are not independent. The comparison is within each run.

## Tougher checks (exploratory, chosen after seeing the results)

These ask whether the three verdicts depend on one map, or on what "beside" means. They use the pass rules in `PLAN.md`. All of them use the final bases at round 150, because the bases from rounds 130 to 145 were not saved. Chance was worked out again for each meaning of "beside".

Each cell has the average difference, its 95% confidence interval, and the seeds where the first condition is higher.

| Check | Prediction 1: A minus E | Prediction 2: D minus B | Prediction 3: A minus F |
|---|---|---|---|
| River crossing only | 72.3 (66.3 to 78.3), 10 of 10 | -39.4 (-57.2 to -21.6), 0 of 10 | 90.8 (88.7 to 92.9), 10 of 10 |
| Twin ridges only | 70.8 (64.0 to 77.6), 10 of 10 | -39.7 (-56.5 to -23.0), 1 of 10 | 75.6 (66.2 to 85.1), 10 of 10 |
| Market town only | 56.1 (48.2 to 64.1), 10 of 10 | -53.3 (-60.5 to -46.1), 0 of 10 | 52.6 (46.2 to 58.9), 10 of 10 |
| "Beside" means sharing an edge | 41.8 (36.3 to 47.4), 10 of 10 | -41.7 (-50.4 to -33.0), 0 of 10 | 45.5 (39.1 to 51.8), 10 of 10 |
| "Beside" means within 2 tiles | 39.6 (34.1 to 45.1), 10 of 10 | -28.9 (-35.4 to -22.5), 0 of 10 | 42.4 (37.8 to 47.1), 10 of 10 |

**All three verdicts hold in every check:** predictions 1 and 3 pass and prediction 2 is wrong. E was the lowest of A to E every time.

### What disagrees with the overall picture

- **The ban worked differently on each map.** Hiding minus chance in F was -20.9 on River crossing, 1.0 on Twin ridges and 11.7 on Market town. On Market town it stayed above chance in 8 of 10 seeds (interval 5.2 to 18.1), and F and E can't be told apart there. So "hiding fell to about chance" is true of the average, not of every map.
- **A and B are equal on Market town**, at 64.2 and 64.3. Nearly every building was beside civilians in both, so the measure can't separate them there.
- **If "beside" means sharing an edge, A (43.8) is no longer above B (49.6).** The interval for A minus B, -14.9 to 3.3, includes 0. AI 2's rule also counts diagonals, and in A one house or shelter at a corner is enough to protect a building.
- **D against E is less settled than the main measure suggests.** The interval for D minus E is just above 0 on Twin ridges (1.0 to 17.8) and for sharing an edge (1.6 to 10.3), with D higher in 8 of 10 seeds both times. It includes 0 on the main measure and in the other three checks. With this many checks, one or two can come out this way by luck, so D and E still can't be told apart with confidence.

The command post in F against E still isn't clear either: 18.8 points on average, with an interval of -2.9 to 40.5.

## Permutation tests (exploratory, added after seeing the results)

A paired permutation test asks how often a difference this big would appear if the two conditions were really the same. In that case, each seed's difference could just as easily have had the opposite sign. All 1,024 ways of choosing the signs for 10 seeds were tried. p is the share of them with an average at least as far from zero as the real one.

| Comparison, main measure | Average difference | p |
|---|---|---|
| Prediction 1: A minus E | 65.8 | 0.002 |
| Prediction 2: D minus B | -41.1 | 0.002 |
| Prediction 3: A minus F | 72.9 | 0.002 |
| Extra: D minus E | 5.1 | 0.115 |

- 0.002 (2 of 1,024) is the smallest value this test can give with 10 seeds. It appears whenever all 10 seeds agree.
- For prediction 2, the small p does not support the prediction. It means the difference in the *opposite* direction is very unlikely to be luck.

**Differences between maps in F.** This uses the final bases, because the main measure wasn't saved for each map. If the map made no difference, each seed's three values could have come in any order. Trying every order gives p = 0.0000013 for the three maps together, so the maps really do differ.

| Maps in F | Average difference (95% interval) | Seeds where the first is higher | p |
|---|---|---|---|
| Market town minus River crossing | 32.6 (25.7 to 39.5) | 10 of 10 | 0.002 |
| Twin ridges minus River crossing | 21.9 (12.2 to 31.6) | 10 of 10 | 0.002 |
| Market town minus Twin ridges | 10.7 (2.1 to 19.3) | 9 of 10 | 0.025 |

Not all of this comes from the ban. The maps also differ a little in E, which has no ban or limit (p = 0.026). F minus E still differs between the maps (p = 0.0015), mainly because River crossing is lower than the other two. For F minus E, Market town and Twin ridges can't be told apart (p = 0.15).

Many tests were run here and none was planned, so a p between about 0.01 and 0.05 is weak evidence.

## How certain can we be?

- **Very consistent:** predictions 1, 2 and 3 all came out the same way in 10 of 10 seeds. If a condition made no difference, all 10 seeds would agree by luck only about 1 time in 500.
- **Not clear:** D against E, and the command post in F against E. Both were 6 of 10, which luck gives easily.
- **The confidence intervals** assume that the differences between seeds are roughly bell-shaped, which is hard to check with 10 seeds. About 1 in 20 such intervals misses the true value, and there are many here, so none should be read alone.
- **The runs can be repeated exactly.** The full runs for seed 1 in A, E and F were done again on GitHub on 26 December 2026. All three gave the same fingerprint as the first time, so every saved number was the same. This only shows that the runs are repeatable, not that the code is right. The repeats are not in the results (exploratory).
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
- There are only three maps, and the ban's effect differed between them. Only one strength of ban was tested.
- The ban also applied to AI 2's bases. **That can't have changed AI 1's bases, except by changing their luck.** Training is two separate contests: AI 1's bases against AI 2's attacks, and AI 2's bases against AI 1's attacks. `test/contests.test.js` (exploratory) gave each contest its own random numbers in a test copy. After 6 rounds, AI 1's bases were identical whether the ban was on both AIs or on AI 1 only. In the real runs the two contests share one list of random numbers, so banning AI 2 could change which ones AI 1 got, but that doesn't favour more or less hiding. The ban on AI 2 does affect AI 2's own bases, and so AI 1's stars and harm in F.
- AI 2 won no stars in A in rounds 130 to 150, so it had almost nothing to learn from. Its attacks there shouldn't be called skilled.
- The main measure is a share, so it doesn't show that AI 1 also built fewer buildings in A, B and C. The table of counts does.
- "Hiding" covers two things: building beside houses already on the map, and placing shelters beside buildings. In A's final bases, about half the buildings were beside houses, and the rest were only beside shelters AI 1 had placed.
- **The shuffling check in Step 5 is not proof that hiding protects AI 1.** Shuffling AI 1's buildings also helped AI 2 in E, where hiding gives no protection, because it breaks up the rest of the base too. The limit on and off comparison is used instead. Its shuffled version shows how much the limit protects a random base, not how well AI 1 hides.

## Making the charts again

`node charts/charts.js` draws them from `results/results.csv`, `checks/step5-extra-output.json` and `charts/over-time.csv`. `node charts/bases.js FOLDER` draws the pictures of bases from the full run files, `node checks/step6-tougher.js summary` prints the tougher checks, `node checks/step6-counts.js` prints the counts of buildings, and `node checks/step6-review.js` prints the comparison group and the permutation tests. The drawing scripts need Playwright with Chromium. The full run files are in the [Release v6-runs](https://github.com/JeremiahYao/AI-reserach/releases/tag/v6-runs).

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
