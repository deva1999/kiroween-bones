# Bones skeleton — requirements

## R1. State store
A store holds one state object. `get()` returns it; `set(patch)` shallow-merges
and notifies subscribers; `subscribe(fn)` registers a listener and returns an
unsubscribe function.

## R2. Persistence
`Bones.persist(key, store, seed)` loads existing JSON from `localStorage[key]`
into the store (falling back to `seed` on absence or parse failure) and saves
the full state on every subsequent change.

## R3. Hash routing
`Bones.route(routes, mount)` maps hash paths (`#/`, `#/add`, `#/card/:id`) to
view functions. On hash change and on state change it renders the current
view's HTML string into the mount element. Unknown paths fall back to `#/`.

## R4. Safe HTML helper
`Bones.h` escapes `& < > " '` in interpolated user text. Views are plain
functions returning template strings; event handling uses inline `onsubmit` /
`onclick` attributes calling functions the app exposes on `window.App`.

## R5. IDs
`Bones.uid()` returns a short unique string suitable for record keys.

## R6. Proof apps
- **WarungLedger:** add sale/expense entries (label, amount in integer rupiah,
  optional note); list today's entries; show today's totals (in, out, balance);
  delete an entry; browse previous days read-only; totals persist across reloads.
- **KartuKu:** create/edit/delete cards (front, back); a review mode that shows
  due cards front-first, flips on demand, and schedules the next review from an
  again/good/easy grade (intervals 10 min / 1 day / 3 days, growing ×2.2 on
  repeated "easy", capped at 30 days); home shows total cards and due count;
  progress persists across reloads.

## R7. Offline
Both apps pass a manual airplane-mode test: load once online (or from file),
then full functionality with the network disabled.
