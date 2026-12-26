# Buildings and Production

> **Status**: Approved
> **Author**: Claude, for the user
> **Last Updated**: 2026-12-24
> **Implements Pillar**: 3 and 4

> **Quick reference** — Layer: `Core` · Priority: `MVP` · Key deps: `World Map, Households`

All numbers are starting values, chosen so the example year in `farming-and-food.md` works out.
None has been playtested.

## Overview

Buildings turn land and hands into goods, shelter and storage. Each occupies tiles, costs
materials and work, and has places for workers. The hamlet set is small on purpose: every building
must be worth recognising from all four sides.

## Player Fantasy

A muddy clearing slowly becomes a place with a name.

## Detailed Rules

1. Buildings come from a choice the player makes to meet a need. The village chooses the site and
   facing (`settlement-growth.md`). The player never places a building.
2. Materials are reserved at once and carried to the site. Unassigned workers do the work.
3. A building has a **footprint**, a **cost**, **work** in worker-days, **places** for workers, and
   at most one **recipe** at a time.
4. Production is settled once a day: `places filled x rate x travel factor x mood`.
5. A building without inputs, workers or storage room stops and shows which one is missing.
6. Goods belong to the realm. Storage limits are the sum over storage buildings, per kind.
7. Giving a building up returns half the materials.

### Hamlet buildings (milestone 1)

| Building | Footprint | Timber | Work | Places | Does |
|---|---|---|---|---|---|
| Hall | 3 x 3 | given | given | 0 | Seat of the realm. Stores 400 food, 100 goods, as well as a granary does |
| Cottage | 2 x 2 | 12 | 6 | 0 | Home for 1 household |
| Granary | 2 x 2 | 16 | 8 | 0 | Stores 600 grain and peas |
| Storehouse | 3 x 2 | 14 | 7 | 0 | Stores 300 timber, firewood and stone |
| Woodcutter | 2 x 2 | 6 | 3 | 2 | Fells trees within 12 tiles |
| Gatherer's hut | 1 x 2 | 4 | 2 | 2 | Gathers within 12 tiles |
| Fishing hut | 1 x 2 | 6 | 3 | 2 | Must touch water |
| Farmstead | 3 x 2 | 14 | 7 | 6 | Works up to 6 fields within 20 tiles |

Start: hall, 5 cottages, farmstead, 300 food, 40 timber, 30 firewood, one field already cleared.
Clearing another field of grass takes 4 worker-days, in forest 12.

### Goods in milestone 1

Food: grain, peas, gathered food, fish. Materials: timber, firewood, stone.

Later stages add few goods, each with several uses: flour and bread, wool and cloth, iron and
tools, ale, salt, silver.

## Formulas

**Woodcutting:** one worker-day at a camp gives 4 firewood or 2 timber, as the player sets.
Collecting fallen wood without a camp gives 2 firewood. One tree gives
8 firewood or 4 timber.

**Fuel for a year** `F = households * (12 * 0.5 + 12 * 0.5 + 12 * 2 * S)`

- `S`: winter severity. Example: 5 households, normal winter: `5 * 36 = 180` firewood, 45
  worker-days. In the hardest winter (`S = 1.5`): 240 firewood, 60 worker-days.

**Build time in days** `= work / (builders * mood)`, doubled in Winter. At most 4 builders per site.

## Edge Cases

- **Materials run out in the middle of building:** cannot happen; they are reserved first.
- **Two sites want the same timber:** the first ordered gets it. The other waits and says so.
- **Trees in reach are gone:** the woodcutter stops and shows it.
- **Storage is given up while full:** the goods lie outside and spoil at the outside rate.

## Dependencies

- Depends on: `world-map.md` (tiles, distance), `households.md` (workers, mood),
  `time-and-seasons.md` (winter build speed).
- Used by: `settlement-growth.md` (costs, footprints), `farming-and-food.md` (storage, farmstead, huts), `households.md` (homes, fuel),
  later Trade, Military, Growth.
- Drawing: each building needs four views, see `design/art/art-bible.md`.

## Tuning Knobs

| Knob | Start | Safe range | Affects |
|---|---|---|---|
| `firewood_per_worker_day` | 4 | 2 to 6 | How much labour winter costs |
| `granary_capacity` | 600 | 300 to 1000 | When a second one is needed |
| `give_up_return` | 0.5 | 0.25 to 0.75 | How costly mistakes are |
| `work_radius` | 12 | 8 to 20 | How spread out a hamlet is |

## Acceptance Criteria

- [ ] Every building in the table can be built, worked and given up in all four facings.
- [ ] With 180 firewood at the start of the year and no more, 5 households stay warm through a
  normal winter, and run short in a hard one.
- [ ] Each cause of stopping shows its own sign in the world.
- [ ] All values in this document load from data files; changing one needs no code change.
- [ ] A rival realm can build each one with the same cost and time.

## Open Questions

- None. Placement was settled by the user on 2026-12-24.
