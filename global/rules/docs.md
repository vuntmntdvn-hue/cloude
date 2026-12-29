---
paths:
  - "**/*.md"
---

# Docs and instruction files

These add to `~/.claude/CLAUDE.md` for any Markdown file.

- **What goes in a `CLAUDE.md`:** what every session needs (the stack, the
  working rules, an index of the areas). When it outgrows that, one area's
  detail goes in `.claude/rules/<area>.md` with `paths:` for its folders,
  plus a line in the index.
- **Docs state current facts only**: no history, status ("not deployed
  yet"), "since" or "changed from" notes, decision logs or plans; a part
  that drifts is rewritten as current fact, and git is the record. A rule
  may keep its *why* in a clause, so nobody re-litigates it.
