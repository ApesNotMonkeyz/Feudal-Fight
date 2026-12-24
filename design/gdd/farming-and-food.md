# Farming and Food

> **Status**: Approved
> **Author**: Claude, for the user
> **Last Updated**: 2026-12-24
> **Implements Pillar**: 1 and 3

> **Quick reference** — Layer: `Core` · Priority: `MVP` · Key deps: `Time and Seasons, World Map, Households`

All numbers are starting values, chosen so the example year in `farming-and-food.md` works out.
None has been playtested.

## Overview

Fields give most of the year's food in one short harvest, and wear out if sown every year.
Gathering, fishing and hunting fill the gap in the warm months. The player balances hands between
fields, wood and building, then lives with the result through winter.

## Player Fantasy

Standing in front of a full granary on the last day of autumn.

## Detailed Rules

1. A **field** is 64 connected tiles, laid out by the village (`settlement-growth.md`). Each year
   the player sets how many fields get grain, peas or rest. The most worn fields rest first.
2. **Sowing** happens in Spring. A field needs ploughing (64 tiles at 8 per worker-day) and
   sowing (64 tiles at 16 per worker-day): 12 worker-days, plus 48 seed.
3. Crops grow through Summer without work.
4. **Harvest** happens in Autumn at 6 tiles per worker-day: about 11 worker-days per field.
   Standing crop is lost when Winter begins.
5. Fertility changes after the year: grain -20, peas 0, fallow +40.
6. Grain and peas each count as 1 food per unit. Seed is taken from the same store; the interface
   warns before seed grain is eaten.
7. **Gathering** gives 4 food per worker-day in Spring, Summer and Autumn, none in Winter. Each
   berry or mushroom place supports 2 workers.
8. **Fishing** gives 3 food per worker-day, 1 in Winter. A fishing hut has 2 places.
9. **Spoilage** per day: grain and peas 0.5 % in a granary, 3 % outside. Gathered food and fish
   5 %, halved in Winter.
10. People eat what spoils fastest first.

Milling and baking belong to the village stage: they turn 4 grain into 5 food.

## Formulas

**Yield** `Y = tiles_harvested * base * fertility / 100 * weather`

- `base`: grain 3.5, peas 2.5
- `weather`: 0.8 to 1.15, from the growing season; 1.0 is normal, and it is 1.0 in the first year
- Example: grain at fertility 80 gives `64 * 3.5 * 0.8 * 1.0 = 179.2`.

**Seed** `= 0.75 * tiles`, 48 per field.

### Example year: 5 households, 20 people, fertility 80, normal weather and winter

| Fields of grain | Harvest | Needed for Autumn, Winter and next seed | Left over |
|---|---|---|---|
| 2 | 358 | 480 + 96 = 576 | -218 |
| 3 | 538 | 480 + 144 = 624 | -86 |
| 4 | 717 | 480 + 192 = 672 | +45 |

Spoilage is not in the table. For three fields it is about 40, so three fields need roughly 125
more food from Autumn gathering and fishing, about 32 worker-days beside the 32 of harvest.

Before the first harvest, 20 people eat 480 in Spring and Summer. With 300 food at the start and
144 used as seed, 324 must be gathered: 81 of the 240 worker-days in those seasons. Sowing three
fields takes 36. That leaves 123 for clearing land, wood and building, and fuel for the year
takes 45. The starting food lasts just under 8 days after sowing, so gathering cannot wait.

**What this creates:** three fields is enough only with a busy Autumn, two is hunger before Spring,
four gives room for a small surplus to trade.
Fertility holds only with one resting year for every two of grain, so sowing three fields every
year takes four or five fields in all. That is the first reason to grow.

## Edge Cases

- **Too little seed:** the field is sown in part, tile by tile, and yields in proportion.
- **A field is sown late:** any tile not sown by the end of Spring lies fallow and gains fertility.
- **Fertility limits:** clamped to 0 and 100. At 0 a field yields nothing.
- **Field on mixed ground:** each tile has its own fertility.
- **Store full:** the rest lies outside and spoils at the outside rate.
- **The setting is changed after sowing:** the seed is lost, after a warning.

## Dependencies

- Depends on: `time-and-seasons.md`, `world-map.md` (fertility), `households.md` (hands, eating).
- Uses: `buildings-and-production.md` (granary, farmstead, hut),
  `settlement-growth.md` (where fields lie).
- Used by: later Trade (surplus), Military (supplies), Events (frost, wet harvest).

## Tuning Knobs

| Knob | Start | Safe range | Affects |
|---|---|---|---|
| `grain_base_yield` | 3.5 | 3 to 5 | Whether three fields are enough |
| `seed_per_tile` | 0.75 | 0.5 to 1 | Cost of a bad year |
| `gather_per_worker_day` | 4 | 2 to 5 | How much fields matter |
| `fertility_loss_grain` | 20 | 10 to 30 | Pressure to rest fields |
| `fertility_gain_fallow` | 40 | 20 to 60 | How many extra fields are needed |
| `spoil_granary` | 0.5 % | 0.2 to 2 % | Value of storage and trade |

## Acceptance Criteria

- [ ] The three cases in the example table match the simulation within 1 unit, spoilage off.
- [ ] A scripted sensible player survives year one in at least 95 of 100 seeds.
- [ ] A scripted player who sows two fields and gathers nothing in Autumn runs out of food before
  Spring in every seed.
- [ ] Grain every year on one field yields less each year. The cycle grain, grain, fallow returns
  to the same fertility every third year.
- [ ] Total food created minus eaten, sown and spoiled equals the change in stores, every day.

## Open Questions

- Livestock: a strong medieval element, left for the village stage. Agree?
