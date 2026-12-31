# Sudoku Next AI Agent Guidelines

## Core Working Rules
1. Keep changes small and focused on the task.
2. Prefer existing project patterns; no new abstractions unless required.
3. TDD for bug fixes and behavior changes: add/update the test before implementing.
4. **HARD RULE: every new TS/TSX source file must have a corresponding test file, created alongside or before it.**
5. Validate with the smallest relevant Jest command after changing behavior.
6. No broad refactors unless the task requires it.
7. Keep domain logic (Sudoku rules, constraints, generation) separate from UI concerns (rendering, input, display).

## Sudoku-Specific Rules
- Puzzles live in `app/sudoku/games.ts`; each must be a valid `Game`:
  - `difficulty: 'easy' | 'medium' | 'hard'`
  - `grid: number[][]`
- Only valid, solvable boards with a single correct solution; no placeholder or all-zero data.
- Difficulty must match puzzle complexity.
- Generation must guarantee unique solutions. Prefer transformation-based generation (rotation, permutation, digit swapping).
- Prefer multiple solving techniques before backtracking (Norvig constraint propagation, sudoku-core's 45 techniques).
- Constraint propagation stays separate from the search algorithm.

## UI and State Rules
- No `Math.random()` during React render.
- Random behavior only in response to user actions or after mount (hydration-safe).
- Selected game stays locked until the user picks a difficulty and starts a new game.
- Prefer user-driven actions over automatic randomization on page load.

## CSS and Tailwind Rules
- Prefer Tailwind utilities over custom CSS for simple, local styling.
- Use flex/grid for layout, gap/padding/margin utilities for spacing, zinc palette for borders/backgrounds.
- No one-off class names duplicating existing patterns; no complex string concatenation for conditional classes when a small readable composition works.
- Styling must be deterministic and server-safe; no browser-only state in classes.
- Custom CSS only when Tailwind cannot express it; small and scoped, no broad global resets.

## Next.js and SSR Pitfalls
- **CRITICAL:** any file using React hooks (`useState`, `useEffect`, `useCallback`, ...) MUST start with `'use client';` before imports.
- No server/client divergence: no `Math.random()`, `Date.now()`, `new Date()`, or browser-only APIs during render.
- Never precompute a random game server-side; initial state stays stable until user action or client-only effect.
- No `window`, `document`, `navigator`, `localStorage`, `sessionStorage`, or media-query reads during render or in module scope.
- Client-only behavior goes behind `useEffect` or user input, not SSR render logic.
- SSR cannot reproduce random selection, timers, hover state, or viewport-dependent layout; use a stable fallback and hydrate after client init.

## File Structure

```
app/
├── sudoku/
│   ├── core/                    # Domain logic (framework-free)
│   │   ├── grid.ts             # Grid data model, constraints
│   │   ├── grid-cell.ts        # Cell implementation
│   │   ├── grid-validation.ts # Validation logic
│   │   ├── index.ts           # Core exports
│   │   ├── solver/            # Solving algorithms
│   │   │   ├── backtracking.tsx
│   │   │   ├── single-guess.tsx
│   │   │   ├── semaphore.ts
│   │   │   └── step.tsx
│   │   └── generator/         # Puzzle generation
│   │       └── seed-based.ts  # Transformation-based generation
│   ├── state/                 # Game state management
│   │   └── game-state.ts      # GameState types and factory
│   ├── hooks/                 # React hooks for UI
│   │   └── useGameState.ts    # Game state hook
│   ├── components/            # UI components
│   │   ├── sudoku-game.tsx
│   │   ├── sudoku-game-cell.tsx
│   │   └── sudoku-controls.tsx
│   ├── games.ts              # Pre-generated puzzle data
│   └── sudoku.tsx            # Main re-exports
├── components/               # Shared UI components
└── page.tsx                 # Main page
```

Planned/target modules (add when features land): `core/solver/constraint-propagation.ts`, `core/solver/techniques.ts`, `core/generator/difficulty-rater.ts`, `core/validator.ts`, `state/actions.ts`, `state/reducers.ts`, `hooks/useSudokuInput.ts`, `hooks/useTimer.ts`, components `NumberPad.tsx`, `Controls.tsx`.

## Architecture Rules
- **Domain** (`app/sudoku/core/`): pure Sudoku logic, no framework dependencies, testable without React/Next.js.
- **Application** (`app/sudoku/state/`, `app/sudoku/hooks/`): game state, difficulty selection, hints, undo/redo, game lifecycle.
- **Infrastructure**: persistence (localStorage), puzzle data sources.
- **Presentation** (`app/sudoku/components/`, `app/page.tsx`): grid rendering, input handling (keyboard/touch/mouse), timer, mistake highlighting, notes UI.
- Dependency rule: inner layers never depend on outer layers. Domain must not know React; application must not know localStorage; presentation must not know solving algorithms.
- Components stay thin and delegate to hooks.
- `sudoku.tsx` re-exports maintain backward compatibility.

### Use cases
- `GeneratePuzzle(difficulty)` → grid
- `SolvePuzzle(grid)` → solution
- `ValidateMove(grid, row, col, value)` → boolean
- `GetHint(grid)` → `{row, col, value, explanation}`
- `CheckUniqueness(grid)` → boolean

### Ports and adapters
- `IGameStorage` (save/load/clear) → `LocalStorageGameStorage`
- `IPuzzleGenerator` → `TransformationGenerator`, `HoleDiggingGenerator`

## Solver Architecture
- **Constraint propagation** (before search): naked singles, hidden singles, naked/hidden pairs-triples-quads, pointing pairs, box-line reduction.
- **Advanced techniques**: x-wing, swordfish, jellyfish, XY-wing, XYZ-wing, forcing chains, simple/multi-coloring, unique rectangles, ALS.
- **Search**: backtracking with MRV heuristic (fewest candidates first); backtrack on contradiction.
- **Technique hierarchy for hints/difficulty**: easy = naked/hidden singles; medium = naked/hidden pairs, pointing pairs; hard = x-wing, swordfish, jellyfish; expert = chains, ALS, uniqueness techniques.

## Difficulty Rating
- Technique points: naked singles 1, hidden singles 2, naked pairs 3, hidden pairs 4, pointing pairs 5, x-wing 10, swordfish 15; sum → category.
- Complexity metrics: initial clue count (fewer = harder), symmetry score, branching factor, max search depth.
- Human time targets: easy <2 min, medium 2–5 min, hard 5–15 min, expert 15+ min.

## Pencil Marks / Notes
- Data: `notes[row][col][digit]` boolean 3D array or `Set<Digit>` per cell; init 1–9 for empty cells; clear when filled.
- Auto-fill on puzzle start; update affected cells after each move; remove numbers appearing in same row/col/box.
- UI: small corner numbers, toggle notes mode, click to toggle, auto-clear on fill, highlight related notes.

## Puzzle Generation
- **Seed-based transformation** (fast, no backtracking): start from known solution; rotate 0/90/180/270°; shuffle row/column groups (bands/stacks) and rows/columns within groups; swap digits. ~2.4T+ unique puzzles per seed.
- **Hole-digging** (quality): remove cells symmetrically, verify unique solution after each removal, stop before ambiguity. Target clues: easy ~40, medium ~35, hard ~30.
- **Pattern-based** (consistent difficulty): predefined seed patterns, backtracking fill, uniqueness-preserving removal, symmetry constraints.

## State Management
```typescript
interface GameState {
  grid: number[][];
  initialGrid: number[][];
  selectedCell: { row: number; col: number } | null;
  notes: number[][][]; // [row][col][digit]
  mistakes: number;
  timer: number;
  status: 'not-started' | 'playing' | 'completed';
  difficulty: 'easy' | 'medium' | 'hard';
  history: GridState[]; // For undo/redo
}
```
- Immutable updates via typed actions: `SELECT_CELL`, `INPUT_VALUE`, `CLEAR_CELL`, `TOGGLE_NOTE`, `UNDO`, `REDO`; reducer returns new state; history stack for undo/redo.
- Persistence: auto-save to localStorage on state change, debounced; restore on load; clear on completion or explicit reset.

## Game Flow
```
Boot → Menu (difficulty selection) → New Game Generation → Gameplay
                                                          ↓
                                                    Pause/Resume
                                                          ↓
                                                      Game Over
                                                          ↓
                                                    Restart/New Game
```
- Boot straight to gameplay; no title screen.
- Difficulty selection is an explicit user action; generation is client-side after selection.
- State persists across refreshes.
- Restart resets to the initial puzzle state, not a new generation.

## File Size Limits
- Production TS/JS: max 200 lines (excluding comments/blank lines).
- Test files: max 400 lines (excluding comments/blank lines).
- Enforced by ESLint `max-lines`. Over limit → extract functions/components/modules.

## Testing Expectations
- Jest is the test runner; tests live under `app/**/*.test.ts` and `app/**/*.spec.ts`.
- Changing game selection, page behavior, or solver logic → update/add tests in the same area.
- Prefer targeted checks, but run the relevant project test set before concluding work.
- Strategy tiers: unit tests for solver/generator/validation/rules; integration tests for game flow, state transitions, persistence, undo/redo, hints; UI tests optional (rendering, input, keyboard nav, responsive).

## Validation Commands
- `npm test -- --runInBand`
- Narrow bug fix → run the specific test file first, then the broader suite if needed.

## Style and Safety
- Explicit TypeScript types where they aid clarity; preserve existing naming style.
- No new dependencies unless the task requires them.
- Deterministic puzzle and page-state behavior.
- Strict mode; no `any`; explicit return types; discriminated unions for state; branded types for domain concepts (`Grid`, `CellIndex`).
- Domain types: `Digit = 1|2|3|4|5|6|7|8|9`, `Difficulty = 'easy'|'medium'|'hard'`, `Grid = Digit[][]`, `Cell = { value: Digit|0; given: boolean; notes: Set<Digit> }`.
- Immutability: readonly types, copy-on-write state updates, immutable grid ops in solver.

## Decision Principles
- Random game requests → randomness only after user-triggered action or client-only state update.
- "Start new game" → fixed current game until user selects difficulty and confirms.
- Default to "sudoku first, UI simple, test-backed".

## Documentation Maintenance
- Update README.md when architecture or features change: keep architecture overview, feature highlights, tech stack, install/usage instructions in sync.

## Regression Prevention
- Run tests before committing, even for small fixes (`npm test` includes `--runInBand`).
- Core-logic changes (solver, generator, validation): verify existing puzzles still solve and generate valid unique solutions.
- UI changes: verify game flow (select difficulty → start → moves → win) works with no hydration errors or state inconsistencies.
- Check SSR hydration after changes involving `useEffect`, random values, or browser APIs; verify dev and production builds.
- Edge cases: empty grid, all zeros, already-solved grid, invalid grid, rapid state changes, keyboard nav, touch input.
- Verify localStorage persistence after state changes: save/restore across refreshes.
- After refactors: update all imports, check for circular dependencies.
- After new dependencies: verify no breakage or hydration/SSR issues.
- Run the full suite after significant changes, not just the feature's test file.
- On regression: find root cause, add a reproducing test, fix, commit with the regression test.

### Automated Regression Protection
- Pre-commit: Husky + lint-staged run ESLint/Prettier on staged files (TS/JS and config files).
- `npm test` → `--runInBand`; `npm run test:ci` → `--runInBand --ci --coverage --maxWorkers=2`.
- CI: Prettier check (`npm run prettier:check`), coverage collection, optional Codecov (`CODECOV_TOKEN`), all checks must pass before merge.
- Tooling: ESLint (200/400-line limits), Prettier, `npm run tsc`, Knip (unused exports/deps).

## Performance
- Generation: transformation-based for instant puzzles; cache pre-generated puzzles by difficulty; background workers for hole-digging.
- Solver: constraint propagation before backtracking; MRV heuristic; early termination on uniqueness checks; limit search depth for real-time hints.
- Rendering: memo to avoid re-renders; batch state updates; CSS transforms for animations.

## Accessibility and Usability
- Input: keyboard (arrows, number keys), touch (tap + number pad), mouse (click + on-screen controls), shortcuts (Ctrl+Z undo, Ctrl+Y redo).
- Visual feedback: highlight selected cell and related row/col/box; same-number highlighting; optional mistake highlighting; notes visualization; optional timer.
- Progress assistance: hint system (next logical move), optional mistake checking, optional auto-fill notes, reveal-solution as last resort.

## Governance
- `main` is protected by a `main-protection` ruleset: pull requests
  required, no force-pushes, no branch deletion, no bypass actors.
  Squash-and-merge only, and only after the required check (`test`) is
  green - direct pushes to `main` are rejected.

## Shared standards (dev-standards)

Gates, hooks, and agent rules are vendored from the `cassiossousa/dev-standards`
submodule at `.standards/` — see `standards.config.json` and
`docs/adopting.md` in that repo. Never edit vendored files; run
`npm run standards:sync` after a submodule bump.

<!-- dev-standards:begin universal-rules -->
## Hard Forbidden Anti-Patterns (Instant Rejection)

- **NO Type/Lint Escape Hatches:** Never write `any`, `@ts-ignore`,
  `@ts-expect-error`, `@ts-nocheck`, `as unknown as T`, `cast()` to silence
  the checker, `getattr` tricks, or add `eslint-disable` /
  `biome-ignore` / `# type: ignore` / `# noqa` / `pylint: disable` comments
  to make a gate pass - fix the underlying code instead. Narrow unknown
  data at runtime boundaries. Existing suppressions are debt: remove them
  by fixing the code, never by silencing the rule.
- **NO Tautological "Test Theater":** Never write snapshot-only tests or
  `expect(fn).toHaveBeenCalled()`-style mocks that pass when the core logic
  is broken. Assert behavior and state.
- **TDD - NO Behavior Changes Without a Failing-First Test:** Every change
  to runtime behavior - bug fixes, new features, behavior-affecting
  refactors - follows red → green → refactor: write the test that captures
  the intended behavior, RUN it and watch it fail against the current code,
  then implement, then watch it pass. Bug fixes specifically need a
  regression test that (1) fails on the broken code and (2) guards the
  fix. Exempt: docs, config, types-only changes, and test-only changes.
  When a behavior is genuinely untestable, prove it with the narrowest
  real check available BEFORE fixing - never ship an unverified fix.
- **NO Re-Declared Business Constants in Tests:** Specs must not copy
  production constants, patterns, routes, or storage keys - import them
  from source so tests fail when the rule drifts.
- **NO Personal/Sensitive Data Versioned:** CPF, RG, CNH (driver's
  license), birth date, phone, email, full home address (CEP, street,
  neighborhood, number), marital status, and demographic/personal answers
  are PII - they live only in databases and runtime responses, NEVER in
  tracked files, fixtures, snapshots, mocks, tests, docs, or commit
  messages. Test fixtures/mocks use synthetic values only. Contact happens
  via public profiles, not a committed email.
- **NO Unapproved Dependencies:** Do not install new packages without
  explicit approval.
- **NO Unapproved Version Bumps:** Version bumps default to patch; only
  bump minor or major when the user explicitly approves.
- **NO Ghost Files or Dead Code:** Do not leave unused exports, dead
  helpers, or commented-out code blocks behind. Delete dead code
  deterministically - prove non-reachability with the repo's dead-code
  gate (e.g. `knip`, `knip --production`), coverage, and search before
  removing; run the `prune-dead-code` skill for dedicated cleanup
  passes.
- **NO Failure Masking:** Never turn a failure into a success signal: no
  empty or constant-returning `catch`/`.catch()` handlers, no `|| true` /
  `|| :` exit-status masks, no `continue-on-error: true`, no
  `if-no-files-found: warn|ignore`, no `set +e`. Handle it explicitly
  (log + rethrow, consume `steps.<id>.outcome`, or an observable
  fallback) or let it fail loudly. Enforced by `@cassioss/no-failure-masking`
  and the `check-failure-masking` gate.
- **NO Force-Push to `main`:** never run `git push --force`,
  `--force-with-lease`, or any history-rewriting push against `main`.
  Fix mistakes with a new commit (or follow the repo's branching/PR
  policy), and restrict force-pushes to your own unshared feature
  branches.
<!-- dev-standards:end universal-rules -->

<!-- dev-standards:begin commit-hygiene -->
## Definition of Done - gate tiers

Default to targeted local checks; CI is the authoritative full gate.

| Tier        | When                                                        |
| ----------- | ----------------------------------------------------------- |
| Pre-commit  | Every commit - fast file-scoped checks on staged files only |
| Commit-msg  | Every commit - conventional-commit format enforced          |
| Pre-push    | Every push - fast repo gates within a small time budget     |
| CI          | Every push/PR - the authoritative merge gate                |
| Manual deep | High-risk changes only - runtime/deep checks CI excludes    |

Before finishing ANY task:

1. Stage the files you changed and run the staged-file gate (e.g.
   `npx lint-staged` or the repo's `verify-pre-commit`); fix failures and
   re-stage.
2. Run the narrowest checks that cover the change (typecheck, focused
   tests, lint).
3. Do NOT run the full local gate for routine small changes - CI runs it
   on every push/PR. Run it manually only for broad refactors,
   dependency/build-system changes, or explicit user request.

**Commit-path check:** targeted checks green do NOT prove the change can
be committed. After editing files, stage them and run the staged-file gate
(or attempt the commit itself) and fix any failure. Never finish a task
leaving `git commit` broken. If a hook failure is environmental, fix the
tooling - do not bypass the hook.
<!-- dev-standards:end commit-hygiene -->

<!-- dev-standards:begin green-ci -->
## Green-CI Guarantee and Workflow Integrity

- **Every change must merge green.** CI is the authoritative gate. For
  routine changes, targeted local checks plus pre-commit/pre-push hooks
  are enough; run the full local gate only for broad or high-risk
  changes.
- **Never weaken CI to make it pass.** Do NOT edit `.github/workflows/`,
  CI scripts, thresholds, baselines, or gate logic to bypass a failure -
  fix the underlying code instead. The only sanctioned pressure valves
  are documented ones (explicit opt-out markers, `--update-baseline`-style
  commands for intentional baseline growth).
- **Workflow changes require explicit request.** Only modify CI workflows
  (`.github/workflows/*.yml`) when the user explicitly asks for it. All
  other gates - scripts, configs, thresholds in repo tooling - may be
  adjusted when a change legitimately requires it, but never to mask a
  regression.
<!-- dev-standards:end green-ci -->
