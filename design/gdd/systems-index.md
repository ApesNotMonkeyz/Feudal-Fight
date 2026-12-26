# Systems Index: Feudal Fight

> **Status**: Approved by the user on 2026-12-24. System 17 was added from their change
> **Created**: 2026-12-24
> **Last Updated**: 2026-12-24
> **Source Concept**: design/gdd/game-concept.md

## Overview

One simulation runs every realm on one shared map. Foundation systems give it time and land.
Core systems keep a settlement alive. Strategy systems let realms affect each other. The
player's screen and the rival lords are two different users of the same simulation.

Priority follows the milestones in the concept: `MVP` is First Winter, `Vertical Slice` is The
Neighbour, `Alpha` is The Region, `Full Vision` is the rest.

## Systems Enumeration

| # | System Name | Category | Priority | Status | Design Doc | Depends On |
|---|---|---|---|---|---|---|
| 1 | Time and Seasons | Core | MVP | Approved | design/gdd/time-and-seasons.md | none |
| 2 | World Map | Core | MVP | Approved | design/gdd/world-map.md | Time and Seasons |
| 3 | Households | Gameplay | MVP | Approved | design/gdd/households.md | Time and Seasons, World Map |
| 4 | Farming and Food | Economy | MVP | Approved | design/gdd/farming-and-food.md | Time and Seasons, World Map, Households |
| 5 | Buildings and Production | Economy | MVP | Approved | design/gdd/buildings-and-production.md | World Map, Households |
| 17 | Settlement Growth | Gameplay | MVP | Approved | design/gdd/settlement-growth.md | World Map, Households, Buildings and Production |
| 18 | Land and Council | Gameplay | MVP | In Review | design/gdd/land-and-council.md | 1 to 5, 17 |
| 6 | Town Interface (inferred) | UI | MVP | Not Started | — | 1 to 5, 17 |
| 7 | Save and Load (inferred) | Persistence | MVP | Not Started | — | 1 to 5, 17 |
| 8 | Rival Lords | Gameplay | Vertical Slice | Not Started | — | 1 to 5, 17 |
| 9 | Trade | Economy | Vertical Slice | Not Started | — | 4, 5, 8 |
| 10 | Diplomacy | Gameplay | Vertical Slice | Not Started | — | 8, 9 |
| 11 | Feudal Order (inferred) | Gameplay | Alpha | Not Started | — | 3, 10 |
| 12 | Military | Gameplay | Alpha | Not Started | — | 3, 5, 8, 11 |
| 13 | Events and Hardship | Gameplay | Alpha | Not Started | — | 1, 3, 4 |
| 14 | Growth and Ambitions | Progression | Alpha | Not Started | — | 5, 11 |
| 15 | Sound and Music (inferred) | Audio | Full Vision | Not Started | — | 1, 5, 12 |
| 16 | Onboarding (inferred) | Meta | Full Vision | Not Started | — | 6 |

"In Review" means drafted and waiting for the user. Only the user moves a system to `Approved`.
System 18 answers the user's feedback on the first test, and would change systems 4, 5 and 17.

## Briefs for Systems Not Yet Designed

These set intent and limits, so early systems leave room for later ones. Each becomes a full
document through `/design-system` before it is built.

**Rival Lords.** Each realm has a lord with a temperament (cautious, greedy, proud, pious) and
a yearly plan. The plan answers in order: will my people live through winter, what am I short
of, who can supply it, whom do I fear. It chooses among the same needs and ways as the player, sees only
what a player in its place would see, and records the reason for each major decision so the
player can learn it.

**Trade.** Barter first, silver later. Caravans carry real goods over real distance, and can be
taxed or robbed. A price follows what each side has and needs, so scarcity in one realm is
visible in its offers. Long-term contracts matter most: "20 grain each autumn for salt".

**Diplomacy.** Realms hold an opinion of each other, made only of remembered deeds with a
reason and a date. Agreements are contracts with terms, a length and a price for breaking them:
trade pact, non-aggression, alliance, tribute, marriage. Help in a famine counts for much.

**Feudal Order.** Lords can swear to a stronger lord. A vassal owes goods and soldiers for a
set number of days; the liege owes protection. Either side failing its duty gives the other a
lawful reason to break the oath. Peasants owe labour days, which compete with their own fields.

**Military.** Soldiers are household members taken from work. A levy raised at harvest costs the
harvest. Companies move on the shared map, eat from carried supplies and suffer in winter. The
player gives orders to companies, not to single soldiers. Sieges and raids aim at stores and
fields, because stores win wars.

**Events and Hardship.** Late frost, wet harvest, wolves, fire, sickness, refugees. Each has a
sign before it strikes and at least two answers. Events hit any realm, not only the player.

**Growth and Ambitions.** Settlement stage unlocks buildings and duties. Ambitions are the three
ways to win.

**Town Interface.** Needs and their ways, hands per work, inspect, and a "winter readiness" view that always shows days
of food and fuel in store against days left. Mouse first; every action also has a key.

**Save and Load.** The whole simulation state plus the seed. Loading then running gives the same
result as never having saved.

## Dependency Map

- **Foundation:** Time and Seasons, World Map, Save and Load
- **Core:** Households, Farming and Food, Buildings and Production, Settlement Growth
- **Feature:** Rival Lords, Trade, Diplomacy, Feudal Order, Military, Events, Growth
- **Presentation:** Town Interface, Sound and Music
- **Polish:** Onboarding

## Recommended Design Order

1. Play a rough First Winter test (`prototypes/first-winter-concept/`) and correct systems 1 to 5
   and 17 from what it shows. All six are approved as the starting point.
2. Town Interface (`/ux-design`), then Save and Load.
3. Build and play milestone 1 before designing Trade or Diplomacy in detail.
4. Rival Lords, Trade and Diplomacy together. Then Feudal Order and Military together.

## Circular Dependencies

- **Households and Farming:** people eat food and grow it. Resolved by order inside one day:
  work first, then eating (see `time-and-seasons.md`).
- **Diplomacy and Feudal Order:** an oath is a kind of contract. Diplomacy owns contracts;
  Feudal Order only adds terms.

## High-Risk Systems

| System | Risk | Mitigation |
|---|---|---|
| Settlement Growth | Villages must look natural without the player's hand | Grow 200 villages headless and look at them before other work on it |
| Rival Lords | Must run a whole town well without cheating | Let the AI play milestone 1's hamlet headless before milestone 2 |
| World Map | Four views and correct drawing order | Prototype one rotating scene first (ADR-0002) |
| Farming and Food | The game's whole tension depends on it | Headless runs over many seeds against the targets in the document |

## Progress Tracker

| Metric | Count |
|---|---|
| Total systems | 18 |
| Documents drafted | 7 |
| Documents approved | 6 |
| MVP systems drafted | 7 of 9 |
