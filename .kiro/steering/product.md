# Product steering — Bones (Kiroween 2026, Skeleton Crew)

Bones is a lean, dependency-free skeleton template for **offline-first micro web
apps**: the smallest honest foundation that still gives an app state, persistence,
routing, and rendering — with zero build step and zero npm packages.

It is proved by building two different applications from the same foundation:

1. **WarungLedger** — a daily sales & expense ledger for Indonesian small food
   sellers (warung). Log a sale or an expense in under five seconds, see today's
   in/out/balance, keep everything on the device.
2. **KartuKu** — a spaced-repetition flashcard app for memorising vocabulary.
   Create cards, review them on a simple again/good/easy schedule, watch due
   counts shrink.

Product rules:
- Offline-first is the point: both apps must fully work with the network off.
  All data lives in `localStorage` on the user's own device. No accounts, no
  servers, no tracking.
- Bahasa Indonesia UI for both apps (their users are Indonesian); code and docs
  in English.
- Every feature must be reachable in ≤ 3 taps/clicks from the home view.
- If a feature needs a library, the feature is cut — the skeleton's promise is
  "view source, understand everything in one sitting".
