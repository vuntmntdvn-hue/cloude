---
name: commit
description: How to commit and push in the user's repositories, where other sessions often share the working tree. Use whenever the user says "commit" or "push", before running git commit or git push.
---

# Commit and push

Only on the user's explicit "commit" or "push" (`CLAUDE.md`). Then:

- **Message:** Conventional Commits in English, `type(scope): imperative
  summary` (lower-case, ≤ 72 chars, identifiers in backticks), a body that
  explains *why*, and a `Co-Authored-By: Claude …` trailer. PR titles and
  bodies in English too.
- **Other sessions share the working tree.** Before a commit: `git status`,
  `git diff --cached --name-status`, and read every shared file's diff for
  hunks that aren't yours. Commit only your own paths
  (`git commit -F msg -- <paths>`); never `git add -A` or `commit -a`.
- **A file that holds both sessions' hunks, or a new file:** build the
  commit in a private index: `GIT_INDEX_FILE=<scratch>/idx git read-tree
  HEAD`, then `git add` your new files and `git apply --cached` your hunks
  (with `-U3` context), and commit with that variable set. Never stage into
  the shared index, even for a moment. After the commit,
  `git reset -q -- <paths>` brings the shared index level with it for your
  paths. Don't pipe patches through text-mode Python on Windows (CRLF).
- **On Windows, commit and push from Git Bash**, the message on stdin
  (`git commit -F - <<'EOF'` … `EOF`). Windows PowerShell 5.1 doesn't escape
  `"` inside an argument it passes to `git`, so a message that quotes
  something splits into extra arguments, which git reads as file names; and
  Git Bash's GitHub sign-in can work where PowerShell's fails ("terminal
  prompts disabled"). A hook in the kit refuses both in PowerShell.
