---
name: four-view-sprite
description: "Plan, make and check a sprite set for the four isometric camera views: buildings, people, props. Use when adding or changing art under assets/art/, or when a sprite looks wrong after the camera turns."
argument-hint: "[kind/name, e.g. buildings/cottage]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Write, Edit, Bash
---

# Four-View Sprite

Turns one entry in a design document into a complete sprite folder that looks right in all four
views. Style and sizes belong to `design/art/art-bible.md`; this skill applies them.

## 1. Read First

- `design/art/art-bible.md`, sections 3, 4 and 8.
- The object's row in its design document, for footprint and purpose. If there is no row, stop
  and use `add-game-content` first.
- One finished sprite folder of the same kind, if any, to match its scale and detail.

If the art bible is still `Draft`, say so and call the result provisional.

## 2. Plan the Views

Write down before drawing:

1. The one trait that identifies the object, and where it appears in **each** view.
2. What is on each world side (door, chimney, wheel). In view `r`, the side facing `f` on the map
   appears in direction `(f + r) mod 4`. Directions: 0 north, 1 east, 2 south, 3 west.
   In an isometric picture, **south shows as the lower-left wall and east as the lower-right**;
   the other two are hidden.
3. Which signs of state it needs (smoke, stock, snow), each as its own overlay.

Show the plan to the user and get approval before producing art.

## 3. Draw

- Draw view 0, get it approved, then draw views 1 to 3 from the plan in step 2.
- Light is from the upper left of the screen in every view. Never mirror or rotate a building.
- Ask before using a paid image tool. AI images nearly always need cleaning: snap to the pixel
  grid, reduce to the palette, remove soft edges.

## 4. Write the Manifest

`assets/art/<kind>/<name>/<name>_sprite.json`:

```json
{
  "name": "cottage",
  "kind": "buildings",
  "footprint": [2, 2],
  "frame_size": [128, 112],
  "anchors": [[64, 112], [64, 112], [64, 112], [64, 112]],
  "animations": { "idle": 1, "snow": 1 },
  "fps": 6,
  "source": "drawn for this project"
}
```

- `footprint`: world tiles `[w, h]` in view 0. Leave it out for people and props.
- `frame_size`: one frame in pixels. For buildings the width is `(w + h) * 32`.
- `anchors`: for each view, the pixel placed on the lowest corner of the footprint. When the
  footprint covers `a x b` tiles in that view, its x is `b * 32`. In views 1 and 3, `a` and `b` swap.
- `animations`: name and number of frames. Every animation needs all four views.
- `mirrored`: optional, only for people, animals and carts. `{"3": 1}` means view 3 is view 1
  mirrored and has no file.
- `source`: who or what made it, and the licence if it came from elsewhere.

## 5. Check

```bash
python3 .claude/skills/four-view-sprite/scripts/check_sprites.py assets/art/<kind>/<name>
```

It checks files, sizes, anchors, palette, soft edges, and views that are identical or mirror
images. Exit 0: nothing found. Exit 1: problems, listed. Exit 2: **not checked**, with the reason;
never report that as passed. An identical view can be right for a round object such as a well:
decide, and say so.

The script cannot judge looks. Then see the object in the running game in all four views and keep
a screenshot in `production/qa/evidence/`. If the game cannot run yet, say that this was not done.

## Next Step

Use `add-game-content` to finish the object's data and tests, or `/asset-audit` for the whole
art folder.
