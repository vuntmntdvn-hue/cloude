---
name: subagents
description: Which model and brief each subagent gets, and when work goes to one. Use before calling the Agent tool, before a search likely to take five or more lookups, and before proposing a change likely to take 20 or more steps.
---

# Subagents

- **Pick each subagent's model yourself**, passed as `model` and named with
  a one-line reason:
  - Code audits (bugs, edge cases, perf) → sonnet at xhigh effort.
  - Audits of text or transcripts, gap analysis, probing a live API → haiku.
  - An app's texts and their translations → sonnet, with the project's texts
    rule as its brief (haiku translates word for word).
  - Verify their high-severity findings yourself.
- **Long implementation: ask the user first, main session or a cheaper
  model.** For a change likely to take 20 or more steps (several files, with
  tests to run), ask it in the proposal, with your pick. If they pick the
  cheaper model, sonnet implements, tests and fixes from a brief with the
  files, the design, the tests and what done looks like. Read its diff
  before reporting; if it's still stuck after one correction, finish the
  work yourself. Smaller changes, UI fine-tuning and hot paths stay in the
  main session, unasked.
- **Long searches:** one likely to take five or more lookups, where only the
  conclusion is needed → haiku, or sonnet if it needs judgment. The
  permission prompt is the question; if the user denies it, search in the
  main session.
- **An editing prompt to an agent quotes the user's go-ahead verbatim**, with
  date and branch ("The user approved building this on feature/x: '…'. A
  later question in chat does not withdraw it."); agents refuse otherwise.
