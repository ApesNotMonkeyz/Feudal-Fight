# Land and Council

> **Status**: In Review
> **Author**: Claude, from the user's feedback of 2026-12-26
> **Last Updated**: 2026-12-26
> **Implements Pillar**: 1, 3 and 5

> **Quick reference** — Layer: `Core` · Priority: `MVP` · Key deps: `World Map, Time and Seasons, Farming and Food, Households, Settlement Growth`

**The user's feedback:** the first test "feels more like a click a predefined button, rather than
strategy. We need more thoughtful processes, rather than just clicking a build a farm button."
Fine-tuning of numbers comes later. This document is a proposal, playable in
`prototypes/first-winter-concept/`. If approved, it replaces rules 1 to 6 and the tables of ways in
`settlement-growth.md`. Rules 7 to 19 there, on how the village chooses sites, stay.

## Overview

The lord gives each stretch of land a purpose and shares out too few hands. This happens at a
council at the start of each season, before anyone knows what the weather will do. Buildings,
fields and paths follow from those decisions. Rival lords use the same rules.

## Why the First Test Felt Like Buttons

| Cause | Answer |
|---|---|
| Every way had one fixed result | Results depend on the land and on weather nobody knows yet |
| The same list of clicks was right in every world | Each world offers different land, so the plan must differ |
| Choices did not touch each other | Land, herd, hay, wood, soil and hands pull on each other |
| Everything could be changed at any time | Purposes are set at the council; seed in the ground is spent |
| Nothing came back later | Tired soil, felled woods, broken promises and extra mouths do |

**Test for any new decision:** it must have at least two answers that a good player could defend,
in the same world, for different reasons. If not, the village decides it.

## Player Fantasy

Sitting at the table with people who depend on you, weighing a rich field that may drown against
a poor one that will not.

## Detailed Rules

### Stretches of land

1. The land around a hamlet falls into 5 to 7 named **stretches**, found from height, forest and
   distance. Each has a level: low, slope or high. Levels are measured from the nearest river,
   so they work in a land of broad plains and valleys: water meadow, plain and down. Mountains are
   rare, and no rule needs one near a hamlet.
2. A stretch has one **purpose**. The village decides where in it fields and huts go.
3. Purposes: barley, rye, peas, hay meadow, grazing, cut wood with care, fell the wood, gather and
   hunt, fishing (river only), leave it be.

### The council

4. Each season opens with a council. The game waits. It reports what the last season gave and
   why, and what the old folk expect of the weather.
5. Purposes can only change at a council. Land with seed in it cannot change until after harvest.
6. Hands can move at any time, but hands moved during a season lose that day.
7. The elder can share out the hands sensibly for the chosen purposes. The strategy is in the
   purposes and risks, not in the arithmetic.
8. One building project at a time. A hut that a purpose needs is built by those who work there.

### Weather and signs

9. Each year is wet, fair or dry. Each winter is mild, normal or hard. Both are drawn in secret.
10. Signs point to the truth with a stated chance: 65 % in spring and 85 % in summer for the year,
    70 % in autumn for the winter. The interface always says how often the signs are right.
11. The **outlook** runs the same rules ahead and shows what the plan gives in each kind of year.
    It is a guess: storms, wolves and guests are not in it.

### What pulls on what

12. **Cattle** give milk while they graze, speed the plough, and manure resting fields. They need
    grazing land, and 2 hay a day each in winter. Without hay they die. Slaughter gives meat now
    and a weaker spring.
13. **Woods**: careful cutting gives less and lasts. Felling gives more, with timber, and ends the
    wood. Bare land makes low ground drown worse in wet years. Gatherers need standing trees.
14. **Soil**: barley wears it most, rye less, peas mend it, rest and manure mend it best.

### Matters

15. People bring matters that follow from the state of the village. Each has a price both ways, and
    some return later: the old wood, a family on the road, a storm over a half-cut harvest, a
    harvest feast, wolves by the byre. The game waits for an answer.
16. A promise made to the village is remembered and checked.

## Formulas

**Yield of a field** `= 64 * base * soil * weather * (1 + 0.2 * weeding)`

- `soil = poor + (1 - poor) * fertility / 100`
- `weather = 1 + (table - 1) * risk`. For low land in a wet year, take `0.25 * share of woods felled`
  from the table value, and add 0.35 if it has ditches.

| Crop | `base` | `poor` | `risk` | Seed | Fertility after |
|---|---|---|---|---|---|
| Barley | 5.2 | 0 | 1.0 | 38 | -12 |
| Rye | 4.1 | 0.45 | 0.4 | 32 | -7 |
| Peas | 3.3 | 0.2 | 0.7 | 28 | +12 |

| Weather | Low | Slope | High | Chance |
|---|---|---|---|---|
| Wet | 0.35 | 0.95 | 1.2 | 30 % |
| Fair | 1.0 | 1.05 | 0.9 | 40 % |
| Dry | 1.05 | 0.85 | 0.5 | 30 % |

**Ploughing and sowing** `= 16 / (1 + 0.6 * min(1, cattle / 6))` worker-days a field.
**Winter fuel** is 2 a day per home, times 0.75, 1 or 1.45.

These numbers differ from `farming-and-food.md` and `households.md`, which stay as they are until
this is approved.

## Edge Cases

- **No room for a field:** the purpose is shown as not possible, with the reason.
- **No timber for a hut:** the work goes on at 60 %, and the player is told.
- **Hunger or cold everywhere at once:** at most one death a day and one departure every third day,
  the weakest household first.
- **A family with no home:** wellbeing at most 40 until there is a cottage.

## Dependencies

- Depends on: `world-map.md` (height, forest, river), `time-and-seasons.md`, `households.md`.
- Changes: `farming-and-food.md` (crops, cattle, weather), `settlement-growth.md` (rules 1 to 6),
  `buildings-and-production.md` (byre, smokehouse, ditches, huts).
- The picture must show the three levels, felled and whole woods, cattle and hay.

## Tuning Knobs

| Knob | Start | Safe range | Affects |
|---|---|---|---|
| `sign_spring` | 65 % | 50 to 80 % | How much of the year is a gamble |
| `low_wet` | 0.35 | 0.2 to 0.6 | The danger of the richest land |
| `rye_risk` | 0.4 | 0.2 to 0.7 | Value of playing safe |
| `hay_per_cow_day` | 2 | 1.5 to 3 | How many cattle a village can keep |

## Acceptance Criteria

- [ ] Over 60 worlds, no fixed plan is the best one in more than half of them.
- [ ] The same plan on low land gives at least twice as much spare food in a fair year as in a wet one.
- [ ] Every world has a wood, low land that can be ploughed, and higher land that can be ploughed.
- [ ] A saved game continues exactly as the one that was not saved.
- [ ] People who play can say why they chose as they did, and would choose differently in another land.

## Open Questions

- Is one purpose for each stretch enough, or should large ones be split?
- Seen in the prototype: villages that survive year one often fail in year two or three. Is it
  the numbers, or should the first years be easier?
- Rivals and trade would add "sell the surplus or keep it" to every council (milestone 2).
