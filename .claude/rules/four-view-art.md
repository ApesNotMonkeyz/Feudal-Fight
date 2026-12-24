---
paths:
  - "src/view/**"
  - "assets/art/**"
---

# Four-View Art and Drawing Rules

Source: `docs/architecture/adr-0002-four-way-isometric-view.md` and `design/art/art-bible.md`
section 8. If this file disagrees with them, they win; report it.

- The world never turns. Only `src/view/view_transform.gd` converts between world, view and
  screen; do not copy its maths elsewhere
- The view reads simulation state and never changes or stores it. No sign is shown that is not true
- Buildings have four real drawings. NEVER mirror or rotate a building sprite: the light comes
  from the upper left of the screen in every view
- Only colours from the shared palette; every pixel fully solid or fully clear
- Nearest-neighbour filtering, whole-number zoom, whole-pixel positions
- Buildings animate through small overlay sprites, not full-frame animation
- Each animation must tell the player something. If you cannot say what, leave it out
- Run the `four-view-sprite` checker on every new or changed sprite folder, and look at the
  sprite in all four views in the running game before calling it done
