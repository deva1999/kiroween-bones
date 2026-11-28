# Structure steering — Bones repo

```text
bones/                 the skeleton itself (core.js, base.css, README.md)
apps/warung-ledger/    proof app 1 (index.html, app.js, app.css)
apps/kartuku/          proof app 2 (index.html, app.js, app.css)
.kiro/                 specs, steering, hooks — the spec-driven record
```

- Apps load the skeleton by relative path (`../../bones/core.js`,
  `../../bones/base.css`) so the "same foundation" claim is literal, not a copy.
- Each app folder must also work when copied next to a copy of `bones/`.
- `index.html` is a thin shell: it links the CSS, provides `<main id="app">`,
  and loads `core.js` then `app.js`. All behaviour lives in `app.js`.
- No file in `bones/` may mention either app by name; no app may patch the
  skeleton at runtime.
