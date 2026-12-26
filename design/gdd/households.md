# Households

> **Status**: Approved
> **Author**: Claude, for the user
> **Last Updated**: 2026-12-24
> **Implements Pillar**: 1 and 3

> **Quick reference** — Layer: `Core` · Priority: `MVP` · Key deps: `Time and Seasons, World Map`

All numbers are starting values, chosen so the example year in `farming-and-food.md` works out.
None has been playtested.

## Overview

The household is the smallest unit the game simulates. A household has members, a home,
needs and a wellbeing score. It works, eats, keeps warm, grows, leaves or dies out.
The people you see walking are drawn from household state; they are not simulated one by one.

## Player Fantasy

These are families you know by name. Losing one hurts.

## Detailed Rules

1. A household has a surname, 2 to 6 members, and up to 2 **workers**. Milestone 1 starts with
   5 households of 4 members and 2 workers: 20 people, 10 workers.
2. Each household needs a home. Homeless households have wellbeing capped at 40.
3. The player sets how many workers each kind of work gets, not who goes. The village sends those
   who live nearest. A worker without other work helps to build and haul.
4. Every day each member eats 1 **food** from the realm's stores, and each household burns fuel
   as the season demands.
5. Shortage is shared. If stores cannot cover everybody, every household gets the same share.
   (Later systems may let the lord choose who eats.)
6. **Wellbeing** runs from 0 to 100 and starts at 60. Food alone lifts it to 75 at most; the
   rest is for later comforts such as ale, warm clothes and a chapel. It moves once per day by the
   sum of what applies in the table below.
7. At wellbeing 0, one member dies and wellbeing is set to 15. When fewer than 2 members remain,
   the household ends, and a survivor joins another household with room if there is one.
8. A household below 25 for 6 days in a row leaves for another realm, or off the map if none
   is better. Not in Winter: nobody travels in the snow.
9. Each Spring, for every empty home, a new household arrives if average wellbeing is 60 or more,
   at most 2 a year in a hamlet. Where rival realms exist, families come from them first.
10. A household with wellbeing 60 or more and fewer than 6 members gains a child with a 1 %
    chance per day. A child becomes a worker's replacement, not an extra worker, in milestone 1.

| Daily condition | Wellbeing |
|---|---|
| Fully fed | +1, up to 60 |
| Fully fed with two or more kinds of food | +1 more, up to 75 |
| Partly fed | -14 x missing share |
| Not enough fuel | -8 for each firewood the household is missing today |
| No home | -2 |
| Member died this season | -1 |

## Formulas

**Wellbeing** `W' = clamp(W + sum(conditions), 0, 100)`

- Half the fuel in a normal winter: one firewood missing, `-8` per day. Even a content household
  at 75 has its first death on day 10 of 12.
- No food at all but warm: `-14` per day. From 60, first death on day 5.
- Half rations and half the fuel: `-7 - 8 = -15` per day. From 60, first death on day 4.
- A severe winter needs 3 firewood a day. Stores for a normal one leave 1 missing: same as the
  first example.

**Work done per day** `= workers * travel_factor * mood`

- `mood = 0.5 + 0.5 * min(W, 60) / 60`, range 0.5 to 1.0. At wellbeing 60 or more it is 1.0,
  at 30 it is 0.75.

## Edge Cases

- **Exactly enough food for some:** still shared equally; nobody is fully fed.
- **A worker's workplace is given up:** the worker becomes unassigned the same day.
- **Household ends with goods owed to it:** nothing is owed; stores belong to the realm.
- **Last household leaves or ends:** the realm falls. For the player this is a loss.
- **No child or arrival can push a household above 6 members or a home above 1 household.**

## Dependencies

- Depends on: `time-and-seasons.md` (daily order, fuel need, severity), `world-map.md` (travel).
- Uses: `farming-and-food.md` (food), `buildings-and-production.md` (homes, fuel, jobs),
  `settlement-growth.md` (where homes stand).
- Used by: later Military (soldiers), Feudal Order (labour dues), Rival Lords.

## Tuning Knobs

| Knob | Start | Safe range | Affects |
|---|---|---|---|
| `food_per_person_day` | 1 | fixed | The unit all food is measured in |
| `hunger_penalty` | 14 | 8 to 20 | Days until starvation |
| `cold_penalty` | 8 | 4 to 12 | How deadly winter is |
| `leave_threshold` | 25 | 10 to 40 | How soon people give up |
| `arrivals_per_year` | 2 | 1 to 5 | Growth speed |

## Acceptance Criteria

- [ ] With full stores, wellbeing never falls because of food or cold.
- [ ] With no food from wellbeing 60, the first member dies on day 5.
- [ ] Two realms with identical state and orders develop identically, whoever controls them.
- [ ] 800 households settle a day inside the time budget in ADR-0001.
- [ ] No household leaves on a Winter day.

## Open Questions

- Should the player see and follow single named people? Cheap to show, costly to simulate.
