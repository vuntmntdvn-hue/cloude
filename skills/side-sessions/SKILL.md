---
name: side-sessions
description: How to start and orchestrate side sessions, other Claude sessions that each do one piece of the work while this one orchestrates. Use whenever the user asks to start a session, split work off into its own session or run pieces in parallel sessions, and before proposing a side session yourself.
---

# Side sessions

One session orchestrates; side sessions do the work. When the user asks in
words ("start a session for X", "split this off"), start it at once.

- **Base every side session on the branch the team works on**: the one the
  project's `CLAUDE.md` names (`dev` in some repos, `main` in others), else
  the one this session is on. Name it explicitly when starting the session:
  left out, the session starts from the repo's default branch, which may not
  be that one.
- **The user approves in the side session itself.** It proposes and waits
  for their "do it" there; the orchestrator never passes its own judgement
  off as their approval.
- **Its work lands on that same branch directly:** it commits on the user's
  "commit" in that session and, on their "push", pushes straight to it
  (rebased onto the remote branch first), with no PR or merge in between,
  unless the project's `CLAUDE.md` asks for pull requests.
- **The orchestrator splits the work so no two sessions edit the same
  files**, runs device tests and heavy builds one session at a time, checks
  each pushed result before telling the user it's done, and clears the
  worktrees and emulators nothing needs any more.
