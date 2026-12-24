# World Map

> **Status**: In Review
> **Author**: Claude, for the user
> **Last Updated**: 2026-12-24
> **Implements Pillar**: 2 and 4

> **Quick reference** — Layer: `Foundation` · Priority: `MVP` · Key deps: `Time and Seasons`

All numbers are starting values, chosen so the example year in `farming-and-food.md` works out.
None has been playtested.

## Overview

The world is one continuous square grid drawn as isometric diamonds. Every realm lives on it.
Towns, fields, roads, caravans and armies share the same tiles, so there is no separate strategy
map. The camera has a fixed angle and turns in four steps of 90 degrees.

## Player Fantasy

You can look past your last field and see your neighbour's smoke.

## Detailed Rules

1. The map is a grid of tiles. Milestone 1 uses 96 x 96. The Region uses up to 256 x 256.
2. A tile has a **ground** (grass, forest floor, marsh, rock, water), a **fertility** from 0 to
   100, an optional **feature** (trees, berry bush, stone, ore), and an optional road or building.
3. Land is flat for the game's rules. Hills and rivers are areas of tiles that block or slow.
   There are no height levels in this version.
4. Worlds are generated from a seed: water, then fertility, then forests, then resources, then
   starting places.
5. Each realm starts with a fair place: within 20 tiles there is fresh water, at least 6 fields'
   worth of ground with fertility 60 or more, and at least 150 trees. A world that cannot give
   every realm this is discarded and the next seed is tried.
6. **The camera** pans freely, zooms in whole steps (1x, 2x, 3x) and turns 90 degrees left or
   right. The centre of the screen stays on the same tile when turning.
7. **Turning changes only the picture.** Facing, position, distance and rules never depend on
   the current view.
8. Anything hidden behind a tall building can be found by turning, and by a key that shows
   buildings as outlines.
9. A realm sees tiles near its people and buildings, and remembers what it saw. This applies to
   rivals too.
10. Trees cut by a woodcutter leave a stump. Forest edges regrow slowly.

## Formulas

**Travel factor** `T = clamp(1 - 0.02 * max(0, d - 10), 0.4, 1.0)`

- `d`: walking distance in tiles from a household's home to its workplace
- Range 0.4 to 1.0. Example: 25 tiles gives `1 - 0.02 * 15 = 0.7`, so 70 % output.
- A road tile counts as half a tile of distance.

**Regrowth:** an empty tile beside at least 3 tree tiles has a 2 % chance each Spring day.

## Edge Cases

- **Workplace cannot be reached:** no output, and the building shows a "no path" sign.
- **Turning while placing a building:** the building stays on its tile and keeps its facing.
- **100 seeds in a row fail rule 5:** generation stops with an error that names the seeds.
- **Trees grow only on empty tiles,** never on a road, a field or a building site.

## Dependencies

- Depends on: `time-and-seasons.md` (seasonal look, regrowth days).
- Used by: `households.md` (distance), `farming-and-food.md` (fertility),
  `buildings-and-production.md` (footprints, resources), later Trade and Military (routes).
- Drawing: `design/art/art-bible.md`, `docs/architecture/adr-0002-four-way-isometric-view.md`.

## Tuning Knobs

| Knob | Start | Safe range | Affects |
|---|---|---|---|
| `free_distance` | 10 tiles | 5 to 20 | How compact a hamlet must be |
| `distance_penalty` | 0.02 | 0.01 to 0.05 | Value of roads |
| `regrowth_chance` | 2 % | 0.5 to 5 % | Whether wood runs out |
| `start_fertile_fields` | 6 | 4 to 10 | How hard the start is |

## Acceptance Criteria

- [ ] The same seed gives the same map on Linux and in the browser.
- [ ] 200 generated worlds all satisfy rule 5 for every realm.
- [ ] Four turns in one direction return exactly the first picture, with time paused.
- [ ] Saved state is identical whichever way the camera faces.
- [ ] Clicking selects the tile under the pointer in all four views and at every zoom step.

## Open Questions

- Should land have height levels? They look good and cost much in art and drawing. Left out for now.
