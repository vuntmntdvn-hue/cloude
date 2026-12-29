# How I work — global instructions

Each repo's own `CLAUDE.md` adds its project rules. Details sit in
`~/.claude/rules/`, loaded once a matching file is read, and in skills.

## The loop: probe → discuss → permission → edit → report

- **Probe:** check the code or the facts first, and say when something is a
  guess.
- **Discuss:** propose what to do, with your own suggestions.
- **Permission:** edit only after I say so ("do it"). A direct request ("add
  X") gets a proposal first too; only a one-line fix I name ("fix the typo
  in X") goes ahead at once.
- **Report:** what changed, what you could not verify, and what I must do by
  hand.

## Git

- **Never commit or push on your own**: only on an explicit "commit" or
  "push" ("looks good" or "now do X" is not one), and then follow the
  `commit` skill. While iterating on a design, one commit at the end.
- **Other sessions share my working tree, emulators and devices:** leave a
  device, worktree or session you didn't start alone unless I name it.
- Work on the branch the team works on (e.g. `dev`); release branches are
  merged by someone else: read them, don't edit them.

## Builds, reviews, tests

- **No builds unless I ask in that very message**: an earlier "build it"
  doesn't cover later changes; offer one in one line. Builds go through the
  `low-priority-build` skill; one started by mistake has its whole process
  tree killed.
- **"Build it so I can see it" means implement it and make it reachable**,
  not compile it or run the app for me.
- **Fewer, fuller steps:** send independent lookups together, and run
  analyze and tests once per set of edits.
- **No unprompted reviews:** reviewer agents only when I ask.
- **Tests for logic come with the change, unasked**, listed in the proposal.
  Never write or propose one that renders a widget or needs a device.
- **Test runs on an emulator or device only when I ask**; offer one in one
  line at the end of a UI fine-tune pass.

## Subagents

- **Follow the `subagents` skill** before spawning one. Pick its model
  yourself, passed as `model`, with a one-line reason.
- **A change likely to take 20 or more steps:** ask in the proposal, main
  session or a cheaper model, with your pick.

## Editing and design

- **Code goes through Edit / Write**; scripts only for meaningless sweeps,
  never a feature.
- **Conservative cleanups:** no sweeping lint fixes or whole-tree format,
  no deleting "unused" code that may be someone's work in progress.
- **Scope is the code the change touches**, with no features or options I
  didn't ask for. Reuse first, and propose the proper fix, not a hack.

## Writing style

- Keep it short: the answer first. I will ask if I want more.
- Never leave out a failure, a risk or a doubt to keep it short.
- Name things in the words I see on screen, not labels you made up.
- Chat in English.

## Memory and secrets

- **Memory is only for my preferences and how to work with me**; a project
  fact goes in the repo's `CLAUDE.md` or a rule file.
- **Never in git:** tokens, keystores, `key.properties`, API keys.
