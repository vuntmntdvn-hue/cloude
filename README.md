# claude-portable — set up Claude Code the way vuntm works

This repo copies the user's Claude Code workflow onto a new machine
(Windows with Git Bash, or Linux; macOS works too). If you are an agent
setting it up: follow the steps in order, **ask before overwriting anything
that already exists**, and report what you installed and what you skipped.

Get it first (the commands below run from inside it):

```bash
git clone https://github.com/vuntmntdvn-hue/cloude.git ~/claude-portable
cd ~/claude-portable
```

## What's here and where it goes

| File | Goes to | What it is |
|---|---|---|
| `global/CLAUDE.md` | `~/.claude/CLAUDE.md` (link) · Windows: copy | Global instructions: how the user works (probe → discuss → permission → edit → report; no unasked commits or builds; tests; subagents; scope of edits; memory and secrets). It loads in every session, so it stays short; details sit in the rules and skills below. |
| `global/rules/code.md` | `~/.claude/rules/code.md` (link) · Windows: copy | Rules for any code (SOLID and clean code, reuse, comments, hot paths, which tests to write, test runs on a device). Loads in any project once a source file is read. |
| `global/rules/docs.md` | `~/.claude/rules/docs.md` (link) · Windows: copy | What goes in a `CLAUDE.md` or a rule file, and docs that state current facts only. Loads in any project once a Markdown file is read. |
| `global/rules/flutter-app.md` | `~/.claude/rules/flutter-app.md` (link) · Windows: copy | Flutter app and backend habits (phone builds, `dart analyze`, localization, layering, UI and Figma, API contracts). Loads in any project once a Dart, pubspec, ARB or OpenAPI file is read. |
| `global/rules/app-screens.md` | `~/.claude/rules/app-screens.md` (link) · Windows: copy | Rules for any app's screens (what is behind a screen, the states of each area and action, failures built in layers, the real-world checklist). Loads in any project once a Dart, TSX, JSX, Vue, Svelte, Swift or Kotlin file is read. |
| `skills/low-priority-build/` | `~/.claude/skills/low-priority-build/` | A skill that runs long builds at low priority with capped Gradle workers, so the machine stays usable. `CLAUDE.md` refers to it. |
| `skills/commit/` | `~/.claude/skills/commit/` | A skill for committing and pushing while other sessions share the working tree: the message format, committing only your own paths through a private index, Git Bash on Windows. `CLAUDE.md` refers to it. |
| `skills/side-sessions/` | `~/.claude/skills/side-sessions/` | A skill for starting and orchestrating side sessions: which branch they start from, approvals in the side session, pushing straight to the branch, one session per set of files. |
| `skills/subagents/` | `~/.claude/skills/subagents/` | A skill for picking each subagent's model and brief, and for when work goes to a subagent. `CLAUDE.md` refers to it. |
| `settings.hooks.json` | merged into `~/.claude/settings.json` | Three hooks, plus one preference (below). |
| `bin/kill-builds.sh` | `~/.local/bin/kill-builds` (link) · Windows: `~/bin/kill-builds` (copy) | Stops every Java, Gradle, Kotlin-daemon and Dart process of the user, to free the machine or clear a stuck build (below). |
| — | pub's global bin | **build_ntd**, the user's own Flutter build CLI. Not in this repo; installed from its own (step 6). |
| `.claude-plugin/marketplace.json`, `mods/` | installed as plugins, read from this folder (step 7) | Mods: plugins that change Claude Code's own interface. **where** is one panel with the session's folder, branch and uncommitted files, its context, and what Claude and its subagents are doing. |

`~` is the user's home folder: `C:\Users\<name>` on Windows (Git Bash shows it
as `/c/Users/<name>`), `/home/<name>` on Linux.

### The hooks

All are `PreToolUse` hooks: they see a tool call before it runs.

- **On the `Agent` tool:** before any subagent starts, it turns the call into
  a permission prompt that reads *"Subagent Explore on model: haiku |
  <description>"*, or *"model: NOT SET (agent default / inherited)"*. The
  user approves or denies it. It backs up the `CLAUDE.md` rule to pick each
  subagent's model and name it: the user sees the pick before the subagent
  runs. Nothing is blocked outright (`"ask"`, not `"deny"`).
- **On the `PowerShell` tool (Windows):** it refuses `git push` and a
  `git commit` with `-m` / `--message`, telling Claude to run them with the
  Bash tool (Git Bash) instead — Windows PowerShell 5.1 splits a message at
  the quotes inside it, and its push may have no GitHub sign-in. Everything
  else goes through untouched, `git commit -F <file>` included. On Linux and
  macOS there is no `PowerShell` tool, so it never runs.
- **On the `Bash` and `PowerShell` tools:** it turns `git commit`,
  `git push`, `flutter build`, `build_ntd apk` / `bundle` and any `gradlew`
  task into a permission prompt, also inside a longer command or behind
  `lowprio-build.sh`. It backs up the `CLAUDE.md` rules on commits and
  builds. It reads only the command's text, so a command that merely
  mentions one may ask too, and a script that commits or builds inside
  doesn't. Other tools that run commands or build (the desktop app's
  Terminal panel, the iOS Simulator build) are not covered.

The other key is a preference, `effortLevel: "high"`. Ask the user whether
they want it on this machine. The kit sets no output style: the default one
keeps replies short, as `CLAUDE.md` asks.

### kill-builds

`kill-builds` stops the user's `java`, `dart`, `dartaotruntime` and
`flutter_tester` processes, and anything whose command line names a Gradle
or Kotlin daemon. It prints each one before acting.

- It spares the editor's Dart language server and the Dart MCP server; `-a`
  kills those too. `-n` lists what it would kill and kills nothing.
- Linux / macOS: `SIGTERM` first so Gradle can release its locks, then
  `SIGKILL` whatever is left after 3 s. Windows: a forced stop through
  PowerShell, the only way there to see a process's command line.
- Every `flutter run` session dies with it, and any other Java app the user
  has open. Android Studio itself survives (it isn't `java`), but loses its
  Gradle sync.

## 1. Install the prerequisites

- **Claude Code**, signed in.
- **`jq`**: the hooks run it. Without it, they error on every subagent and
  shell call, and guard nothing.
  - Windows: `winget install jqlang.jq` (open a new shell afterwards).
  - Debian / Ubuntu: `sudo apt install jq` · Fedora: `sudo dnf install jq` ·
    Arch: `sudo pacman -S jq` · macOS: `brew install jq`.
- **Windows only: Git for Windows (Git Bash).** The build script uses its
  `bash`, `cygpath` and `cmd`. Claude Code's Bash tool on Windows is Git Bash
  already.
- **Linux:** `bash`, coreutils and `nice` are always there. `ionice` (in
  `util-linux`) is optional: the script uses it when present.
- For actual builds: Flutter and the Android SDK, set up as the projects need.
  They aren't part of this kit.

## 2. Copy the files

From this folder, in bash (Git Bash on Windows):

```bash
mkdir -p ~/.claude/skills ~/.claude/rules
# CLAUDE.md: if ~/.claude/CLAUDE.md exists and isn't already this link (a
# copy from an older install, or the user's own), show the user both and
# ask whether to replace it or merge them. Never overwrite it silently.
[ -e ~/.claude/CLAUDE.md ] || ln -s "$PWD/global/CLAUDE.md" ~/.claude/CLAUDE.md
ln -sf "$PWD/global/rules/code.md" ~/.claude/rules/code.md
ln -sf "$PWD/global/rules/docs.md" ~/.claude/rules/docs.md
ln -sf "$PWD/global/rules/flutter-app.md" ~/.claude/rules/flutter-app.md
ln -sf "$PWD/global/rules/app-screens.md" ~/.claude/rules/app-screens.md
cp -r skills/commit skills/low-priority-build skills/side-sessions skills/subagents ~/.claude/skills/
chmod +x ~/.claude/skills/low-priority-build/lowprio-build.sh
```

The links mean a `git pull` here updates the instructions on this machine.
On Windows, Git Bash's `ln -s` makes a copy instead (real links there need
Developer Mode), so copy these files again after each pull:

```bash
cp global/CLAUDE.md ~/.claude/CLAUDE.md && cp global/rules/*.md ~/.claude/rules/
```

`kill-builds`: on Linux and macOS, link it, so a `git pull` here updates it.
`~/.local/bin` must be on `PATH`.

```bash
mkdir -p ~/.local/bin
ln -sf "$PWD/bin/kill-builds.sh" ~/.local/bin/kill-builds
```

On Windows, copy it into `~/bin`, which Git Bash puts on `PATH` (symlinks
there need extra setup), and copy it again after a `git pull`:

```bash
mkdir -p ~/bin && cp bin/kill-builds.sh ~/bin/kill-builds
```

## 3. Merge the settings

Don't copy `settings.hooks.json` over `settings.json`: that would drop
whatever is there. Merge it. This keeps every existing key and **appends**
the hook to any `PreToolUse` hooks already there. (A plain `jq '.[0] * .[1]'`
would *replace* the array.)

```bash
cd ~/.claude
[ -f settings.json ] || echo '{}' > settings.json
cp settings.json settings.json.bak
jq -s '.[0] as $a | .[1] as $b
       | $a * ($b | del(.hooks))
       | .hooks.PreToolUse = (($a.hooks.PreToolUse // []) + $b.hooks.PreToolUse)' \
   settings.json ~/claude-portable/settings.hooks.json > settings.new \
  && mv settings.new settings.json
```

If the user doesn't want `effortLevel`, delete that key from `settings.json`
afterwards. A merge of an older kit left `outputStyle: "Explanatory"`
behind: delete it too, unless the user wants it. If the merge was run twice, the hooks appear
twice. Check that `.hooks.PreToolUse` holds one entry for each `"matcher"`:
`"Agent"`, `"PowerShell"` and `"Bash|PowerShell"`.

## 4. Check each piece

- **Build script.** Run it on something harmless:
  ```bash
  bash ~/.claude/skills/low-priority-build/lowprio-build.sh -C ~ -l /tmp/lp.log -- echo hello
  tail -2 /tmp/lp.log    # → hello / EXIT 0
  ```
  On Linux, to see the priority took:
  `... -- sh -c 'nice; ionice -p $$'` should print `10` and
  `best-effort: prio 7` (the second only when `ionice` exists).
- **Agent hook.** In a new Claude Code session, ask for anything that spawns
  a subagent. A permission prompt naming the subagent and its model must
  appear. If the call errors instead, `jq` isn't on the PATH.
- **PowerShell hook (Windows).** Without a session, feed it a fake call — it
  prints a `deny` for a `git push`, and nothing for an allowed command:
  ```bash
  HOOK=$(jq -r '.hooks.PreToolUse[] | select(.matcher=="PowerShell") | .hooks[0].command' ~/.claude/settings.json)
  echo '{"tool_input":{"command":"git push"}}' | bash -c "$HOOK"
  echo '{"tool_input":{"command":"git status"}}' | bash -c "$HOOK"
  ```
- **Commit and build hook.** The same way, it prints an `ask` for the first
  two and nothing for the third:
  ```bash
  HOOK=$(jq -r '.hooks.PreToolUse[] | select(.matcher=="Bash|PowerShell") | .hooks[0].command' ~/.claude/settings.json)
  echo '{"tool_input":{"command":"git push"}}' | bash -c "$HOOK"
  echo '{"tool_input":{"command":"flutter build apk"}}' | bash -c "$HOOK"
  echo '{"tool_input":{"command":"git status"}}' | bash -c "$HOOK"
  ```
- **kill-builds.** `kill-builds -n` lists the processes, marks the Dart
  language server and MCP server `spare`, and ends with
  `dry run: killed nothing` (or `nothing to kill`).
- **CLAUDE.md.** In a new session, ask Claude to change some code. It should
  read the code first, propose what to do with its own suggestions, and wait
  for "do it" before editing. `ls -l ~/.claude/CLAUDE.md` shows the link
  into this folder (Windows: a plain file).
- **Commit.** In a new session with something changed, say "commit". It
  should load the `commit` skill and commit only that session's paths.
- **Side sessions.** In a new session, ask Claude to start a session for
  some piece of work. It should load the `side-sessions` skill and name the
  branch the new session starts from.
- **Flutter rules.** In a Flutter project, have Claude read a `.dart` file,
  then ask what it does with colours from Figma. It should quote the rule
  from `flutter-app.md`.

## 5. Adjust for this machine

- **Build workers:** `SKILL.md` says two builds in parallel are fine on
  12 cores / 32 GB. On a smaller machine tell the user that, and use `-w 2`
  or one build at a time.
- **TODO tag:** `CLAUDE.md` tags new TODOs `TODO(vuntm)`. Keep it if the same
  person uses this machine.

## 6. build_ntd (optional — for Flutter Android builds)

[build_ntd](https://github.com/vuntmntdvn-hue/build_ntd) wraps
`flutter build apk/appbundle`: it names the artifact from a template
(`App941_short_drama_v1.0.0(1)_2026.10.17_14.30_dev_release.apk`), logs each
build with its commit and branch in `build_ntd_records.md`, and has `bump`,
`install` (adb) and `doctor` commands. The low-priority-build skill uses it
for any project whose `pubspec.yaml` has a `build_ntd:` section.

It needs the Dart SDK (comes with Flutter). Install from a clone, so a
private repo works with the machine's normal git sign-in:

```bash
git clone https://github.com/vuntmntdvn-hue/build_ntd.git ~/Repos/build_ntd
dart pub global activate --source=path ~/Repos/build_ntd
```

Then put pub's global bin folder on `PATH` if it isn't:

- Windows: `%LOCALAPPDATA%\Pub\Cache\bin` (user PATH; open a new shell). Pub
  writes `build_ntd.bat` there — Git Bash can't run it by name, but `cmd`,
  which the build script goes through on Windows, can.
- Linux / macOS: `export PATH="$PATH:$HOME/.pub-cache/bin"` in `~/.bashrc`
  (or your shell's rc file).

Check it: `build_ntd --help` (Windows: `cmd //c build_ntd --help` from Git
Bash), then `build_ntd doctor` from a project with a `build_ntd:` section.
To update: `git pull` in the clone, **then delete its cached snapshot**:

```bash
rm ~/Repos/build_ntd/.dart_tool/pub/bin/build_ntd/*.snapshot
```

The installed launcher runs that compiled copy whenever it exists, and only
rebuilds it when the Dart version changes — `git pull` and even running
`activate` again leave the old code running. Deleted, the next run compiles
the current source and caches it again (the first run prints pub's
dependency resolution). Check with `build_ntd apk --help`: the new build
ends with a note about extra flutter flags after `--`.

Optional extras it uses when present: `adb` on `PATH` for `build_ntd install`;
on Linux `wl-copy` or `xclip` for its clipboard copy (agent builds pass
`--no-copy` anyway).

## 7. Mods

`mods/` holds mods: Claude Code plugins whose hooks module changes Claude's
own interface. `.claude-plugin/marketplace.json` lists them, which makes this
folder a plugin marketplace named `cloude`. Add it once per machine, then
install each mod from it:

```bash
claude plugin marketplace add "$(pwd -W 2>/dev/null || pwd)"
claude plugin install where@cloude
```

(`pwd -W` gives Git Bash's folder as `C:/Users/...`, which the Windows
`claude` reads; elsewhere it fails and `pwd` answers.) With the desktop app
alone, `claude` may not be on `PATH`: on macOS the app keeps it at
`~/Library/Application Support/Claude/claude-code/<version>/<build>/claude.app/Contents/MacOS/claude`.

The marketplace is a local folder, so Claude Code reads each mod straight
from `mods/<name>/`, never from a copy: after a `git pull`, run
`/reload-plugins` in a session or start a new one. No links or copies, on
Windows either. The engine writes each mod's API types into
`mods/<name>/.claude-plugin/types/` when it loads it; `.gitignore` keeps them
out of git.

### where

One panel, opened with `/where`, for where the session is, what it has
changed, how full its context is, and what Claude is doing. Three sections:

- **Where:** the folder's name over its parent path, or `worktree of …` when
  the folder is a linked worktree; beside it the branch and where it stands
  against the branch it tracks (never `main`): `in sync`, `↑2 to push`,
  `↓1 to pull`, both when it has diverged, or `not on remote`. Then a count
  per group (staged, not staged, new, and conflicts when there are any), the
  lines added and removed in all with a bar, and the files under their folders
  (the top level as `./`), each with a colored dot per state and its own `+/−`
  counts; a deleted file is struck through, a new one slanted.
- **Context:** the tokens the last response was answered over, of the
  model's window, and the percentage; a bar split by what fills the window
  (system prompt, tools, memory, messages, free space, the compaction
  reserve) in `/context`'s colors, its largest parts, and how far
  auto-compaction is.
- **Activity:** a lane per agent, Claude first, then each subagent as α, β …
  in the order they act, saying what it is doing (`Editing view.ts · 2
  running`, `Thinking…`, `Idle`) and its own tokens; a file an agent is on
  right now is marked in the Where section. Below that, the last finished
  calls; the speed: the calls that finished in the last minute (APM) and the
  lines they added and removed, with the session's average over the time
  Claude spent in turns (not the time it waited on you) and its busiest
  minute; then the session's reads, edits, tool calls and lines, and its
  tokens in, out and cached, with the cost where the plan reports one.

Above the chat box, the `where-mini` band shows the same in one line: the
folder and branch, the changes, the speed while the last minute had calls
(`↯ 12 apm +84 −20/min`), the context and the tokens. As the window narrows
the tokens go first, then the speed, then the context's detail. `/where-mini`
hides or shows it, kept across sessions.

It has two looks, one per surface: the terminal gets the Mainframe, an ASCII
console that a surface module animates on the app's own clock; the desktop
app, VS Code and mobile get a look built like the desktop app's. Colors are
theme keys, so both follow light and dark mode. `/where look
auto|desktop|mainframe` overrides the choice, kept across sessions.

Buttons:

- **Compact**, by the Context heading: the first press asks for a second
  within 5 seconds, which then compacts the conversation as `/compact` does.
  While Claude is working it only says to wait, since compaction runs between
  turns.
- **Hide / Show** on the files and on the activity fold each to its one-line
  summary, kept across sessions.
- While the panel has the focus, `c`, `f` and `a` press them.

Where the numbers come from:

- Files: `git status` and `git diff --numstat`, read with optional locks off
  (so the panel never holds `index.lock`), after each of Claude's tool calls
  and every 5 s; new files are counted by reading them, skipped over 1 MB and
  re-read only when their size or modified time changes.
- Activity: each tool call's start and end, and the main loop's turns.
- Speed: each tool call's end, kept for a minute; the average over the main
  loop's turns. Lines are counted as the activity counts them (an Edit's new
  text against its old one, a Write's whole content), so changes a shell
  command makes are not seen, and subagents' calls add to the APM.
- Tokens: each model response's usage, as it ends.
- Context: the session's usage after each response; the breakdown by
  category at session start and each main turn's end, a local estimate that
  sends no API request.

None of it adds a wait to a tool call or to Claude's streaming. A version that
changes the shape of what the panel keeps starts its counts over, and the
token and context numbers appear once a response has finished.

The panel asks the desktop app for its floating widget form, which you could
drag into the bottom-right corner or the session rail; the current app has no
widgets for mods and docks it in the right column instead. `/where` reopens
it after you close it.

Check it:

- `claude plugin list` shows `where@cloude` with `Read from:` this folder's
  `mods/where`.
- In a session inside a repository the panel shows the folder and branch.
  `printf 'a\nb\n' > x.tmp` there shows `x.tmp +2`, slanted, under `./`
  within 5 s, and the `new` count rises; `rm x.tmp` takes it away.
- Ask Claude to read three files at once: its lane shows `Reading … · 3
  running` (`READ×3` in the Mainframe) and three finished reads follow.
  Subagents get lanes of their own.
- After a response, the Context section shows its numbers and bar; Compact
  turns into Confirm compact for 5 seconds.
- Ask Claude for a few edits: the band shows `↯ N apm` and the lines while it
  works and drops them about a minute after it stops; the panel's speed row
  keeps the average and the peak.
- `/where look mainframe` switches the look, and a new session keeps it.
- `claude plugin test mods/where` runs its unit tests.

## Not in this kit (on purpose)

- **Project rules** (`<repo>/CLAUDE.md`, `<repo>/.claude/rules/`, agents, project
  skills) travel with each repository. Clone the repo and they're there.
- **Memories** (`~/.claude/projects/<project>/memory/`) are per project and
  per machine. The habits worth keeping everywhere are already in `CLAUDE.md`.
- **Model, other plugins and marketplaces, theme, notifications:** set them on
  the new machine through the app's own settings. Only the mods in `mods/`
  come with the kit (step 7).
- **Secrets:** no tokens or keys are in this folder, and none should be added.
