# Third-Party Skills

Sixteen skills vendored from two public repositories. They add Godot 4 technique
and engineering discipline; Claude Code Game Studios (CCGS) still owns every
workflow, gate and document. Routing and precedence rules are in `CLAUDE.md`
§ Skill Routing.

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
| `systematic-debugging` | `skills/` (superpowers) | Root cause before fix |
| `test-driven-development` | `skills/` (superpowers) | Red, green, refactor |
| `verification-before-completion` | `skills/` (superpowers) | Evidence before claiming done |

Each folder is complete: `SKILL.md` plus its `references/`, `assets/` and
`scripts/`. The bundled checker needs Python 3.10+ (standard library only); the
`.gd` checks need a Godot 4 binary.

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
| `systematic-debugging/find-polluter.sh` | Runs `npm test` per file, so it does **not** work for Godot | Kept as a reference; do not run here |
| `condition-based-waiting-example.ts` | Example that imports modules from another project | Kept as a reference; not runnable |

## What was left out, and why

- **Duplicates a CCGS workflow.** superpowers `brainstorming`, `writing-plans`,
  `executing-plans`, `subagent-driven-development`, `dispatching-parallel-agents`,
  `requesting-code-review`, `receiving-code-review`, `finishing-a-development-branch`,
  `using-git-worktrees`, `writing-skills`; gamedev `game-docs`, `game-loop`,
  `prototype-fast`, `game-jam`. CCGS has `/brainstorm`, `/create-epics`,
  `/create-stories`, `/dev-story`, `/code-review`, `/prototype` and the rest.
- **Competing routers.** `using-superpowers` and the gamedev `router`. Routing
  lives in `CLAUDE.md`.
- **Plugin tooling.** `diagnosing-superpowers`.
- **Outside the current need.** Other engines, 3D, C#, multiplayer, export,
  storefronts, genre skills, audio, shaders, `game-ai`, `camera-systems`,
  `input-systems`, `game-feel`, `level-design`. Add one from the same release if
  the design calls for it.

## Known behaviour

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
4. Update the versions table and re-check `CLAUDE.md` § Skill Routing for new
   conflicts.
