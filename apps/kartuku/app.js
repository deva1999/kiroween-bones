/* KartuKu — spaced-repetition flashcards for memorising vocabulary.
   Built on the Bones skeleton (bones/core.js). Fully offline: all data
   lives in localStorage under the key "kartuku:v1" and nowhere else.

   Card shape: { id, front, back, due (epoch ms), ease, reps, intervalDays } */
(function () {
  "use strict";

  var DAY = 24 * 60 * 60 * 1000;
  var STORE_KEY = "kartuku:v1";
  var START_EASE = 2.2;

  // --- Seed: five sample English -> Indonesian cards, all due immediately.
  function seedCards() {
    var words = [
      ["apple", "apel"],
      ["river", "sungai"],
      ["brave", "berani"],
      ["window", "jendela"],
      ["journey", "perjalanan"]
    ];
    return words.map(function (w) {
      return {
        id: Bones.uid(), front: w[0], back: w[1],
        due: 0, ease: START_EASE, reps: 0, intervalDays: 0
      };
    });
  }

  var store = Bones.store({ cards: [] });
  Bones.persist(STORE_KEY, store, { cards: seedCards() });

  // --- Review-session state. These are module variables on purpose: they
  // are throwaway UI state and must NOT be persisted with the cards.
  var revealed = false;     // is the current review card showing its back?
  var sessionActive = false;
  var sessionTotal = 0;     // due cards captured when the session started
  var sessionDone = 0;      // cards graded so far in this session

  // --- State helpers -------------------------------------------------------
  function cards() { return store.get().cards; }

  function findCard(id) {
    var all = cards();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  // Due cards, oldest due first — this is the review queue.
  function dueCards(now) {
    return cards()
      .filter(function (c) { return c.due <= now; })
      .sort(function (a, b) { return a.due - b.due; });
  }

  function startOfDay(t) {
    var d = new Date(t);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  }

  // Human-readable due status for the home list.
  function dueLabel(card) {
    var now = Date.now();
    if (card.due <= now) return "jatuh tempo";
    var days = Math.round((startOfDay(card.due) - startOfDay(now)) / DAY);
    if (days <= 0) return "hari ini";
    if (days === 1) return "besok";
    return new Date(card.due).toLocaleDateString("id-ID", {
      day: "numeric", month: "short", year: "numeric"
    });
  }

  // --- Views ---------------------------------------------------------------
  function homeView() {
    sessionActive = false; // entering review from home starts a fresh session
    var now = Date.now();
    var all = cards();
    var due = dueCards(now);

    var html = "<h1>KartuKu</h1>";
    html += '<p class="sub">Hafalan kosakata dengan pengulangan terjadwal.</p>';

    html += '<div class="total-bar">'
      + '<div class="cell"><span class="num">' + all.length + '</span>'
      + '<span class="cap">Total kartu</span></div>'
      + '<div class="cell"><span class="num">' + due.length + '</span>'
      + '<span class="cap">Jatuh tempo</span></div>'
      + "</div>";

    if (due.length > 0) {
      html += '<a class="btn primary block" href="#/review">Mulai Review ('
        + due.length + ")</a>";
    } else {
      html += '<button class="btn primary block" disabled>'
        + "Tidak ada kartu jatuh tempo 🎉</button>";
    }

    html += '<p><a class="btn block" href="#/add">＋ Tambah Kartu</a></p>';
    html += "<h2>Semua Kartu</h2>";

    if (!all.length) {
      html += '<p class="empty">Belum ada kartu. Tambah kartu pertamamu!</p>';
    }
    all.forEach(function (c) {
      html += '<div class="card"><div class="item-row"><div>'
        + "<strong>" + Bones.h(c.front) + "</strong> — " + Bones.h(c.back)
        + '<div class="meta">' + Bones.h(dueLabel(c)) + "</div></div>"
        + '<div class="row">'
        + '<a class="btn" href="#/edit/' + c.id + '">Edit</a>'
        + '<button class="btn danger" onclick="App.removeCard(\'' + c.id
        + '\')">Hapus</button>'
        + "</div></div></div>";
    });
    return html;
  }

  // One form serves both #/add (card === null) and #/edit/:id.
  function formView(card) {
    var isEdit = !!card;
    var idArg = isEdit ? "'" + card.id + "'" : "null";
    return "<h1>" + (isEdit ? "Edit Kartu" : "Tambah Kartu") + "</h1>"
      + '<form onsubmit="return App.submitCard(event, ' + idArg + ')">'
      + '<label>Depan (kata / pertanyaan)'
      + '<input name="front" required autocomplete="off" value="'
      + (isEdit ? Bones.h(card.front) : "") + '"></label>'
      + '<label>Belakang (arti / jawaban)'
      + '<input name="back" required autocomplete="off" value="'
      + (isEdit ? Bones.h(card.back) : "") + '"></label>'
      + '<div class="row">'
      + '<button class="btn primary grow" type="submit">Simpan</button>'
      + '<a class="btn" href="#/">Batal</a>'
      + "</div></form>";
  }

  function reviewView() {
    var due = dueCards(Date.now());

    if (!due.length) {
      sessionActive = false;
      return "<h1>Review</h1>"
        + '<p class="empty">Tidak ada kartu jatuh tempo 🎉<br>'
        + "Semua kartu sudah direview. Kerja bagus!</p>"
        + '<a class="btn block" href="#/">Kembali ke Beranda</a>';
    }

    if (!sessionActive) {
      sessionActive = true;
      sessionTotal = due.length;
      sessionDone = 0;
    }

    var card = due[0]; // oldest due first
    var html = "<h1>Review</h1>";
    html += '<p class="sub">Kartu ' + (sessionDone + 1) + " dari "
      + sessionTotal + " sesi ini</p>";

    if (revealed) {
      html += '<p class="sub">Depan: ' + Bones.h(card.front) + "</p>";
    }
    html += '<div class="card big-flip' + (revealed ? " flipped" : "")
      + '" onclick="App.flip()">'
      + Bones.h(revealed ? card.back : card.front) + "</div>";

    if (!revealed) {
      html += '<button class="btn primary block" onclick="App.flip()">'
        + "Balik Kartu</button>";
    } else {
      html += '<div class="row">'
        + '<button class="btn danger grow" onclick="App.grade(\'again\')">Ulangi</button>'
        + '<button class="btn grow" onclick="App.grade(\'good\')">Bisa</button>'
        + '<button class="btn primary grow" onclick="App.grade(\'easy\')">Gampang</button>'
        + "</div>";
    }

    html += '<p><a class="btn block" href="#/">Selesai Nanti</a></p>';
    return html;
  }

  // --- Handlers (exposed as window.App) ------------------------------------
  function submitCard(ev, id) {
    ev.preventDefault();
    var form = ev.target;
    var front = form.querySelector('[name="front"]').value.trim();
    var back = form.querySelector('[name="back"]').value.trim();
    if (!front || !back) return false; // both fields are required

    if (id) {
      store.set({
        cards: cards().map(function (c) {
          return c.id === id
            ? Object.assign({}, c, { front: front, back: back })
            : c;
        })
      });
    } else {
      var card = {
        id: Bones.uid(), front: front, back: back,
        due: Date.now(), // new cards are reviewable immediately
        ease: START_EASE, reps: 0, intervalDays: 0
      };
      store.set({ cards: cards().concat([card]) });
    }
    window.location.hash = "#/";
    return false;
  }

  function removeCard(id) {
    if (!window.confirm("Hapus kartu ini?")) return;
    store.set({
      cards: cards().filter(function (c) { return c.id !== id; })
    });
  }

  function flip() {
    revealed = !revealed;
    store.set({}); // no state change — just forces the router to re-render
  }

  // Scheduling (simplified SM-2 flavour):
  // - "again": retry in 10 minutes; reps and intervalDays stay untouched.
  // - "good":  intervalDays = 1 on the first success, then grows x1.6.
  // - "easy":  intervalDays = 3 on the first success, then grows x ease,
  //            capped at 30 days.
  // - ease is intentionally NEVER changed from its 2.2 start value: with a
  //   fixed ease the intervals stay predictable, and this proof app favours
  //   a schedule the learner can reason about over per-card ease drift.
  function grade(g) {
    var due = dueCards(Date.now());
    if (!due.length) return;
    var targetId = due[0].id;
    var now = Date.now();

    var next = cards().map(function (c) {
      if (c.id !== targetId) return c;
      var n = Object.assign({}, c);
      if (g === "again") {
        n.due = now + 10 * 60 * 1000;
      } else if (g === "good") {
        n.intervalDays = n.reps === 0
          ? 1
          : Math.max(1, Math.round(n.intervalDays * 1.6));
        n.due = now + n.intervalDays * DAY;
        n.reps += 1;
      } else if (g === "easy") {
        n.intervalDays = n.reps === 0
          ? 3
          : Math.round(n.intervalDays * n.ease);
        if (n.intervalDays > 30) n.intervalDays = 30;
        n.due = now + n.intervalDays * DAY;
        n.reps += 1;
      }
      return n;
    });

    revealed = false;
    sessionDone += 1;
    // The store change re-renders the review view, which recomputes the
    // queue from state — so the next due card (or the done screen) appears.
    store.set({ cards: next });
  }

  window.App = {
    submitCard: submitCard,
    removeCard: removeCard,
    flip: flip,
    grade: grade
  };

  // --- Routes ---------------------------------------------------------------
  Bones.route({
    "/": function () { return homeView(); },
    "/add": function () { return formView(null); },
    "/edit/:id": function (params) {
      var card = findCard(params.id);
      if (!card) {
        return '<p class="empty">Kartu tidak ditemukan.</p>'
          + '<a class="btn block" href="#/">Kembali ke Beranda</a>';
      }
      return formView(card);
    },
    "/review": function () { return reviewView(); }
  }, document.getElementById("app"), store);
})();
