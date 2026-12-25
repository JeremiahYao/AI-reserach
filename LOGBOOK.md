23 December (written on 24 December):
Wanted to create a Clash of Clans style game on my computer for fun. Decided to expand it to see how deep learning models will respond when pitted against another model, how defense and attack runs will be like
First version was simple, with cannons, gold storages and a town hall for defense and attackers only get goblins
Deep learning models learnt to clump all the cannons and gold storages together since goblins pathfind to gold-storages, so get wiped out in cannon death zone
Observed that when we rotated an AI's base by 90 degrees, the defense immediately collapsed, from 0 stars to 3 stars

24 December:
Decided to turn this into a reserach project where the game is upgraded into a morden - warfare style game, AIs use morden troops to attack the opposing AI's base
Results show that the attackers got stuck on one army, where there were many other variations possible
Added civillians to the game, AI1 did not get punished for killing civillians while the other got punished for killing Civilians
Added more versitality of troops
AI1 worked out to hide the defenses behind the civillian huts. Since AI2 was did not attack civillians, it scored nothing for the last 60 rounds

Two checks of "chance" gave 34% and 30%. Why did they differ, and why does using more shuffles help?
Both checks were estimating the same number: how often buildings end up beside civilians by pure luck. You find it by shuffling a base at random and counting, but every shuffle comes out a bit different. More shuffles would help as it eliminates the chance of the model being lucky if the same pattern shows up repeatedly

Why must the split code match the original exactly before we change any rules?
Because if we changed the rules along with the code, and then the hiding dropped, we will not be able to find out whether it was the code or rule change that caused this.

AI 1 reached 100% hiding in the pilot. Why isn't that enough to answer your research question yet?
It was only one run, so another random start might turn out differently.
There wasnt a proper comparison either, because i did not run the setup without the hold-fire rule, so cannot be sure that the rule caused the hiding.
I also asked how strictness matters and whether a ban works. The pilot tested neither.
AI 2 had two rules at once, and some of AI 1's attacks were still a little cautious.

Why did you write your predictions, and what would prove them wrong, before the runs started?
Because it would be easy to say that i predicted that after the results were shown

GitHub marked the first test green even though it had failed. What does that teach you about checking results?
Green only meant that every step ran without crashing. It didn't mean the steps did the right thing: the results file had no values in it.

Why does it matter that GitHub's machine and mine gave the same fingerprint?
The fingerprint is a short code made from all the numbers in a run. If even one number changes, the code changes. A match means both computers got exactly the same run, so the machine isn't affecting your results and anyone can repeat them. It doesn't prove the code is right, only that it's repeatable.

1. Why could the old rule reward harming people first?
The old rule counted only the people still unharmed near a target. Once enough of them were harmed, the building became legal to shoot, so harming people could unlock targets. The new rule counts who was there at the start, so harming people never helps.

2. Why are two rules hard to explain?
AI 2 had a reason to hold fire and also lost points for harm. If AI 1 hid more, which one caused it? Even with no hold-fire rule, the lost points could still make hiding pay off, so condition E wouldn't be a fair comparison.

3. Why is 32 still strict for missiles?
Each house or shelter holds 8 people, so going over 32 takes 5 of them.

Normal weapons count people within one tile, an area of 9 tiles. Fitting 5 homes in there is rare.
Missiles also count everyone in the blast, about 37 tiles. Fitting 5 homes in there is much easier.

25 December, 9.38 am, before looking at any results:
Prediction 1: I'm 60% sure, because my reasoning was in A, AI 2 can't shoot near anyone, so AI 1 can use civilians as protection. In E, civilians give no cover, so there's little reason to hide.
Prediction 2: I'm 50% sure, because my reasoning is that when a building needs more people beside it, AI 1 packs its base tightly around a few crowded spots, so nearly everything ends up beside people. B is lower because having 2 homes beside a building often happens by luck.
Prediction 3: I'm 40% sure, because i am not sre what the AI will think, if the lost points are worth it and even if there is a loophole it can exploit
The one I'm least sure of is 3
