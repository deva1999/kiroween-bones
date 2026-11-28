# Bones skeleton — design

One file, `bones/core.js`, exposes a single global `Bones` object (~120 lines):

- `store(initial)` → `{ get, set, subscribe }`; `set` notifies synchronously.
- `persist(key, store, seed)` → tries `JSON.parse(localStorage[key])`; on any
  failure uses a deep copy of `seed`. Subscribes a saver that writes
  `JSON.stringify(state)` back on every change.
- `route(routes, mount)` → compiles `:param` segments to regexes, listens to
  `hashchange`, and re-renders on store change (the app passes its store so
  the router can subscribe). Render = `mount.innerHTML = view(params)`.
- `h(value)` → string escaping for interpolation.
- `uid()` → `Date.now().toString(36)` + random suffix.

`bones/base.css` provides: reset, `.wrap` container, `.row`/`.col` flex
helpers, `.card`, `.btn` (+ `.btn.primary`, `.btn.danger`), form controls,
`.total-bar` summary strip, `.empty` empty-state text. Apps add only accent
colors and tiny extras in `app.css`.

Data shapes:
- WarungLedger state: `{ entries: [{ id, date: 'YYYY-MM-DD', kind: 'in'|'out',
  label, amount: int, note }] }`. Views filter by date; totals reduce.
- KartuKu state: `{ cards: [{ id, front, back, due: epochMs, ease: number,
  reps: int }] }`. Review queue = cards with `due <= now`, oldest due first.

Why strings, not DOM builders: the skeleton's teaching value is that a whole
app fits in one readable file. Re-rendering whole views is safe at this scale
(forms are on their own routes, so re-render never eats in-progress typing
except on the form's own route, which does not re-render on store change
while focused — form routes render once per navigation).
