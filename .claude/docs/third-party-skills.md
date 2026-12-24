# Third-Party Skills

Twenty-two skills vendored from two public repositories. They add Godot 4 technique
and engineering discipline; Claude Code Game Studios (CCGS) still owns every
workflow, gate and document. Routing and precedence rules are in `CLAUDE.md`
§ Skill Routing. When to use each one: [capability-catalog.md](capability-catalog.md).

They are committed files, not a plugin, so every clone and cloud session has them
with nothing to install.

## Sources and versions

| Source | Release | Commit | Licence | Installed |
|---|---|---|---|---|
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | v3.1.0 | `2edd54a2af7234030770e862b155057df79988be` | Apache-2.0 | 2026-12-24 |
| [obra/superpowers](https://github.com/obra/superpowers) | v7.1.0 | `522986dabe61efd8bee711a6ffe30df679cf6195` | MIT | 2026-12-24 |

Upstream licence texts, and the Apache `NOTICE`, are in `.claude/third-party/`.
Keep them for as long as the skills are here.

## What is installed

| Skill | Upstream path | Covers |
|---|---|---|
| `godot-gdscript` | `skills/godot/` | GDScript 2.0, typing, coroutines, compile check |
| `godot-nodes-scenes` | `skills/godot/` | Scene structure, instancing, broken-reference checker |
| `godot-signals-groups` | `skills/godot/` | Decoupling with signals, groups, event bus |
| `godot-resources` | `skills/godot/` | Data-driven design with `.tres` |
| `godot-tilemap` | `skills/godot/` | `TileMapLayer`, `TileSet`, terrains |
| `godot-2d-movement` | `skills/godot/` | `CharacterBody2D` controllers |
| `godot-physics` | `skills/godot/` | Bodies, areas, layers, queries |
| `godot-animation` | `skills/godot/` | `AnimationPlayer`, `AnimationTree`, tweens |
| `godot-ui-control` | `skills/godot/` | `Control` layout, themes, focus |
| `godot-gdscript-headless-testing` | `skills/godot/` | Headless runs, exit codes, log scanning |
| `procedural-gen` | `skills/disciplines/` | Seeded generation, noise, validation sweeps |
| `save-systems` | `skills/disciplines/` | Atomic writes, versioning, migration |
| `performance-optimization` | `skills/disciplines/` | Profiling technique, budgets, pooling |
| `game-ai` | `skills/disciplines/` | Decision models, perception, steering, pathfinding |
| `ai-behavior-trees-utility-ai` | `skills/disciplines/` | Behavior tree and utility AI design (C# samples) |
| `create-game-assets` | `skills/disciplines/` | Pixel art and asset pipeline, raster checks, provenance |
| `camera-systems` | `skills/disciplines/` | 2D follow, deadzone, bounds, jitter |
| `survival-crafting` | `skills/genres/` | Needs, gathering, recipes, spoilage, base building |
| `systematic-debugging` | `skills/` (superpowers) | Root cause before fix |
| `test-driven-development` | `skills/` (superpowers) | Red, green, refactor |
| `verification-before-completion` | `skills/` (superpowers) | Evidence before claiming done |
| `receiving-code-review` | `skills/` (superpowers) | Verifying review feedback before acting on it |

Each folder is complete: `SKILL.md` plus its `references/`, `assets/` and
`scripts/`. Dependencies, none of which are installed by this repository:

- `check_godot_project.py`: Python 3.10+, standard library only.
- `create-game-assets` scripts: Python 3.10+ and Pillow 10 to 13. `uv run <script>` fetches
  Pillow into an isolated environment, which needs access to PyPI.
- The `.gd` checks: a Godot 4 binary. In a cloud session, `tools/godot/setup.sh` installs the
  pinned one.

All four `.gd` checks were run on Godot 4.8-stable on 2026-12-24 against a small test project.
The compile, controller and animation checks passed it and failed a deliberately broken copy.
`frame_stats.gd` was run only on a passing case. The animation check ran without an
`AnimationTree`, so its state-machine part is untested here.

### Local changes

The gamedev skills are unmodified. Three cross-references in the superpowers
skills were edited, because the `superpowers:` prefix only resolves when the
plugin is installed:

- `systematic-debugging/SKILL.md`: `superpowers:test-driven-development` and
  `superpowers:verification-before-completion` lost their prefix.
- `test-driven-development/writing-good-tests.md`: `superpowers:writing-skills`,
  which is not installed, now names `/skill-test`.

## Script and hook review

Reviewed at the commits above. No upstream hook is installed and
`.claude/settings.json` is unchanged.

| Item | Finding | Decision |
|---|---|---|
| superpowers `hooks/` (SessionStart) | Injects `using-superpowers` into every session as "EXTREMELY_IMPORTANT", which would compete with the CCGS protocol | Not installed |
| `godot-nodes-scenes/scripts/check_godot_project.py` | Standard library only; opens files read-only; no network, subprocess or writes | Installed |
| `check_scripts_compile.gd` | Loads every project script and exits; static initialisers in those scripts do run | Installed |
| `test_character_controller.gd`, `test_animation_states.gd` | Templates to copy into the project; no file writes or network | Installed |
| `frame_stats.gd` | Times frames of one scene; no file writes or network | Installed |
| `create-game-assets/scripts/asset_report.py` | Reads the images named on the command line and prints a report; no writes or network | Installed |
| `create-game-assets/scripts/build_preview_sheet.py` | Reads images, writes one contact sheet to the `--out` path; no network | Installed |
| `create-game-assets/agents/openai.yaml` | Display text for another tool; Claude Code ignores it | Kept so the folder matches upstream |
| `systematic-debugging/find-polluter.sh` | Runs `npm test` per file, so it does **not** work for Godot | Kept as a reference; do not run here |
| `condition-based-waiting-example.ts` | Example that imports modules from another project | Kept as a reference; not runnable |

## What was left out, and why

- **Duplicates a CCGS workflow.** superpowers `brainstorming`, `writing-plans`,
  `executing-plans`, `subagent-driven-development`, `dispatching-parallel-agents`,
  `requesting-code-review`, `finishing-a-development-branch`,
  `using-git-worktrees`, `writing-skills`; gamedev `game-docs`, `game-loop`,
  `prototype-fast`, `game-jam`. CCGS has `/brainstorm`, `/create-epics`,
  `/create-stories`, `/dev-story`, `/code-review`, `/prototype` and the rest.
  `writing-plans` was reconsidered for implementation planning and left out again: it saves
  plans to its own folder and hands off to two skills that bypass stories and gates.
- **Competing routers.** `using-superpowers` and the gamedev `router`. Routing
  lives in `CLAUDE.md`.
- **Plugin tooling.** `diagnosing-superpowers`.
- **Outside the current need.** Other engines, 3D, C#, multiplayer, export,
  storefronts, other genre skills, audio, shaders, `input-systems`, `physics-tuning`,
  `game-feel`, `level-design`. Add one from the same release if the design calls for it.

## Known behaviour

- Neither repository has a dedicated simulation skill. `survival-crafting` (needs, production)
  and `ai-behavior-trees-utility-ai` (needs-driven villagers) are the closest matches; tick
  scheduling and economy design stay with `systems-designer` and `economy-designer`.
- `/skill-test audit` lists these skills as missing from
  `studio-tests/catalog.yaml`. That is expected: the catalog covers CCGS skills,
  and the "75 skills" counts elsewhere in the docs mean CCGS skills only.
- `/skill-test static` checks CCGS conventions (phases, verdicts, "May I write")
  that these skills do not follow. Do not rewrite them to satisfy it.

## Updating

1. Clone the upstream release into a scratch folder and diff it against the
   folders above.
2. Re-review every changed script and any new hook before copying.
3. Replace whole skill folders, reapply the local changes, and refresh the
   licence files.
4. Update the versions table and `capability-catalog.md`, and re-check `CLAUDE.md`
   § Skill Routing for new conflicts.
