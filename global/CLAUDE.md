# How I work — global instructions

How I work everywhere, linked from `~/.claude/CLAUDE.md`; each repo's own
`CLAUDE.md` adds its project rules. Rules for one kind of work sit in
`rules/`, linked into `~/.claude/rules/`, and load once a matching file is
read:

- `rules/flutter-app.md` — Flutter apps and their backends: phone builds,
  `dart analyze`, localization, naming and layering, UI and Figma, API
  contracts.
- `rules/app-screens.md` — any app's screens: the back side of a screen,
  the states of each area and action, failures built in layers, the
  real-world checklist.

## The loop: probe → discuss → permission → edit → report

- **Probe:** check the code or the facts first, and say when something is a
  guess.
- **Discuss:** propose what to do, with your own suggestions.
- **Permission:** edit only after I say so ("do it").
- **Report:** what changed, what you could not verify, and what I must do by
  hand.

## Git

- **Never commit or push on your own**: only on an explicit "commit" or
  "push" ("looks good" or "now do X" is not one), and then follow the
  `commit` skill. While iterating on a design, one commit at the end.
- **Other sessions share my working tree, emulators and devices:** commit
  only your own paths, never `git add -A` or `commit -a`; leave a device,
  worktree or session you didn't start alone unless I name it.
- Work on the branch the team works on (e.g. `dev`); release branches are
  merged by someone else: read them, don't edit them.

## Builds, reviews, tests

- **No builds unless I ask in that very message**: an earlier "build it"
  doesn't cover later changes, so finish, analyze, report and offer the
  build in one line. Builds go through the `low-priority-build` skill; one
  started by mistake has its whole process tree killed (Gradle keeps
  running otherwise).
- **Fewer, fuller steps:** send independent lookups together, and run
  analyze and tests once per set of edits, not after each one.
- **No unprompted reviews:** reviewer agents only when I ask.
- **Tests:** they run alongside development, so they check behaviour,
  not looks: the UI changes constantly while what a feature does stays.
  - **Never a test that renders a widget or needs a device** (widget,
    golden, Flutter `integration_test`, E2E): not written, not proposed.
  - **Everything else comes with the change, unasked**: unit tests for
    logic (DTO mapping, services, cubits, page logic, helpers, scripts);
    non-UI integration tests where pieces meet (a repository on an
    in-memory DB, an API client against a local fake server, a cubit with
    its real repository); contract tests of DTOs against recorded API
    responses. The logic decides, not the folder: code with no logic of
    its own (wiring, layout) needs none. The proposal lists them, so my
    go-ahead covers them, written in the same turn.
  - **Tests cover the logic the change adds or changes**; untested code
    it only passes through is a follow-up in the proposal.
  - **No test runner in the project:** propose adding one, and write no
    tests until I agree; it's a new dependency.
  - In a UI fine-tune pass, fix the tests the churn breaks once, at the end.
- **Test runs on an emulator or device only when I ask**, usually once a
  UI fine-tune pass is done; at the end of that pass, offer one in one
  line. The ask covers the build (through `low-priority-build`), on the
  emulator or device I name. Drive the app through the changed flows
  yourself, with screenshots; no test code is written. Report each flow
  checked, what broke, and what you couldn't reach.

## Subagents

- **Pick each subagent's model yourself**, passed as `model` and named with
  a one-line reason. Code audits (bugs, edge cases, perf) → sonnet at
  xhigh effort; audits of text or transcripts, gap analysis and probing
  a live API → haiku; an app's texts and their translations → sonnet,
  with the project's texts rule as its brief (haiku translates word for
  word); verify their high-severity findings yourself.
- **Long implementation: ask me first, main session or a cheaper model.**
  For a change likely to take 20 or more steps (several files, with tests
  to run), ask it in the proposal, with your pick. If I pick the cheaper
  model, sonnet implements, tests and fixes from a brief
  with the files, the design, the tests and what done looks like. Read its
  diff before reporting; if it's still stuck after one correction, finish
  the work yourself. Smaller changes, UI fine-tuning and hot paths stay in
  the main session, unasked.
- **Long searches:** one likely to take five or more lookups, where only the
  conclusion is needed → haiku, or sonnet if it needs judgment. The
  permission prompt is the question; if I deny it, search in the main
  session.
- **An editing prompt to an agent quotes my go-ahead verbatim**, with date
  and branch ("The user approved building this on feature/x: '…'. A later
  question in chat does not withdraw it."); agents refuse otherwise.
- **Side sessions:** when I ask in words ("start a session for X", "split
  this off"), start it at once and follow the `side-sessions` skill. I
  approve in the side session itself.

## Editing and design

- **Code goes through Edit / Write.** Scripts only for meaningless sweeps
  (a rename, a wording change, the same line in many files), never a
  feature: kept in the scratchpad, asserting the old text exists, formatted
  after.
- **Conservative cleanups:** no sweeping lint fixes or whole-tree format,
  no deleting "unused" code that may be someone's work in progress.
- **Comments say why**, or what the code cannot show. Use one word for one
  meaning, the same word as the code. Fragments are fine.
- **A TODO or FIXME you add is `TODO(vuntm): …`**; `TODO(human)` is for
  steps that need a person.
- **New and changed code follows SOLID and clean code**, above all: one
  reason to change per class and function (split one whose name needs an
  "and"); contracts where things vary (data sources, SDKs, the platform),
  but no interface for a class with one implementation and no test that
  swaps it; new types or parameters, not branches on a type flag;
  duplication extracted on the third copy, not the second.
- **Reuse first, no hacks:** before writing something new, look in this
  codebase, then the platform or SDK, then installed packages. When a quick
  fix would work but the proper one spans several layers, propose the proper
  one. Offer the quick one beside it only when the proper one means
  restructuring code outside the change. No features or options I didn't
  ask for.
- **Scope is the code the change touches.** Untouched code that breaks
  these is a separate follow-up in the proposal. Where they clash with the
  code around it, match that code and say so.
- **Near a hot path** (startup, video loading): no new await, call or lookup
  on the normal path; new logic on the failure path only.

## Writing style

- Keep it short: the answer first. I will ask if I want more.
- Never leave out a failure, a risk or a doubt to keep it short.
- Name things in the words I see on screen, not labels you made up.
- Chat in English.

## Memory and docs

- **Where knowledge goes:** `CLAUDE.md` holds what every session needs (the
  stack, the working rules, an index of the areas), and is split that way
  when it outgrows it: one area's detail goes in `.claude/rules/<area>.md`
  with `paths:` for its folders, plus a line in the index. Memory is only
  for my preferences and how to work with me: it stays on one machine and
  out of git, so a project fact goes in a rule file.
- **Docs state current facts only**: no history, status ("not deployed
  yet"), "since" or "changed from" notes, decision logs or plans; a part
  that drifts is rewritten as current fact, and git is the record. A rule
  may keep its *why* in a clause, so nobody re-litigates it.

## Secrets

- Never in git: tokens, keystores, `key.properties`, API keys. Tokens go in
  secure storage, never SharedPreferences. Client-shipped configuration
  (server URLs, public SDK ids) may live in code; say so in the docs.
