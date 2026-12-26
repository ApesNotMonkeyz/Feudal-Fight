# Capability Catalog

Every skill and agent in this project and when to use it. Start with **Find by need**; the
full lists follow. Rules for combining them, and which instruction wins in a conflict, are
in `CLAUDE.md` § Skill Routing. Who owns which responsibility, and how agents work
together, is in [studio-guide.md](studio-guide.md).

- A **workflow skill** decides what happens next, writes documents and asks for approval.
- A **technique skill** supplies know-how while a workflow runs.
- An **agent** is a specialist that a workflow, or you, hands work to.

## Find by need

† = you must type it; Claude cannot start it.

| Need | Workflow | Technique skills | Agents |
|---|---|---|---|
| Unsure what to do next | `/start`, `/next-step` | | `producer` |
| Choose and pin Godot | `/setup-engine` | | `technical-director`, `godot-specialist` |
| Shape the game idea | `/brainstorm`, `/map-systems`, `/design-system` | | `creative-director`, `game-designer` |
| Game architecture | `/create-architecture`, `/architecture-decision` | `godot-nodes-scenes`, `godot-signals-groups` | `technical-director`, `lead-programmer`, `godot-specialist` |
| Implementation planning | `/create-epics`, `/create-stories`, `/estimate`, `/sprint-plan` | | `producer`, `lead-programmer` |
| Write GDScript | `/dev-story` † | `godot-gdscript` | `godot-gdscript-specialist`, `gameplay-programmer` |
| Data-driven design | `/design-system` for the values | `godot-resources` | `systems-designer`, `godot-specialist` |
| Top-down movement and camera | `/dev-story` † | `godot-2d-movement`, `camera-systems`, `godot-physics` | `gameplay-programmer` |
| Tile maps and terrain | `/dev-story` † | `godot-tilemap` | `godot-specialist`, `level-designer` |
| Procedural world generation | `/design-system`, then `/dev-story` † | `procedural-gen`, then `godot-tilemap` | `gameplay-programmer`, `level-designer` |
| World simulation | `/design-system`, then `/dev-story` † | `survival-crafting` for needs and production | `gameplay-programmer`, `systems-designer` |
| NPC artificial intelligence | `/design-system`, then `/dev-story` † | `game-ai`, then `ai-behavior-trees-utility-ai` | `ai-programmer` |
| Economic simulation | `/design-system`, `/balance-check` | `survival-crafting` | `economy-designer`, `systems-designer` |
| Political simulation | `/design-system`, `/balance-check` | | `systems-designer`, `world-builder` |
| Combat and warfare | `/design-system`, `/team-combat` | `game-ai` | `game-designer`, `systems-designer` |
| Simulation balancing | `/balance-check` | `godot-gdscript-headless-testing` | `systems-designer`, `qa-tester` |
| World and story | `/team-narrative` | | `world-builder`, `narrative-director`, `writer` |
| Save and load | `/dev-story` †, `/security-audit` | `save-systems` | `engine-programmer`, `security-engineer` |
| Pixel art and assets | `/art-bible`, `/asset-spec`, `/asset-audit` | `create-game-assets`, `godot-animation` | `art-director`, `technical-artist` |
| Menus and HUD | `/ux-design`, `/ux-review`, `/team-ui` | `godot-ui-control` | `ux-designer`, `ui-programmer` |
| Performance | `/perf-profile` | `performance-optimization` | `performance-analyst` |
| Debugging | `/bug-report`, `/bug-triage` | `systematic-debugging` | `qa-tester`, `lead-programmer` |
| Automated testing | `/test-setup`, `/test-helpers`, `/smoke-check` | `test-driven-development`, `godot-gdscript-headless-testing` | `qa-lead`, `qa-tester` |
| Code review | `/code-review` | `receiving-code-review` for the response | `lead-programmer` |
| Finish a story | `/story-done` † | `verification-before-completion` | `qa-lead` |

## Technique skills (22, third-party)

Loaded automatically when a task matches, or typed as `/name`. Sources and licences:
[third-party-skills.md](third-party-skills.md).

| Skill | When to use |
|---|---|
| `godot-gdscript` | Writing or fixing any `.gd` file: typing, `await`, exports, parse errors |
| `godot-nodes-scenes` | Structuring scenes, spawning instances, broken paths after moving files |
| `godot-signals-groups` | Connecting systems without hard references, event buses |
| `godot-resources` | Items, units, buildings and stats as `.tres` data |
| `godot-tilemap` | `TileMapLayer`, `TileSet`, terrain autotiling, reading or placing cells in code |
| `godot-2d-movement` | `CharacterBody2D` movement, top-down 8-direction included |
| `godot-physics` | Collision layers, areas, hurtboxes, raycasts |
| `godot-animation` | `AnimationPlayer`, `AnimationTree`, sprite frames, tweens |
| `godot-ui-control` | Menus, HUD, themes, focus, resizing |
| `godot-gdscript-headless-testing` | Running Godot from the terminal, exit codes, hung or falsely green runs |
| `procedural-gen` | Seeded worlds, noise terrain, biomes, layouts, validating many seeds |
| `save-systems` | Save format, slots, autosave, crash safety, migrating old saves |
| `performance-optimization` | Low FPS, stutter, budgets, pooling, measuring before and after |
| `game-ai` | Choosing an NPC decision model; perception, steering, A* and flow fields |
| `ai-behavior-trees-utility-ai` | Building a behavior tree or needs-driven (utility) villager once `game-ai` picks one |
| `create-game-assets` | Pixel art, sprites, tilesets, icons: style brief, consistency, checks, licence records |
| `camera-systems` | 2D follow camera, deadzone, bounds, zoom, jitter |
| `survival-crafting` | Simulation rules for needs, gathering, recipes, spoilage, storage, base building |
| `systematic-debugging` | Any bug or failing test, before proposing a fix |
| `test-driven-development` | Gameplay logic and bug fixes: failing test first |
| `verification-before-completion` | Before saying something is done, fixed or passing |
| `receiving-code-review` | Acting on review comments: verify each one before changing code |

## Project skills (2, made for this game)

| Skill | When to use |
|---|---|
| `add-game-content` | Adding or changing one building, good, crop, unit or event, from design row to tests |
| `four-view-sprite` | Making or checking art that stands in the world, for all four camera views |

## Workflow skills (75, Claude Code Game Studios)

† = you must type it; Claude cannot start it. `/help`, `/settings` and `/changelog` are old
names for `/next-step`, `/project-settings` and `/write-changelog`. Grouped by phase in
[skills-reference.md](skills-reference.md).

| Skill | What it does and when |
|---|---|
| `/adopt` | Brownfield audit — do existing artifacts actually work? Numbered migration plan. Unlike /project-stage-detect, checks compliance not existence. |
| `/architecture-decision` | Create an ADR documenting a technical decision: context, alternatives considered, consequences. |
| `/architecture-review` | Traceability matrix mapping GDD requirements to ADRs. Finds gaps, cross-ADR conflicts, engine compatibility. PASS/CONCERNS/NOT ASSESSED/FAIL. |
| `/art-bible` | Author the Art Bible — visual identity gating asset production. Run before /map-systems. |
| `/asset-audit` | Audit assets against naming conventions, file size budgets, format standards. Finds orphaned assets, missing references. |
| `/asset-spec` | Per-asset visual specs plus AI generation prompts from GDDs and character profiles. After the art bible. |
| `/balance-check` | Find balance outliers, broken progressions, degenerate strategies, economy imbalances in formulas and data. 'Check game balance'. |
| `/brainstorm` | Guides the user through finding and choosing a game concept. Use when the user wants game ideas, a new concept, a game jam idea, or to explore other directions, including dropping the current idea and starting over. |
| `/bug-report` | Structured bug report from a description, or analyze code for potential bugs. Reproduction steps, severity. |
| `/bug-triage` | Re-evaluate open bugs — priority vs severity, assign to sprints, surface systemic trends. Run when the count grows. |
| `/code-review` | Architectural review of written code: coding standards, SOLID, testability, performance. |
| `/consistency-check` | Scan GDDs against the entity registry for cross-document conflicts. Grep-first approach targets conflicting sections, different stats. |
| `/content-audit` | Audit GDD content counts against what's implemented — planned vs built. |
| `/create-architecture` | Author the architecture blueprint before code is written. Validates decisions against the pinned engine, flags knowledge gaps. |
| `/create-control-manifest` | Builds a short list of must-do and never-do coding rules per system from accepted ADRs. Use when the user wants programmer rules or a cheat sheet from the ADRs, or needs it regenerated after ADR changes. |
| `/create-epics` | Turns the GDDs and architecture into epics, one per architectural module. Use when the user wants to break the game into epics or plan the work before writing stories. Not for splitting one epic into stories. |
| `/create-stories` | Breaks one epic into implementable stories with acceptance criteria. Use when the user wants stories for an epic or the next batch of work to build. Not for turning the whole design into epics. |
| `/cut` | Proposes cuts and a polish list to finish the game from its brief and what is built; the person picks each cut. A game to sell also gets a release date and a feature freeze. Use when asked what to cut, how to finish or ship it, or for a polish list. |
| `/day-one-patch` † | Day-one launch patch — focused fix for known issues found after gold master. Mini-sprint with QA gate and rollback. |
| `/design-review` | Reviews one design document for completeness, internal consistency, implementability, and design standards. Before handing to programmers. |
| `/design-system` | Section-by-section GDD authoring for one system — walks through each required section, cross-references dependencies. |
| `/dev-story` † | Implements one story in code with tests, following its ADRs. Use when the user says to build, implement or start working on a story. Not for checking readiness beforehand or closing the story after. |
| `/estimate` | Estimate task effort from complexity, dependencies, velocity, risk. Structured estimate with confidence levels. |
| `/gate-check` | Ready to advance between development stages? PASS/CONCERNS/NOT ASSESSED/FAIL with blockers and required artifacts. 'Can we move to production?' |
| `/hotfix` † | Emergency fix bypassing normal sprint process — hotfix branch, approvals tracked, backport verified, full audit trail. |
| `/launch-checklist` † | Launch readiness across every department: code, content, store, marketing, community, infrastructure, legal, go/no-go sign-offs. |
| `/localize` | Localization pipeline — find hardcoded strings, extract string tables, cultural review, VO, RTL, enforce string freeze. |
| `/map-systems` | Decompose a concept into individual systems, map dependencies, prioritize design order, create the systems index. |
| `/milestone-review` | Milestone progress review — completeness, quality metrics, risk, go/no-go recommendation. At checkpoints or before a deadline. |
| `/next-step` | Names the one next step: make a game, change it after play, grow it, or the next studio-mode step. Use when asked what to do next, or stuck. |
| `/onboard` | Onboarding doc for a new contributor or agent — project state, conventions, priorities relevant to the specified role. |
| `/patch-notes` | Player-facing patch notes from git history and changelogs. Translates developer language into player communication. |
| `/perf-profile` | Performance profiling — find bottlenecks, measure against budgets, produce ranked optimization recommendations. |
| `/playtest-report` | Structured playtest report template, or turn existing playtest notes into structured feedback. |
| `/project-settings` | Shows or changes a project setting and where its value comes from. Use to check or set one. |
| `/project-stage-detect` | Analyze project state, detect stage, identify gaps, recommend next steps. 'Where are we in development?' |
| `/propagate-design-change` | Finds architecture decisions (ADRs) made stale by a changed GDD and walks through resolving each. Use when the user changed a number or rule in a GDD and asks which ADRs or architecture decisions are now out of date. |
| `/prototype` | Asks a few questions, writes a one-page brief, builds a playable browser game as one HTML folder it plays and screenshots; with an engine set, a throwaway engine or paper prototype. Ends on proceed, pivot or kill. Use when the user says make me a game, wants to try a game idea or mechanic, needs a quick spike, asks to change a game it made, or says they love or hate it. |
| `/qa-plan` | QA test plan for a sprint — classifies stories by Logic/Integration/Visual/UI, covers automated tests, manual cases, smoke scope. |
| `/quick-design` | Lightweight spec for small changes — tuning adjustments, minor mechanics. Embeds directly into stories; skips full GDD. |
| `/regression-suite` | Map test coverage to GDD critical paths, find fixed bugs lacking regression tests, flag drift from new features. |
| `/release-checklist` | Pre-release checklist — build verification, certification requirements, store metadata, launch readiness. |
| `/retrospective` | Sprint or milestone retrospective from completed work, velocity, blockers. Actionable insights for the next iteration. |
| `/reverse-document` | Writes missing design or architecture docs, or a game's brief, from code. Use when code or prototypes have no docs. |
| `/review-all-gdds` | Holistic cross-GDD review — contradictions between systems, dominant strategies, economic imbalance, cognitive overload, pillar drift. |
| `/scope-check` | Scope creep check — current scope versus the original plan. Flags additions, quantifies bloat, recommends cuts. 'Any scope creep?' Finishing a game from its brief is /cut's. |
| `/security-audit` | Security audit — save tampering, cheat vectors, network exploits, data exposure, input validation. Before public or multiplayer release. |
| `/setup-engine` | Sets up and pins the engine version: web for a new project unless Godot, Unity or Unreal is named. Use to choose or upgrade it. |
| `/skill-improve` | Improve a skill via a test-fix-retest loop — static checks, targeted fixes, keep or revert on score change. |
| `/skill-test` | Validate skill files for structural compliance and behavioral correctness. Four modes: static linter, spec, category rubric, audit. |
| `/smoke-check` | Critical-path smoke gate before QA hand-off — runs the automated suite. A failed check means the build is not QA-ready. |
| `/soak-test` | Soak test protocol for extended play — what to observe and log for slow leaks, fatigue, late-appearing edge cases. |
| `/sprint-plan` | New or updated sprint plan from the current milestone, completed work, and available capacity. |
| `/sprint-status` | Fast, concise sprint snapshot — burndown and emerging risks for situational awareness. 'How is the sprint going?' |
| `/start` | Guides a first-time user through onboarding and picks the right workflow. Use when the user is new, just cloned or installed the studio, has no idea or engine yet, asks where to begin, or wants to bring in an existing game. A request for a game itself ('make me a game where...') is /prototype's. |
| `/story-done` † | Closes a finished story: verifies each acceptance criterion, checks for design or ADR deviations and updates its status. Use when the user says a story is done, finished or ready to close. |
| `/story-readiness` | Checks whether a story is ready to implement: clear acceptance criteria, no open questions, valid ADR and dependencies. Use when the user asks if a story, or the sprint's stories, are ready to start or build. |
| `/team-audio` | Orchestrate the audio team — audio-director, sound-designer, technical-artist, gameplay-programmer — direction through implementation. |
| `/team-combat` | Orchestrate the combat team — game-designer, gameplay-programmer, ai-programmer, technical-artist, sound-designer, qa-tester — design through implement and validate. |
| `/team-level` | Orchestrate the level team — level-designer, narrative-director, world-builder, art-director, systems-designer, qa-tester — for complete area creation. |
| `/team-live-ops` | Orchestrate the live-ops team — live-ops-designer, economy-designer, analytics-engineer, community-manager, writer — for a season or live event. |
| `/team-narrative` | Orchestrate the narrative team — narrative-director, writer, world-builder, level-designer — for story, world lore, narrative-driven levels. |
| `/team-polish` | Orchestrate the polish team — performance-analyst, technical-artist, sound-designer, qa-tester — to optimize and harden a feature or area. |
| `/team-qa` | Orchestrate the QA team through a full testing cycle — qa-lead strategy and test plan, qa-tester case writing, execution, sign-off. |
| `/team-release` | Orchestrate the release team — release-manager, qa-lead, devops-engineer, producer — to execute a release from candidate to deployment. |
| `/team-ui` | Orchestrate the UI team through the UX pipeline — authoring, visual design, implementation, review, polish. Uses /ux-design, /ux-review, studio templates. |
| `/tech-debt` | Track, categorize and prioritize technical debt across the codebase — scans for debt indicators, maintains a register. |
| `/test-evidence-review` | Quality review of test files and evidence — goes beyond existence, evaluates assertion coverage. ADEQUATE/INCOMPLETE/MISSING/NOT ASSESSED per story. |
| `/test-flakiness` | Find flaky tests from CI logs — aggregates pass rates, spots intermittent failures, recommends quarantine. After multiple runs. |
| `/test-helpers` | Generate engine-specific test helper libraries — assertion utilities, factory functions, mocks in the engine's test folder. Reduces boilerplate. |
| `/test-setup` | Sets up the test framework and CI: tests/ directory, engine runner, GitHub Actions workflow. Use once, before the first sprint. |
| `/ux-design` | Section-by-section UX spec authoring for a screen, flow or HUD. Reads the player journey to provide context; also project-wide accessibility. |
| `/ux-review` | Validate a UX spec, HUD design or pattern library — accessibility, GDD alignment, readiness. APPROVED / NOT ASSESSED / NEEDS REVISION / MAJOR REVISION NEEDED. |
| `/vertical-slice` | Pre-production validation — end-to-end build to confirm the full loop is achievable before committing to Production. After GDDs, architecture, UX specs. |
| `/write-changelog` | Writes a changelog from git commits and sprint data. Use for an internal or player-facing one. |

## Agents (49)

Hierarchy: [agent-roster.md](agent-roster.md). Ownership, workflows and what to do when
agents are unavailable: [studio-guide.md](studio-guide.md).

| Agent | What it owns |
|---|---|
| `accessibility-specialist` | Accessibility standards and assistive features — remapping, text scaling, colorblind modes, screen reader support. |
| `ai-programmer` | Implements game AI — behavior trees, state machines, pathfinding, perception, decision-making, NPC and enemy behavior, AI debugging. |
| `analytics-engineer` | Telemetry and analytics — event tracking, player behavior, A/B test frameworks, dashboard specification, data pipelines. |
| `art-director` | Owns visual identity — style guides, art bible, asset standards, color palettes, UI visual direction, pixel art direction. |
| `audio-director` | Owns sonic identity — music direction, sound palette, audio implementation strategy, mix balance. |
| `community-manager` | Player-facing communication — patch notes, social posts, community updates, feedback collection, player bug triage, crisis communication. |
| `creative-director` | Highest creative authority — vision, tone, aesthetic direction. Use when a decision affects game identity or department leads deadlock. |
| `devops-engineer` | Build pipelines, CI/CD configuration, version control workflow, branching strategy, automated test pipelines, deployment infrastructure. |
| `economy-designer` | Resource economies — loot tables, sink/faucet analysis, progression curve calibration, economic balance, economic simulation (production, trade, prices, taxes). |
| `engine-programmer` | Core engine systems — rendering pipeline, physics, memory, resource loading, scene management, performance-critical framework code, save systems. |
| `game-designer` | Mechanical and systems design — core loops, progression, combat, economy, player-facing rules. Mechanics-level questions. |
| `gameplay-programmer` | Implements designed mechanics as code — player systems, combat, interactive features, gameplay system code, world simulation, procedural generation. |
| `godot-csharp-specialist` | Godot 4 C# quality — .NET patterns, attribute-based exports, signal delegates, async patterns, type-safe node access. |
| `godot-gdextension-specialist` | Native code integration with Godot — GDExtension API, godot-cpp and godot-rust bindings, custom node types, the native boundary. |
| `godot-gdscript-specialist` | GDScript code quality — static typing enforcement, signal architecture, coroutine patterns, GDScript idioms, typed and performant. |
| `godot-shader-specialist` | Godot rendering customization — shading language, visual shaders, material setup, particle shaders, post-processing. |
| `godot-specialist` | Authority on Godot-specific patterns and APIs — node/scene architecture, signals, resources; guides GDScript vs C# vs GDExtension. |
| `lead-programmer` | Lead programmer — code-level architecture, coding standards, code review, API design, refactoring strategy, assigning work to specialist programmers. |
| `level-designer` | Spatial design for levels and areas — encounter layouts, pacing, difficulty, layout planning, environmental storytelling. |
| `live-ops-designer` | Post-launch content — seasonal events, battle passes, content cadence, retention, engagement analytics. Keeps the game fresh. |
| `localization-lead` | Internationalization architecture — i18n system design, string extraction workflows, locale testing, locale-specific issues, translation pipeline. |
| `narrative-director` | Story architecture, world-building, character design, dialogue strategy. Narrative structure and direction rather than writing individual lines. |
| `network-programmer` | Multiplayer networking — state replication, lag compensation, matchmaking, network protocol, netcode and bandwidth optimization. |
| `performance-analyst` | Performance analyst — profiling, bottlenecks, memory analysis, frame time investigation, recommends optimizations, tracks metrics over time. |
| `producer` | Production concerns — sprint planning, milestone tracking, risk, scope, cross-department coordination when multiple departments must synchronize. |
| `prototyper` | Throwaway builds — concept prototypes after brainstorm to test an idea is fun before GDDs; vertical slices pre-production. Speed over standards. |
| `qa-lead` | Test strategy and process — test plan creation, bug severity assessment, regression planning, release quality gates, readiness evaluation. |
| `qa-tester` | Writes test cases, bug reports, and checklists — test case generation, regression checklist creation, execution documentation, gameplay validation, simulation balance runs. |
| `release-manager` | Release pipeline — certification checklists, store submissions and page prep, platform requirements, version numbering, release-day coordination. |
| `security-engineer` | Protects against cheating, exploits, breaches — anti-cheat measures, secure save data and network comms, player privacy compliance. |
| `sound-designer` | SFX specifications and spec sheets — audio event documentation, mixing parameters, sound category definitions. |
| `systems-designer` | Detailed subsystem mechanics — combat formulas, progression curves, crafting recipes, status effect interactions, mathematical modeling of a mechanic, political simulation, warfare rules, simulation balance targets. |
| `technical-artist` | Technical artist bridging art and engineering — shaders, VFX, rendering optimization, art pipeline tools, art-to-engine issues, sprite and animation workflow. |
| `technical-director` | High-level technical decisions — engine architecture, technology choices, performance strategy, technical risk, cross-system conflicts. |
| `tools-programmer` | Internal dev tools — editor extensions, content authoring tools, debug utilities, pipeline automation, editor workflow. |
| `ui-programmer` | Implements user interface systems — menus, HUDs, inventory screens, dialogue boxes, UI framework code, screen flow. |
| `ux-designer` | User experience flows, interaction design, information architecture — user flow mapping, interaction pattern design, onboarding, accessibility requirements. |
| `world-builder` | World builder for lore — factions, cultures, history, geography, ecology, world rules. Faction design, lore consistency checks. |
| `writer` | Writer of player-facing text — dialogue, lore entries, item and ability descriptions, environmental text. |

**Not for a Godot project** (kept because they ship with the studio): `ue-blueprint-specialist`, `ue-gas-specialist`, `ue-replication-specialist`, `ue-umg-specialist`, `unity-addressables-specialist`, `unity-dots-specialist`, `unity-shader-specialist`, `unity-specialist`, `unity-ui-specialist`, `unreal-specialist`.
