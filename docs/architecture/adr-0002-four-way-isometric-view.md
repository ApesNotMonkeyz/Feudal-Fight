# ADR-0002: Four-Way Isometric View

## Status

Proposed

## Date

2026-12-24

## Last Verified

2026-12-24

## Decision Makers

The user chose isometric diamond tiles and four views on 2026-12-24. The method below was
drafted by Claude and waits for the user.

## Summary

The camera must turn in four steps while the art stays drawn pixel art. The world never turns;
one function maps world tiles to view tiles, and the view redraws with the sprites for that view.

## Engine Compatibility

| Field | Value |
|-------|-------|
| **Engine** | Godot 4.8 |
| **Domain** | Rendering |
| **Layer** | Foundation |
| **Knowledge Risk** | MEDIUM: `TileMapLayer` and Y-sorting details must be checked against 4.8 |
| **References Consulted** | `docs/engine-reference/godot/VERSION.md` |
| **Post-Cutoff APIs Used** | None planned |
| **Verification Required** | Drawing order of large buildings; time to redraw 256 x 256 tiles after a turn in the browser |

## ADR Dependencies

| Field | Value |
|-------|-------|
| **Depends On** | ADR-0001 |
| **Enables** | All building and character art |
| **Blocks** | World map view |
| **Ordering Note** | Prove with one scene before ordering art |

## Context

### Problem Statement
Turning a camera node would only tilt a flat picture. Each view needs its own sprites, its own
drawing order and correct mouse picking.

### Constraints
- No 3D in the game. Whole-pixel zoom.

### Requirements
- Saved state does not depend on the view.
- Clicking works in every view.

## Decision

All mapping lives in one file, `src/view/view_transform.gd`, with no other copy of this maths.

For a map `W` wide and `H` high, tile `(x, y)` in view `r` becomes view tile `(u, v)`:

| View | u | v |
|---|---|---|
| 0 | x | y |
| 1 | H - 1 - y | x |
| 2 | W - 1 - x | H - 1 - y |
| 3 | y | W - 1 - x |

Screen position of a view tile's centre, with 64 x 32 tiles: `sx = (u - v) * 32`,
`sy = (u + v) * 16`.

Facings are numbered clockwise on the map: 0 north (-y), 1 east (+x), 2 south (+y), 3 west (-x).
The sprite to draw for facing `f` in view `r` is `(f + r) mod 4`.

A building `w x h` keeps its lowest `(x, y)` as its world origin. In the view its corner tiles are
mapped, and the lowest `(u, v)` of the result is its view origin. In views 1 and 3 its sides swap.

### Implementation Guidelines

- World code must never use view tiles or screen positions.
- Turning must keep the world tile at the centre of the screen in place.
- Objects are drawn from back to front by `u + v` of their front corner. Buildings much longer
  than wide must be cut into strips if this sorts them wrongly.
- Camera position must be whole pixels, with nearest-neighbour filtering.

## Alternatives Considered

### Alternative 1: Tilted top-down with square tiles
- **Pros**: Simpler grid, less art.
- **Cons**: Turning shows little that is new.
- **Rejection Reason**: The user chose isometric.

### Alternative 2: 3D models drawn to look like pixels
- **Pros**: Turning is free.
- **Cons**: Different look, different skills, heavier in a browser.
- **Rejection Reason**: The user asked for a 2D pixel world with sprites.

### Alternative 3: Four maps kept ready at once
- **Pros**: Instant turning.
- **Cons**: Four times the memory and four copies to keep up to date.
- **Rejection Reason**: Only worth it if redrawing proves too slow.

## Consequences

### Positive
- The simulation knows nothing of views. One tested function holds the difficult maths.

### Negative
- Every building needs four drawings.
- Turning redraws the visible map.

## Risks
- **Redrawing causes a visible pause.** Draw only the visible part first, then the rest.
- **Long buildings overlap wrongly.** Prefer near-square footprints; cut into strips if needed.

## GDD Requirements Addressed

| GDD System | Requirement | How This ADR Addresses It |
|------------|-------------|--------------------------|
| world-map.md | Four turns return the first picture; state is the same in every view | One pure mapping; the world never turns |
| world-map.md | Clicking works in all views and zoom steps | The inverse mapping is in the same file |
| buildings-and-production.md | Buildings can be placed in four facings | Facing plus view picks the sprite |

## Performance Implications
- **CPU**: Target: a turn finishes within 100 ms for the visible area. Not measured yet.
- **Memory**: Four sprites per building instead of one.
- **Load Time**: Grows with the art.

## Validation Criteria
- Tests: mapping then inverse returns every tile, on a map that is not square, in all views.
- Tests: moving one tile in facing `f` moves in view direction `(f + r) mod 4`.

## Related
- ADR-0001, `design/art/art-bible.md`
