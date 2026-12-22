---
paths:
  - "**/*.dart"
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/*.vue"
  - "**/*.svelte"
  - "**/*.swift"
  - "**/*.kt"
---

# Screens for the real world

A screen is done when it handles what really happens to it, not only its
content: no half-built screens ship. These add to `~/.claude/CLAUDE.md` for
any app with screens; the app's own rules add its special cases, found in a
brainstorm per app.

## List the back side first

Before building a screen, list everything behind it, and for each where it
comes from (local storage, a backend, the device, content bundled with the
app):

- **Reads:** what the screen shows.
- **Actions:** what the user can do that waits on something.
- **Quiet saves:** what it stores without the user asking.
- **Preconditions:** what the device must allow or have (a permission, a
  voice, a model, space).

## Every area has its states

- A screen is areas, each fed by one read: **content**, **empty**,
  **loading**, **failed**, plus **refreshing** when the read is remote.
- **Loading** is a skeleton of the content itself, shown only after about
  200 ms, so fast reads never flash.
- **A failure shows where its content would be**, through one shared error
  view in three sizes (page body, area, row or bubble). The frame stays:
  header, back, tabs. Controls that need the failed content are disabled,
  not hidden, so nothing jumps and the user can still leave.

## Actions have states too

- **Working**, always with a time limit; **done**; or **failed on the item
  it was about** (the message, the recording), not in a dialog.
- Offer **Retry** only when repeating can work; otherwise say what to
  change (new input, a setting, an update).

## Quiet saves

- If losing one is harmless, log it. If the user would notice later (a
  message gone from a history), show it or retry it.

## Failures, built in layers

- **The core holds a few fixed kinds**, one per thing the user can do
  (check the connection, try later, wait, change the input, update the app,
  fix the phone, retry, nothing). It is closed: detail is added by new
  subtypes, never by editing it.
- **The domain names the failures a user should hear about specifically**
  ("recording too short"), next to the contract that makes them.
- **The data layer maps each source's problems into kinds and named
  failures**; source detail (an HTTP status) stays there.
- **The UI switches only on kinds and named failures**, never on a data
  layer's detail. If a screen needs a detail, it moves down a layer.
- Nothing throws across layers; nothing waits without a limit. Cancelled
  stays silent. An interrupted action (the app killed mid-wait) is a state
  to resume, not a failure.
- **Build and test each layer before the one above it:** kinds, contracts,
  data, state, shared views, screens.

## Check each screen against

- No connection, a slow connection, a timeout.
- A service down or busy, a usage limit reached, input it can't use.
- A permission denied once, or for good.
- The app sent to the background, or killed, mid-action.
- Storage full, stored data that can't be read, a missing voice or model.
- Text at 130% and 200%, long translations, reduce motion, a screen reader.

## Every state can be seen before the backend exists

- Fakes can be slow and can produce each failure kind on demand, from a
  developer setting.
- The design file and any showcase show every state of every area, so the
  designer and the reviewer miss nothing.
