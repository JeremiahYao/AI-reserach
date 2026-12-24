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
