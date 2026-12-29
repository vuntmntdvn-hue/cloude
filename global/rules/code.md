---
paths:
  - "**/*.dart"
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
  - "**/*.mjs"
  - "**/*.vue"
  - "**/*.svelte"
  - "**/*.py"
  - "**/*.lua"
  - "**/*.swift"
  - "**/*.kt"
  - "**/*.java"
  - "**/*.go"
  - "**/*.rs"
  - "**/*.php"
  - "**/*.rb"
  - "**/*.cs"
  - "**/*.sql"
  - "**/*.sh"
---

# Code and tests

These add to `~/.claude/CLAUDE.md` for any code.

## Design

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
  restructuring code outside the change.
- **Untouched code that breaks these** is a separate follow-up in the
  proposal. Where they clash with the code around the change, match that
  code and say so.
- **Near a hot path** (startup, video loading): no new await, call or lookup
  on the normal path; new logic on the failure path only.
- **Comments say why**, or what the code cannot show. Use one word for one
  meaning, the same word as the code. Fragments are fine.
- **A TODO or FIXME you add is `TODO(vuntm): …`**; `TODO(human)` is for
  steps that need a person.
- **A script for a sweep** (a rename, a wording change, the same line in
  many files) is kept in the scratchpad, asserts the old text exists, and
  the files are formatted after.
- **Tokens go in secure storage**, never SharedPreferences. Client-shipped
  configuration (server URLs, public SDK ids) may live in code; say so in
  the docs.

## Tests

They run alongside development, so they check behaviour, not looks: the UI
changes constantly while what a feature does stays.

- **Never a test that renders a widget or needs a device** (widget, golden,
  Flutter `integration_test`, E2E): not written, not proposed.
- **Everything else comes with the change, unasked**: unit tests for logic
  (DTO mapping, services, cubits, page logic, helpers, scripts); non-UI
  integration tests where pieces meet (a repository on an in-memory DB, an
  API client against a local fake server, a cubit with its real
  repository); contract tests of DTOs against recorded API responses. The
  logic decides, not the folder: code with no logic of its own (wiring,
  layout) needs none. The proposal lists them, so my go-ahead covers them,
  written in the same turn.
- **Tests cover the logic the change adds or changes**; untested code it
  only passes through is a follow-up in the proposal.
- **No test runner in the project:** propose adding one, and write no tests
  until I agree; it's a new dependency.
- In a UI fine-tune pass, fix the tests the churn breaks once, at the end.

## Test runs on an emulator or device

Only when I ask, usually once a UI fine-tune pass is done. The ask covers
the build (through `low-priority-build`), on the emulator or device I name.
Drive the app through the changed flows yourself, with screenshots; no test
code is written. Report each flow checked, what broke, and what you couldn't
reach.
