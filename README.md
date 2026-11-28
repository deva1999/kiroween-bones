# Bones — one skeleton, two apps

**Kiroween 2026 · Skeleton Crew category**

Bones is a lean, dependency-free skeleton template for offline-first micro
web apps: one small JS file (`bones/core.js` — a store, persistence, a hash
router, an escaping helper, an ID generator) and one CSS file
(`bones/base.css`). No build step, no packages, no server. If you can read
~120 lines of JavaScript, you understand the whole framework.

The Skeleton Crew claim is proved, not asserted: **two different applications
were built from this exact skeleton, unchanged.**

| | WarungLedger | KartuKu |
|---|---|---|
| What | Daily sales & expense ledger for Indonesian small food sellers | Spaced-repetition flashcards for vocabulary |
| State shape | A list of dated money entries | Cards with due timestamps + ease factors |
| Core interaction | Add an entry, watch today's totals move | Flip a card, grade yourself, get scheduled |
| Skeleton used | store + persist + route + h + uid | store + persist + route + h + uid |

Both apps work fully offline; all data stays in the browser's `localStorage`
on the user's own device.

## Run them

Open either file in a browser — no server needed:

- `apps/warung-ledger/index.html`
- `apps/kartuku/index.html`

## How it was built

Spec-driven, following the record in `.kiro/`:

- `.kiro/steering/` — product, tech, and structure rules the build follows
  (zero dependencies; integer-rupiah money; one storage key per app;
  user text always escaped).
- `.kiro/specs/bones/` — requirements, design, and the task list for the
  skeleton and both proof apps.

## AI-use disclosure

This project was designed and built with AI assistance (Muse, by Meta) under
the direction of the entrant, including the spec/steering documents, the
skeleton, and both applications. All code is original to this project and is
dependency-free, so every line can be read and verified in the repository.

## Layout

```text
bones/                 the skeleton (core.js, base.css, README.md)
apps/warung-ledger/    proof app 1
apps/kartuku/          proof app 2
.kiro/                 specs, steering, hooks
```
