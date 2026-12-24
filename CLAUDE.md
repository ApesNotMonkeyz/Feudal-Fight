# Claude Code Game Studios -- Game Studio Agent Architecture

Indie game development managed through 49 coordinated Claude Code subagents.
Each agent owns a specific domain, enforcing separation of concerns and quality.

## Technology Stack

- **Engine**: Godot 4.8 (exact build pinned in `tools/godot/versions.env`)
- **Language**: GDScript
- **Version Control**: Git with trunk-based development
- **Build System**: Godot Export Templates, run by `tools/ci/check.sh` and GitHub Actions
- **Asset Pipeline**: Godot Import System + custom resource pipeline

**`godot` missing in a cloud session?** Run `tools/godot/setup.sh` (about 20 seconds), then
`tools/ci/check.sh`, which runs the same checks as CI. See `docs/cloud-development.md`.

> **Note**: Engine-specialist agents exist for Godot, Unity, and Unreal with
> dedicated sub-specialists. Use the set matching your engine.

## Project Structure

@.claude/docs/directory-structure.md

## Engine Version Reference

<!-- ENGINE-REFERENCE-IMPORT: the line under this comment is engine-specific,
     and there is none until an engine is set. /setup-engine, the grow's record
     step and /project-settings (engine.name) write
     @docs/engine-reference/<engine>/VERSION.md here for the chosen engine. Skills
     that need the pinned version read that file on demand either way. -->
@docs/engine-reference/godot/VERSION.md


## Technical Preferences

`project.yaml` at the repo root is the primary config store — engine, specialists,
naming, platform, performance, modes. Skills resolve it via `resolve_config`
(see `.claude/docs/config-resolution.md`).

`.claude/docs/technical-preferences.md` is the **legacy fallback**, read on demand
when a key is absent from `project.yaml`. It is not imported here: before
`/setup-engine` runs it is almost entirely `[TO BE CONFIGURED]` placeholders, and
after it runs `project.yaml` holds the real values.

## Coordination Rules

@.claude/docs/coordination-rules.md

## Collaboration Protocol

**User-driven collaboration, not autonomous execution.**
Every task follows: **Question -> Options -> Decision -> Draft -> Approval**

- Agents MUST ask "May I write this to [filepath]?" before using Write/Edit tools
  (exempt: `active.md` appends, agent memory, a subagent's new file at the path
  its orchestrating skill named; see `.claude/rules/agent-memory.md`)
- Agents MUST show drafts or summaries before requesting approval
- Multi-file changes require explicit approval for the full changeset
- No commits without user instruction
- A skipped or dismissed question is not an answer: act on nothing, re-ask in
  plain text and wait
- Started outside this file's folder? Warn first: hooks, deny rules and the
  ask-first mode load only when Claude Code starts here

See `docs/COLLABORATIVE-DESIGN-PRINCIPLE.md` for full protocol and examples.

> **First session?** Say "make me a game" (`/prototype`), or run `/start` to begin
> the guided onboarding flow.

## Skill Routing

**Before starting any task, match it to the table and load the skills in its row**, even if
the user names none. Say which you are using. Full list of skills and agents, and when to use
each: `.claude/docs/capability-catalog.md`.

Claude Code Game Studios (CCGS) skills own the **workflow**: what to build, documents,
approvals, gates. The 22 third-party skills supply **technique** while doing that work.
Versions, licences and review notes: `.claude/docs/third-party-skills.md`.

Pick the workflow first, then only the technique skills the task touches. Skills marked †
start only when the user types them: print the command, do not try to run it.

| Task | Workflow (CCGS) | Technique (third-party) |
|---|---|---|
| Ideas, design, implementation planning | `/brainstorm`, `/design-system`, `/create-epics`, `/create-stories` | none |
| Architecture, data-driven design | `/create-architecture`, `/architecture-decision` | `godot-nodes-scenes`, `godot-signals-groups`, `godot-resources` |
| Implement a story | `/dev-story` † | `godot-gdscript`, plus the rows below that apply |
| Top-down movement, collision, camera | `/dev-story` † | `godot-2d-movement`, `godot-physics`, `camera-systems` |
| Tile maps, terrain, world generation | `/dev-story` † | `procedural-gen` (algorithm), then `godot-tilemap` (painting) |
| NPC AI | `/dev-story` † | `game-ai` (choose the model), then `ai-behavior-trees-utility-ai` if it picks one |
| Simulation: politics, needs, production, economy | `/design-system`, `/balance-check` | `survival-crafting`, `ai-behavior-trees-utility-ai` |
| Save and load | `/dev-story` †; `/security-audit` for tampering | `save-systems` |
| Pixel art, assets, animation | `/art-bible`, `/asset-spec`, `/asset-audit` | `create-game-assets`, `godot-animation` |
| Menus and HUD | `/ux-design`, `/team-ui` | `godot-ui-control` |
| Performance | `/perf-profile` | `performance-optimization` |
| A bug or failing test | `/bug-report` to record it | `systematic-debugging` to find the cause |
| Test framework, CI, QA | `/test-setup`, `/qa-plan`, `/smoke-check` | `test-driven-development`, `godot-gdscript-headless-testing` |
| Code review | `/code-review` to review | `receiving-code-review` to act on feedback |
| Claiming work is done | `/story-done` † | `verification-before-completion` |

**When instructions conflict**, the order is: the user, this file and `.claude/rules/`,
CCGS skills, third-party skills. In particular:

- **Approval still applies.** No third-party skill waives "May I write" or permits a commit.
- **Godot version:** the project is pinned to Godot 4.8 (`project.yaml`), which is also what
  most `godot-*` skills target. `procedural-gen`, `save-systems`, `game-ai`, `camera-systems`
  and `create-game-assets` cite 4.7, as do the `docs/engine-reference/godot/modules/` files:
  check those claims against that folder's `breaking-changes.md`.
- **Tests:** lasting tests use gdUnit4 in `tests/unit/` and `tests/integration/`.
  The framework and CI come from the project's `tools/` and `.github/workflows/`; do not
  scaffold a second setup. Use the `SceneTree` runners in the Godot skills for smoke runs and
  diagnosis, not as a second framework.
- **TDD:** applies to gameplay logic. Prototypes, config, and visual or UI work follow the
  evidence table in the coding standards. Its "delete it and start over" rule covers only
  code you wrote in the current task; never delete existing or user-written code under it.
- **Autoloads:** for stateless services and event buses only. `.claude/rules/gameplay-code.md`
  bans singletons for game state, so do not copy the `GameState` autoload example.
- **AI code samples** in `ai-behavior-trees-utility-ai` are C#. Port the design to the
  project's language; do not add C# for it. Ask before adding an AI plugin.
- **Art:** `/art-bible` and `/asset-spec` own style and specs, so do not create a second style
  guide from `create-game-assets`. Ask before using a paid image tool.
- **Review comments:** posting a reply on GitHub still needs the user's request.
- **Skills named but not installed** (such as `level-design` or `platformer`): use the matching
  CCGS agent instead, and do not install more without asking.
- **Subagents without the Skill tool** can read `.claude/skills/<name>/SKILL.md`. Name the
  relevant ones in the brief.

## Studio Roles

Who owns each responsibility, how agents collaborate, and the workflows:
`.claude/docs/studio-guide.md`. Read it before delegating or starting a new system.

- **Design documents first.** Before making or recommending a decision, every agent, and the
  main session, reads the approved documents that govern it and cites them. If none exists,
  say so and ask. Do not invent design facts from the genre or the game's title.
- **Do the work directly by default.** Delegate only for deep specialist work, an independent
  review, truly parallel parts, or when a workflow skill calls for it. Never for small edits,
  lookups or status updates.
- **No agents in this session?** If the Agent tool or the named agent is not listed, or a call
  fails, take the roles in turn from `.claude/agents/<name>.md` using the guide's fallback.
  Label reviews done this way `self-review, not independent`.
- **Verify tools before relying on them**, including the engine binary. Report what could not
  be run.

## Coding Standards

@.claude/docs/coding-standards.md

## This Game: Feudal Fight

A 2D pixel, isometric mix of town builder and grand strategy in feudal Europe-like lands. Read
these before any design, code or art decision:

| Question | Document |
|---|---|
| What are we making, and in what order? | `design/gdd/game-concept.md` |
| Which option fits the game? | `design/gdd/game-pillars.md` |
| Which systems exist, and are they approved? | `design/gdd/systems-index.md` |
| How should it look? | `design/art/art-bible.md` |
| How is the code divided? | `docs/architecture/adr-0001-simulation-separate-from-view.md`, `adr-0002-four-way-isometric-view.md` |

**Rules that always apply** (details load from `.claude/rules/simulation-code.md` and
`four-view-art.md`; read them yourself before creating the first file in a folder):

1. **Same rules for every realm.** No code, data or shortcut that only the player or only a rival gets.
2. **The simulation knows nothing about the screen.** Rules in `src/simulation/`, rival lords in
   `src/ai/`, drawing in `src/view/`, interface in `src/ui/`.
3. **Nothing from nothing.** Every good, coin and soldier has a source in the world.
4. **The world never turns, only the picture.** Four views, four real drawings per building.
5. **Numbers live in design documents and `assets/data/`,** never in code, and the two agree.
6. **The player never places anything.** They choose a need and a way to meet it; the village chooses
   the site, differently in each world (`design/gdd/settlement-growth.md`).
7. **Finish a milestone before starting the next.** Ideas for later go in the systems index.

**Project skills:** `add-game-content` for any new building, good, crop, unit or event;
`four-view-sprite` for any art that stands in the world.

## Context Management

Read `.claude/docs/context-management.md` on demand — it is a reference, not
session context. Two of its conventions are load-bearing and cited by name
elsewhere in the repo, so they are restated here rather than lost:

- **`production/session-state/active.md` is the session checkpoint.** The file is
  the memory, not the conversation. Read it first after any compaction, crash, or
  `/clear`.
- **Helpers in `.claude/scripts/` emit observations, never verdicts.** A script
  that scores or judges will eventually contradict a mode or override it cannot
  see. (Cited by `artifact-check.sh` and `adr-dep-graph.sh`.)
