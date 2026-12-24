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
