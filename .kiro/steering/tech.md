# Tech steering — Bones

- **Zero dependencies, zero build step.** Plain HTML + CSS + vanilla JS (ES2020).
  An app is a folder you can open from `file://` or any static host.
- **Skeleton surface (the whole API):** `Bones.store`, `Bones.persist`,
  `Bones.route`, `Bones.h`, `Bones.uid`. Nothing else is framework. If an app
  needs more, it writes plain JS — it does not extend the skeleton casually.
- **Persistence:** one `localStorage` key per app, namespaced
  (`warungledger:v1`, `kartuku:v1`), JSON-serialised store state, saved on every
  change via `Bones.persist`. Corrupt/missing data must fall back to the app's
  seed state instead of crashing.
- **Rendering:** re-render the current view on state change (tiny apps; no vdom,
  no diffing). Views are functions returning HTML strings built with `Bones.h`
  escaping for user text — user input is never injected unescaped.
- **Routing:** hash routes (`#/`, `#/add`, …) via `Bones.route`; refresh-safe.
- **Styling:** one shared `bones/base.css` (reset, layout primitives, buttons,
  inputs, cards) + one small per-app `app.css` for theme accents only.
- **Numbers:** money is stored as integer rupiah (no floats). Dates are local
  `YYYY-MM-DD` strings; "today" is computed from the device clock.
