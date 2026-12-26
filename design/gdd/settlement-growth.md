# Settlement Growth

> **Status**: Approved
> **Author**: Claude, from the user's decision of 2026-12-24
> **Last Updated**: 2026-12-24
> **Implements Pillar**: 5 (You Decide, the Village Grows), 2 and 4

> **Quick reference** — Layer: `Core` · Priority: `MVP` · Key deps: `World Map, Households, Buildings and Production`

**The user's decision:** the player does not place buildings. The player decides that the village
needs more firewood, and how to get it. Where things end up is worked out by the game, in a
natural way that is new in each playthrough. The rest of this document is how, approved the same day.

All numbers are starting values. None has been playtested.

> **Proposed change, not approved:** `land-and-council.md` would replace rules 1 to 6 and the tables of
> ways, after the user found them too much like pressing buttons.

## Overview

The player governs through **needs** and **ways**. A need is something the village lacks or wants
more of, such as firewood. A way is one method of meeting it, with a cost and a catch. When a way
needs a building, field or path, the villagers choose the site themselves, from the land, the
paths and the character of their settlement. Rival lords use the same system.

## Player Fantasy

You are the lord, not the builder. You say "we will not freeze this year", choose how, and later
notice that a lane has grown up towards the forest.

## Detailed Rules

### Needs and ways

1. The needs in milestone 1 are **Food**, **Firewood**, **Timber**, **Homes** and **Storage**. Each
   shows what is in store, what is used, and how long it lasts.
2. The player opens a need and sees 2 to 5 ways to meet it. Each way shows:
   - what it costs: materials, building work, and hands taken from other work;
   - when it starts to help, and how much it gives;
   - its catch, in one sentence;
   - roughly where: "by the old wood in the west, a long walk". Never an exact spot to approve.
3. The player picks a way and, where it makes sense, how much. That is the whole order.
4. A way that cannot be used is shown with the reason: "no water within reach".
5. The player also sets how many hands go to each kind of work. Who goes is decided by the village.
6. The village warns about a need and can suggest a way. It never starts one unasked.
   Paths, fences, gardens and clutter appear by themselves and cost nothing.

### Example: more firewood

| Way | Costs | Helps from | Catch |
|---|---|---|---|
| Send more hands to the camps we have | Hands | Tomorrow | Only if a camp has places left |
| Open a new woodcutters' camp | 6 timber, 3 worker-days, 2 hands | A few days | The forest near it shrinks |
| Collect fallen wood | Hands only, 2 firewood per worker-day | Tomorrow | Half the yield, not in Winter |
| Burn less | Nothing | Today | Homes are half heated, wellbeing falls |
| Buy from a neighbour (milestone 2) | Goods or silver | When the cart arrives | You depend on them |

### Ways for the other needs in milestone 1

| Need | Ways |
|---|---|
| Food | More grain fields · peas · gatherers' hut · fishing hut · smaller rations |
| Timber | More hands · new camp · take down an unused building |
| Homes | Build a cottage · let a household share for a season |
| Storage | Granary · storehouse · eat or use the surplus |

### How a site is chosen

7. Every place in reach that is allowed gets a score:
   - **Work:** close to what it needs (trees, water, good soil, other fields).
   - **Village:** close to the hall and beside a path, as strongly as the settlement's form says.
   - **Neighbours:** homes keep the usual gap to each other.
   - **Ground:** homes and stores avoid the best soil.
8. One of the best-scoring places is drawn at random, with better ones more likely. The draw comes
   from the world's seed, so a saved game always continues the same way.
9. The draw is made once for each kind of building and kept until one of that kind is built.
   Cancelling and ordering again gives the same site.
10. The building turns its door to a path if one touches it, otherwise towards the hall.
11. People then wear a **path** from the door to the hall by the easiest route. Existing paths are
    easier, so routes join and grow into lanes.
12. A **field** grows outward from a good spot near other fields until it has 64 connected tiles,
    following good soil. Fields are therefore not perfect squares.
13. If there is no open ground for a field, the way becomes "clear forest for a field": 3 times the
    work, and it yields timber.

### What makes each settlement different

14. The land is new in every world.
15. Each settlement gets a **form** when it is founded, drawn from the seed and weighted by the land:

| Form | Looks like | More likely when |
|---|---|---|
| Row | Homes along a road or river | A road or river runs through |
| Green | Homes around an open common | Open, flat land |
| Cluster | Tight around the hall | Little open land |
| Scattered | Farms apart, each by its land | Good soil in many patches |

16. The form never changes rules or costs. It only changes scores.
17. The first families arrive along a track that crosses the land. It is the first path.

### Removing buildings

18. The player can **give up** a camp, hut or store from its panel. Half the materials return.
19. A camp whose trees are gone asks to move. If the player agrees, it finds a new site at half cost.

## Formulas

**Site score** `= work + village + neighbours + ground`

- `work = 0.06 * trees within 6 tiles - 0.12 * distance to hall` for a camp; other kinds are alike
- `village = front * (1 if beside a path else 0) - 0.12 * close * distance to hall`
- `neighbours = -0.35 * |distance to nearest home - 2 - gap|`, homes only
- `ground = -2 * average fertility / 100`, except for fields

| Form | `front` | `close` | `gap` |
|---|---|---|---|
| Row | 3.0 | 0.5 | 1 |
| Green | 0.8 | 0.3, plus a pull towards a ring 6.5 tiles from the hall | 1 |
| Cluster | 0.8 | 1.6 | 1 |
| Scattered | 0.4 | 0.45 | 6 |

**Draw:** among the 12 best places, those within 1 point of the best. Chance is proportional to
`exp(2 * (score - best))`, so a place 1 point worse is about 7 times less likely.

**Path cost per tile:** path 0.5, open ground 1, forest 1.6, plus up to 0.25 for good soil.
Water can only be crossed at a ford or a bridge.

## What Was Tried

A throwaway script (not in the repository) ran these scores on 24 small random worlds with 10 homes,
4 fields and 4 other buildings each. No two pictures looked alike, and the same seed gave the
same village. Only the scattered form was clearly recognisable; row, green and cluster looked too
much alike and need stronger scores. All but one building found a site. In 9 of the 24 worlds a field did not find
64 open tiles because of forest, which is why rule 13 exists. Homes sometimes filled the space
next to the hall; whether that looks right needs real art.

## Edge Cases

- **No allowed place in reach:** the way is shown as not possible, with the reason.
- **The site is lost before work starts** (flood, another building): a new one is chosen, and the
  player is told.
- **A site would cut off a home or workplace:** not allowed.
- **A site has no route to the hall:** not allowed.
- **Two realms want the same ground:** the first order gets it.
- **The player dislikes a site:** they can give the building up. There is no way to choose another
  spot directly; this is intended.

## Dependencies

- Depends on: `world-map.md` (land, paths, distance), `households.md` (hands),
  `buildings-and-production.md` (costs, footprints).
- Used by: `farming-and-food.md` (fields), and later Rival Lords, Trade, Military (walls), Growth.
- Drawing: buildings face any of four ways, see `design/art/art-bible.md`.

## Tuning Knobs

| Knob | Start | Safe range | Affects |
|---|---|---|---|
| `site_candidates` | 12 | 4 to 30 | How surprising placement is |
| `site_choice_sharpness` | 2 | 1 to 5 | Sensible against surprising |
| `path_reuse_cost` | 0.5 | 0.3 to 0.9 | Few shared lanes against many small ones |
| `reach` | 20 tiles | 12 to 30 | How far the village spreads |
| `clear_forest_factor` | 3 | 2 to 5 | Cost of making fields in forest |

## Acceptance Criteria

- [ ] No screen or command lets the player or a rival give a tile for a building.
- [ ] Each need offers at least two usable ways at the start of the game.
- [ ] The same seed and orders always give the same village.
- [ ] Over 200 worlds with one fixed list of orders, no two villages have the same layout.
- [ ] In the same 200 worlds, every building and field has a walkable route to the hall.
- [ ] Ordering, cancelling and ordering again gives the same site.
- [ ] In a blind test, people name the right form from a picture at least 7 times in 10.
- [ ] After choosing a way, the amount it gives in its first full season is within 20 % of what
  was shown.

## Open Questions

- Should the player give broad wishes, such as "keep the forest by the river"? Left out for now.
- Walls and castles: does the player choose their size and strength only, or also what they
  enclose? To be settled with Military.
