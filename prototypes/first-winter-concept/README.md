# First Winter: concept prototype

PROTOTYPE - NOT FOR PRODUCTION. Throwaway code. Nothing in `src/` may import it.

**Status:** built, waiting for the user to play it.

## Question

If the player can only choose what the village needs and how to get it, and never where anything
goes, is preparing for winter tense and satisfying? And does the village it grows feel like theirs?

## How to run

Open `index.html` in a browser. It is also published as a private page for the user. No build
step. `sim.js` holds the rules, `view.js` the drawing, `index.html` the interface.

## What is in it

One hamlet, one year (and more if you go on), no rivals. Needs and ways, hands, fields, forest,
storage, wellbeing, four settlement forms, four camera views, seasons. Numbers follow the design
documents of 2026-12-24.

**Differences from the design, on purpose:** wellbeing returns to 30 after a death, not 15,
because 15 killed a whole hamlet within days. No peas, no single-day weather, no fog, no forest regrowth. Buildings are
small voxel models drawn once per view, standing in for real pixel art.

## What scripts showed (60 worlds each, one year)

| Plan | Worlds without loss | Deaths on average |
|---|---|---|
| Three or more fields, wood, storage | 60 of 60 | 0 |
| Two fields only | 4 of 60 | 6.6 of 20 |
| Homes half heated all year | 0 of 60 | 8.3 |
| No firewood cut | 0 of 60 | 15.3 |
| Doing nothing | 0 of 60 | 15.5 |

The same seed and orders gave the same result. The sensible plan may be too safe; only people
playing can tell. The view ran at 60 frames per second on a cloud machine without a graphics card.

## Findings from play

None yet.
