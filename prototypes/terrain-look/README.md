# Terrain and look test

PROTOTYPE - NOT FOR PRODUCTION. Throwaway code. Nothing in `src/` may import it.

**Status:** built, waiting for the user's reaction.

## Question

Can a flat isometric map look like a British landscape, in the style the user asked for, without the
land hiding or blocking the town? Do trees and ground read as belonging where they grow?

## How to run

Open `index.html` in a browser. No build step. Drag to move, Q and E turn the camera.
`land.js` generates the land, `sprites.js` holds the art, `scene.js` the drawing, `check.js` the checks.
The proposed rules it demonstrates are in `design/art/terrain-and-style.md`.

## What is real and what is not

- Every land is generated from a seed, 96 x 96 tiles. The village is placed by simple rules made for
  this test, not by the settlement rules in the design documents.
- All art is original stand-in art made by code. Buildings are described once as simple solid
  shapes and baked to a flat sprite for each view. The finished game may use drawn sprites instead.
- There are no rules here, only the picture.

## Measured: `node check.js 1 40`, gentle hills

40 seeds gave 33 lands. The other 7 had no good river or village site and are skipped for the next one.

| Check | Result over the 33 lands |
|---|---|
| Trees outside their biome or in water | 0 of 177,230 |
| River stretches that run uphill | 0 |
| Mountain ground (height over 80) | 0 to 10.8 % of a land, 2.4 % on average, none in 5 lands |
| Buildable points hidden behind land, worst view | At most 5 of about 30,000 |
| Home and field points hidden, worst view | 1 of 47,245, in one land |

Trees and houses can still cover what is behind them. The biome check compares where trees stand
with the rules in `design/art/terrain-and-style.md`; it does not prove those rules are right.

On a cloud machine without a graphics card a new land takes 3 to 5 seconds to generate and paint.
The picture is painted in pieces, from the middle outwards.

## Findings from the user

- 2026-12-26, first version (one hand-laid valley ringed by mountains): "very good", but it needs
  biomes so trees match their natural places, and a more British land: larger plains and valleys,
  with occasional mountains where they would naturally form. This version answers that.
