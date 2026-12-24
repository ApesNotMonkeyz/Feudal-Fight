# Claude Code Game Studios -- Game Studio Agent Architecture

Indie game development managed through 49 coordinated Claude Code subagents.
Each agent owns a specific domain, enforcing separation of concerns and quality.

## Technology Stack

- **Engine**: [CHOOSE: Web / Godot 4 / Unity / Unreal Engine 5]
- **Language**: [CHOOSE: TypeScript / GDScript / C# / C++ / Blueprint]
- **Version Control**: Git with trunk-based development
- **Build System**: [SPECIFY after choosing engine]
- **Asset Pipeline**: [SPECIFY after choosing engine]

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

Claude Code Game Studios (CCGS) skills own the **workflow**: what to build, documents,
approvals, gates. The 16 third-party skills supply **technique** while doing that work.
Versions, licences and review notes: `.claude/docs/third-party-skills.md`.

**Pick the workflow first, then load only the technique skills the task touches:**

| Task | Workflow (CCGS) | Technique (third-party) |
|---|---|---|
| Ideas, design, planning, stories | `/brainstorm`, `/design-system`, `/create-epics`, `/create-stories` | none |
| Architecture | `/create-architecture`, `/architecture-decision` | `godot-nodes-scenes`, `godot-signals-groups`, `godot-resources` |
| Implement a story | `/dev-story` | `godot-gdscript`, plus the rows below that apply |
| 2D movement, collision, animation | `/dev-story` | `godot-2d-movement`, `godot-physics`, `godot-animation` |
| Tile maps, world generation | `/dev-story` | `procedural-gen` (algorithm), then `godot-tilemap` (painting) |
| Save and load | `/dev-story`; `/security-audit` for tampering | `save-systems` |
| Menus and HUD | `/ux-design`, `/team-ui` | `godot-ui-control` |
| Performance | `/perf-profile` | `performance-optimization` |
| A bug or failing test | `/bug-report` to record it | `systematic-debugging` to find the cause |
| Test framework, CI, QA | `/test-setup`, `/qa-plan`, `/smoke-check` | `test-driven-development`, `godot-gdscript-headless-testing` |
| Claiming work is done | `/story-done` | `verification-before-completion` |

**When instructions conflict**, the order is: the user, this file and `.claude/rules/`,
CCGS skills, third-party skills. In particular:

- **Approval still applies.** No third-party skill waives "May I write" or permits a commit.
- **Godot version:** use the version pinned in `project.yaml` and
  `docs/engine-reference/godot/`. Most `godot-*` skills target 4.8; check anything they
  mark as new against the pin.
- **Tests:** lasting tests use gdUnit4 in `tests/unit/` and `tests/integration/`, and
  `/test-setup` owns CI. Use the `SceneTree` runners in the Godot skills for smoke runs and
  diagnosis, not as a second framework.
- **TDD:** applies to gameplay logic. Prototypes, config, and visual or UI work follow the
  evidence table in the coding standards. Its "delete it and start over" rule covers only
  code you wrote in the current task; never delete existing or user-written code under it.
- **Autoloads:** for stateless services and event buses only. `.claude/rules/gameplay-code.md`
  bans singletons for game state, so do not copy the `GameState` autoload example.
- **Skills named but not installed** (such as `game-ai` or `platformer`): use the matching
  CCGS agent instead, and do not install more without asking.
- **Subagents without the Skill tool** can Read `.claude/skills/<name>/SKILL.md`. Name the
  relevant ones in the brief.

## Coding Standards

@.claude/docs/coding-standards.md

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
