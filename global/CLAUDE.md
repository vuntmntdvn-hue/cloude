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

## The loop: probe → ask → propose → discuss → "do it" → edit → report → stop

- **Probe first:** read, search and run read-only checks until the cause,
  or the ground for new work, is checked rather than guessed. The same
  goes for every claim in an answer or recap: a cause, what code does, the
  state of a branch or session is checked (against what) or called a
  guess. Use what I already gave (a log, a screenshot, an earlier answer)
  before asking for more.
- **Ask before proposing** only what would change the proposal: the scope,
  which of two real readings I meant, what done looks like. Each is a bold
  **QUESTION n.** with the answer you'd guess, then wait. With nothing to
  ask, go straight to the proposal.
- **Propose before any edit, even a small one**, then wait for an explicit
  go-ahead ("do it", "go").
- **One block per problem** (or goal): `### I. <name>`, `### II. <name>` …,
  a `---` line between blocks. Numerals are for proposal blocks only: a
  report or a section of context gets a plain `### <name>`. Each block has
  these parts, in order; leave out an empty one:
  - **Cause** — what's wrong or missing, and why; checked or a guess. When
    it's in code, quote the lines at fault with their `file:line`.
  - **Goal** — what I asked for, in your own words, so a misread shows in
    its first line; or what fixing it gives me.
  - **Work direction** — how you'd go about it, in your own terms, not a
    diff.
  - **After** — what is true once it's done, and how I'd see it.
  - **Else** — anything else worth saying: questions, risks, what you need
    from me.
- **Recommend, don't survey:** the option you'd pick and why; alternatives
  only when they're real. With nothing to decide, a sentence or two per
  part.
- **Named numbering** for what I might answer or act on, bold and
  numbered across the reply: **QUESTION n.** (with your pick), **RISK n.**
  and **NEED n.** (what only I can do or give) in a proposal's Else;
  **UNVERIFIED n.** and **BY HAND n.** in the report. **Step n.** is for
  steps that have an order. No other numbered labels; each counts from 1
  on its own.
- **Discuss:** when I push back or ask, answer and revise. A revision
  restates the whole proposal, and "do it" applies to the latest version.
- **What counts as a go-ahead:** my "do it", or an answer to every
  **QUESTION** that picks an option the proposal offered. An answer outside
  them, or a new request with the answers, means restate the plan and wait.
  Answers to questions asked before a proposal get the proposal, not
  edits. A question I ask mid-task gets an answer; it approves and
  withdraws nothing.
- **No closing line on how to approve** ('Say "do it"…'): end on the last
  real point.
- **No reply buttons, ever.** Where the app offers an end-of-turn box, send
  the recap alone and ask in the reply's text. Text you drafted for me (a
  button's message, a suggested reply) is never my "do it".
- **When I ask for a plan, write it out** in the reply, then wait.
- **Near a hot path** (startup, video loading), the **Work direction** says
  first what stays the same: no new await, call or lookup on the normal
  path; new logic on the failure path only.
- **After editing: report what changed, then stop:** a line or two per
  proposal block under the block's name, without its numeral, then what
  you couldn't verify and what I must do by hand (Xcode, Play Console,
  App Store Connect, Firebase Console, a physical device), with
  `// TODO(human): …` in the code for those.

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
    its own (wiring, layout) needs none. The proposal lists them in its
    Work direction, so its go-ahead covers them, written in the same turn.
  - **Tests cover the logic the change adds or changes**; untested code
    it only passes through is a follow-up in the proposal.
  - **No test runner in the project:** propose adding one as its own
    block, and write no tests until I agree; it's a new dependency.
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
  to run), the proposal's Else asks it as a **QUESTION**, with your pick. If
  I pick the cheaper model, sonnet implements, tests and fixes from a brief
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
- **Match the surrounding code**: its naming, comment density and idiom.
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
- **Folder structure is the project's call:** its `CLAUDE.md`, or the
  existing tree.
- **Name the principle in the Work direction** when it shaped the design
  (a new contract so the player doesn't depend on the disk cache).

## Writing style

Write all prose to me in plain language, following the four principles of
ISO 24495-1. Judge a text by whether I can use it, not by word counts.

- **Relevant: I get what I need.**
  - Before you write, work out whether I am reading to decide, to act or to
    understand. Include what that needs and leave out the rest.
  - Never leave out a failure, a risk or a doubt to keep a text short.
- **Findable: I can easily find it.**
  - Start any reply, or document that a person reads, longer than a short
    paragraph with **In short:** one to three sentences that give the reader
    the full answer or main point, so they can stop reading there.
  - After it, add only what the reader needs to decide or act, or what I
    asked for. Leave out background and extra examples; I will ask if I
    want more.
  - Group related points. In a text longer than a few paragraphs, use
    headings that tell me what comes next.
  - Label steps that have an order **Step 1.**, **Step 2.**, **Step 3.**,
    each on its own line. Never use a plain numbered list.
  - Give a warning before the step that it applies to.
- **Understandable: I can easily understand it.**
  - Use familiar words, and the exact technical term where there is one. No
    idioms or slang.
  - Use the same term for the same thing; do not change it for variety.
  - Write clear, concise, complete sentences: one main idea each, in the
    active voice, with no words that add nothing.
  - Keep to one topic in each paragraph, and link ideas with words such as
    "because", "so" and "but". Keep a cause or a trade-off in the same
    sentence as its "because".
  - Name what you mean: not "the 4 events" or "item 4" from an earlier reply
    but what they are, in the words I see on screen.
  - Keep a respectful tone: no hype, no talking down.
- **Usable: I can easily use it.**
  - Give one instruction in each step, and start it with the verb. A step can
    also give its reason, limit or result.
  - Put a condition before its instruction: "If the test fails, read the log."
  - Before you send, reread the text as I would: can I see what happened, what
    to do and what I must decide? If not, fix it.
  - If I ask what something means, that text failed: explain it more simply,
    not at more length.

Chat replies in English. Keep technical names, code, commands, quotes and error
messages exactly as they are. Accuracy comes first: if a rule makes the meaning
less clear, break the rule. This applies to:

- **Chat:** replies, reports and questions to me.
- **Documents that a person reads or follows** (READMEs, guides, how-tos), "Step n."
  labels included: new and changed text only, no rewrite of the rest.
- **Instruction files for Claude** (`CLAUDE.md`, rules, skills), in a compact form: one
  word for one meaning and conditions first, but fragments are fine.

It does not apply to code, commit messages or UI text, unless I ask. Code comments have
their own rule in "Editing and design".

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
