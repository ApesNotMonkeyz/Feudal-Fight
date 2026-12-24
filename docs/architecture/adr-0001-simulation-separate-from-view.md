# ADR-0001: Simulation Separate from View

## Status

Accepted

## Date

2026-12-24

## Last Verified

2026-12-24

## Decision Makers

Drafted by Claude. Accepted by the user on 2026-12-24.

## Summary

Several full realms must run in a browser under the same rules, whether a player or the computer
controls them. The simulation is plain GDScript data and logic with a fixed tick, no scene nodes,
and one command interface; drawing and interface only read it.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Godot 4.8 |
| **Domain** | Core |
| **Layer** | Foundation |
| **Knowledge Risk** | LOW: uses basic language features |
| **References Consulted** | `docs/engine-reference/godot/VERSION.md` |
| **Post-Cutoff APIs Used** | None |
| **Verification Required** | That `.json` data files are included in the Web export; day-settle time in the browser |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | None |
| **Enables** | ADR-0002; save and load; rival lords; headless balance runs |
| **Blocks** | All simulation work |
| **Ordering Note** | Accept before the first story is written |

## Context

### Problem Statement
Town builders often grow one node per villager and mix rules with drawing. Here that would make
several realms too slow, make AI realms a separate code path, and make balance impossible to test
without a screen.

### Constraints
- GDScript, Compatibility renderer, single-threaded browser export.

### Requirements
- Rivals follow the same rules as the player (Pillar 2).
- The same seed and commands give the same result.
- Years can be simulated in tests without drawing.

## Decision

Four code areas, with dependencies only downwards:

```text
src/ui/   src/view/   src/ai/      read state, send commands
        \     |      /
         src/simulation/           state, rules, commands, tick
               |
         assets/data/*.json        every tunable value
```

### Key Interfaces

- `WorldState`: all state. Can be turned into plain data and back.
- `Command`: one order from one realm, such as "open a woodcutters' camp". It
  never names a tile for a building. The simulation checks it
  and answers accepted, or refused with a reason. The player's clicks and rival lords both use it.
- `tick()`: advances the world by one fixed step.
- `RealmView`: what one realm is allowed to know. The AI and the player's interface read this.

### Implementation Guidelines

- `src/simulation/` must never use `Node`, scenes, input, the clock, or drawing.
- It must never ask whether a realm is the player's.
- Random numbers must come from generators stored in `WorldState`, one per system.
- Goods must be whole numbers counted in thousandths of a unit, so totals add up exactly and
  results are equal on every platform.
- Looping over a dictionary must not decide a result. Sort by id.
- Building sites must be chosen inside the simulation, from the seed, never by the view or the AI.
- Households are the smallest simulated unit. Walking figures belong to `src/view/`.
- Goods must move only through one transfer function that records source and target.

## Alternatives Considered

### Alternative 1: One node per villager
- **Pros**: Familiar in Godot; movement comes easily.
- **Cons**: Thousands of nodes; hard to repeat exactly; hard to test.
- **Rejection Reason**: Does not reach several realms in a browser.

### Alternative 2: Full detail near the player, rough formulas for rivals
- **Pros**: Cheapest to run.
- **Cons**: Two sets of rules, which breaks Pillar 2.
- **Rejection Reason**: The hook of the game is lost.

### Alternative 3: Simulation in C++ or C#
- **Pros**: Faster.
- **Cons**: The project is GDScript, and Web export with either is harder.
- **Rejection Reason**: Not needed at household scale. Look again if the budget is missed.

## Consequences

### Positive
- One rule set, testable without a screen, simple saving.

### Negative
- Programmers must write a view for everything; nodes do not hold state.
- Individual villagers have no inner life.

## Risks
- **The day settles too slowly.** Spread one day's settlement over several ticks, in a fixed order.
- **Someone adds a shortcut for the player.** `.claude/rules/simulation-code.md` forbids it, and a
  test runs the same commands for two realms and compares them.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| time-and-seasons.md | Same seed and orders give the same state at any speed | Fixed tick, stored random generators |
| households.md | Two identical realms develop identically, whoever controls them | One command interface, no player check |
| farming-and-food.md | Food totals add up every day | Whole-number goods, one transfer function |
| buildings-and-production.md | Values load from data files | `assets/data/*.json` |

## Performance Implications
- **CPU**: Target: a day for 800 households settles in 8 ms or less in the browser. Not measured yet.
- **Memory**: Small; state is plain data.
- **Load Time**: Not significant.

## Validation Criteria
- A test runs 5 years headless, twice, and compares the state.
- A search for scene or input classes in `src/simulation/` finds nothing.

## Related
- ADR-0002, `design/gdd/game-pillars.md`
