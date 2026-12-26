# Terrain and look test

PROTOTYPE - NOT FOR PRODUCTION. Throwaway code. Nothing in `src/` may import it.

**Status:** built, waiting for the user's reaction.

## Question

Can a flat isometric map look like hills, valleys and mountains, in the style the user asked for,
without the land hiding or blocking the town?

## How to run

Open `index.html` in a browser. No build step. Drag to move, Q and E turn the camera.
`land.js` holds the map, `sprites.js` the art, `scene.js` the drawing, `check.js` one measurement.
The proposed rules it demonstrates are in `design/art/terrain-and-style.md`.

## What is real and what is not

- The layout is laid by hand. In the game, villagers choose the places.
- All art is original stand-in art made by code. Buildings are described once as simple solid
  shapes and baked to a flat sprite for each view. The finished game may use drawn sprites instead.
- There are no rules here, only the picture.

## Measured (`checkHidden()` in the console)

Points a quarter tile apart, all four views. This counts land hidden by land; trees and houses
can still cover what is behind them.

| Hills | Buildable land hidden, worst view | Home and field points hidden, worst view |
|---|---|---|
| Gentle | 9 of 28,687 | 0 of 5,933 |
| Bold | 130 of 28,687 | 6 of 5,933 |

On a cloud machine without a graphics card, a new view took 0.6 to 1.7 seconds to paint and a
frame about 7 ms. The other three views are painted ahead on wide screens. The 100 ms target for
turning in ADR-0002 (PR 3) is only met for a view that is already painted.

## Findings from the user

None yet.
