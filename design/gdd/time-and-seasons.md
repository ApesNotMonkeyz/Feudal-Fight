# Time and Seasons

> **Status**: In Review
> **Author**: Claude, for the user
> **Last Updated**: 2026-12-24
> **Implements Pillar**: 1 (Winter Comes for Everyone)

> **Quick reference** — Layer: `Foundation` · Priority: `MVP` · Key deps: `None`

All numbers are starting values, chosen so the example year in `farming-and-food.md` works out.
None has been playtested.

## Overview

One calendar drives the whole world. A year has four seasons of 12 days. The player can pause
and change speed at any time, and can build and give orders while paused. Weather varies around
what the season makes normal, and is the same for every realm in the region.

## Player Fantasy

You feel the year turning. Autumn is a race, winter is a held breath, and the first thaw is
relief.

## Detailed Rules

1. A year is 48 days: Spring, Summer, Autumn, Winter, 12 days each. Day 1 is the first of Spring.
2. The simulation advances in fixed **ticks**. A day is 240 ticks. At normal speed 8 ticks run
   per second, so a day lasts 30 seconds and a year 24 minutes.
3. Speeds are pause, 1x, 2x and 4x. Speed changes how many ticks run per second, never what a
   tick does.
4. At the end of each day, systems settle in this fixed order: weather, work and production,
   spoilage, eating, heating, wellbeing, arrivals and departures. Every realm takes
   part in each step. The realm that goes first changes from day to day, so none is favoured.
5. Each winter gets a **severity**, drawn when Autumn begins. Signs in the world (early geese,
   thick wool) show whether it will be mild, normal or hard, but not the exact value.
6. Each day has one weather: clear, rain, storm, frost or snow. Frost and snow occur only in
   late Autumn, Winter and early Spring.
7. The ground is **frozen** in Winter: no ploughing, sowing or gathering. Building takes twice
   as long.

| Season | Work that matters | Fuel per household per day |
|---|---|---|
| Spring | Plough and sow | 0.5 |
| Summer | Build, gather, cut wood | 0 |
| Autumn | Harvest, store | 0.5 |
| Winter | Craft, repair, bargain, endure | 2.0 x severity |

## Formulas

**Winter severity** `S = clamp(1.0 + 0.5 * r, 0.75, 1.5)`

- `r`: random from -1 to 1, triangular around 0, from the world's seeded generator
- Range 0.75 to 1.5. Example: `r = 0.4` gives `S = 1.2`, so 2.4 fuel per household per day.
- Mild is below 0.9, hard is above 1.15.

**First winter** is capped at 1.0, so a new player never meets a hard one first.

## Edge Cases

- **Order given while paused:** accepted at once, takes effect on the next tick.
- **The computer cannot keep up at 4x:** fewer ticks run per second. No tick is skipped or merged.
- **Crop still standing when Winter begins:** lost, see `farming-and-food.md`.
- **Browser tab hidden:** the game pauses.

## Dependencies

- Depends on: none.
- Used by: `world-map.md` (seasonal look), `households.md` (heating, daily order),
  `farming-and-food.md` (seasons, weather), `buildings-and-production.md` (build speed), and
  every later system.

## Tuning Knobs

| Knob | Start | Safe range | Affects |
|---|---|---|---|
| `days_per_season` | 12 | 8 to 20 | Length of a year; food balance scales with it |
| `ticks_per_second` | 8 | 5 to 10 | Real length of a day |
| `severity_spread` | 0.5 | 0.2 to 0.7 | How much winters differ |

## Acceptance Criteria

- [ ] 11,520 ticks advance the calendar exactly one year.
- [ ] The same seed and the same orders give identical state after 5 years at 1x and at 4x.
- [ ] Over 1,000 seeds, severity stays within 0.75 to 1.5 and the first winter never exceeds 1.0.
- [ ] A building ordered during pause appears as a building site before time resumes, and gains
  no progress until it does.

## Open Questions

- Does 24 minutes per year feel right? Milestone 1 answers this.
