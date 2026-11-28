# Bones — the skeleton

A dependency-free skeleton template for offline-first micro web apps.
One JS file (`core.js`, five functions), one CSS file (`base.css`), no build
step, no packages. Open any app built on it from `file://` or any static host
and it works — with the network cable pulled.

## The whole API

| Function | What it does |
|---|---|
| `Bones.store(initial)` | State container: `get()`, `set(patch)` (shallow merge + notify), `subscribe(fn)` |
| `Bones.persist(key, store, seed)` | Loads/saves the store's state as JSON in `localStorage[key]`; falls back to `seed` on any problem |
| `Bones.route(routes, mount, store)` | Hash router; `:param` segments supported; re-renders on hash or state change |
| `Bones.h(value)` | Escapes text for safe interpolation into view HTML |
| `Bones.uid()` | Short unique IDs for records |

## Build an app on Bones

1. Copy the shell: an `index.html` that links `../../bones/base.css`, has
   `<main id="app" class="wrap">`, and loads `../../bones/core.js` then your
   `app.js`.
2. In `app.js`: create a store, `Bones.persist` it under your own key, define
   view functions returning HTML strings, register them with `Bones.route`,
   and expose form handlers on `window.App`.
3. Add one small `app.css` for your accent color. Done — that is the entire
   recipe, and it produced both proof apps in `../apps/` unchanged.

## Proof apps

- `../apps/warung-ledger/` — daily sales & expense ledger (state: a list of
  dated money entries; totals by reduction).
- `../apps/kartuku/` — spaced-repetition flashcards (state: cards with due
  timestamps and ease factors; a review queue derived from the clock).

Same bones, two very different bodies.
