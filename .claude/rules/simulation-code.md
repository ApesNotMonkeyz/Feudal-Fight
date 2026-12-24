---
paths:
  - "src/simulation/**"
  - "src/ai/**"
  - "tests/unit/simulation/**"
---

# Simulation Code Rules

Source: `docs/architecture/adr-0001-simulation-separate-from-view.md` and
`design/gdd/game-pillars.md`. If this file and the ADR disagree, the ADR wins; report it.

- NEVER use `Node`, scenes, input, the system clock, or drawing in `src/simulation/`
- NEVER branch on whether a realm is the player's. One rule for every realm
- State changes ONLY through a `Command` or inside the tick. Rival lords send the same commands
  as the player and read only `RealmView`
- Rival lords record the reason for each major decision
- No command names a tile for a building, field or path. The simulation chooses the site
  (`design/gdd/settlement-growth.md`)
- Randomness ONLY from generators stored in `WorldState`. No `randi()`, `randf()` or `shuffle()`
- Loop over ids in sorted order wherever the order can change a result
- Goods are whole numbers in thousandths of a unit, moved ONLY through the transfer function.
  Nothing appears or disappears without a named source or sink
- Time comes from the tick count. This replaces "use delta time" in `gameplay-code.md`, which
  applies to `src/view/` and `src/ui/`
- Every tunable value comes from `assets/data/`, under the knob name used in the design document
- Every formula has a test that uses the worked example from its design document
