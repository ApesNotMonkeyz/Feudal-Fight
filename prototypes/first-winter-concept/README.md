# First Winter: concept prototype

PROTOTYPE - NOT FOR PRODUCTION. Throwaway code. Nothing in `src/` may import it.

**Status:** second version, 2026-12-26. Waiting for the user to play it.

## Question

Does giving land a purpose, under uncertain weather and with too few hands, feel like strategy?

The first version asked whether preparing for winter is tense when the player only picks a need and
a way. **Answer from the user, 2026-12-26:** it "feels more like a click a predefined button, rather
than strategy".

## How to run

Open `index.html` in a browser. It is also published as a private page for the user. No build
step. `sim.js` holds the rules, `view.js` the drawing, `index.html` the interface.

## What is in it

The rules proposed in `design/gdd/land-and-council.md`. One hamlet, no rivals. The drawing is
the first version with small additions; the new look is separate work.

**Missing on purpose:** the byre and smokehouse borrow drawings of other buildings, no fog, no
forest regrowth, no trade.

## What scripts showed

Scripted players, not people. Year one, 60 worlds, scored by food, cattle and deaths at spring:

| Plan | Best in |
|---|---|
| Barley on low ground | 28 |
| Rye on high ground | 15 |
| A bit of everything, wood cut with care | 7 |
| A bit of everything, wood felled | 7 |
| Mostly cattle | 3 |

Over 40 worlds, spare food after year one was 157 in wet years and 478 in fair ones for barley on
low ground, and 347 and 288 for rye on high ground. With no plan at all, about 13 of 20 people died.

- Sound plans lose almost nobody in year one. Over three years only 9 to 18 of 40 worlds stay free
  of deaths, with 5 to 7 deaths on average. The scripts do not adapt, so people may do better.
- The outlook is too hopeful, by about 100 food on average over 30 worlds, partly because storms, wolves and guests are left out.
- Same seed and orders gave the same result, and a saved game continued identically.

## Findings from play

- Version 1: see above.
- Version 2: none yet.
