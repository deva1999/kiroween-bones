/* WarungLedger — daily sales & expense ledger for Indonesian small food
   sellers (warung). Fully offline: all data lives in localStorage only.
   Built on the Bones skeleton (bones/core.js): store, persist, route, h, uid.
   UI text is Bahasa Indonesia; code and comments are English. */
(function () {
  "use strict";

  var STORE_KEY = "warungledger:v1";
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  // --- Date helpers (device-local clock) ----------------------------------
  var DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  var MONTH_NAMES = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  // "YYYY-MM-DD" in local time (never UTC, so "today" matches the seller's day).
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  // "Sabtu, 28 November 2026" from a "YYYY-MM-DD" string.
  function formatDateID(dateStr) {
    var p = dateStr.split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return DAY_NAMES[d.getDay()] + ", " + d.getDate() + " " +
      MONTH_NAMES[d.getMonth()] + " " + d.getFullYear();
  }

  // --- Money ---------------------------------------------------------------
  // Integer rupiah only. fmtRp(12500) -> "Rp 12.500"; fmtRp(-1500) -> "-Rp 1.500".
  function fmtRp(n) {
    var neg = n < 0;
    var digits = String(Math.abs(Math.trunc(n)));
    var grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "-Rp " : "Rp ") + grouped;
  }

  // --- State ---------------------------------------------------------------
  var store = Bones.store({ entries: [] });
  Bones.persist(STORE_KEY, store, { entries: [] });

  function entriesOn(dateStr) {
    return store.get().entries.filter(function (e) { return e.date === dateStr; });
  }

  // Integer-only totals for one day: { in: x, out: y }.
  function totalsOn(dateStr) {
    var t = { in: 0, out: 0 };
    entriesOn(dateStr).forEach(function (e) {
      if (e.kind === "in") t.in += e.amount; else t.out += e.amount;
    });
    return t;
  }

  // --- Shared view fragments ------------------------------------------------
  function totalBarHtml(t) {
    return '<div class="total-bar">' +
      '<div class="cell"><span class="num money-in">' + fmtRp(t.in) + '</span>' +
      '<span class="cap">Pemasukan</span></div>' +
      '<div class="cell"><span class="num money-out">' + fmtRp(t.out) + '</span>' +
      '<span class="cap">Pengeluaran</span></div>' +
      '<div class="cell"><span class="num">' + fmtRp(t.in - t.out) + '</span>' +
      '<span class="cap">Saldo</span></div>' +
      "</div>";
  }

  function entryRowHtml(e) {
    var amount = e.kind === "in"
      ? '<span class="money-in">+' + fmtRp(e.amount) + "</span>"
      : '<span class="money-out">' + fmtRp(-e.amount) + "</span>";
    var note = e.note ? '<div class="meta">' + Bones.h(e.note) + "</div>" : "";
    return '<div class="card"><div class="item-row">' +
      "<div><div>" + Bones.h(e.label) + "</div>" + note + "</div>" +
      '<div class="row">' + amount +
      '<button type="button" class="btn danger" onclick="App.removeEntry(\'' +
      Bones.h(e.id) + '\')">Hapus</button>' +
      "</div></div></div>";
  }

  function entryListHtml(list, emptyText) {
    if (!list.length) return '<p class="empty">' + emptyText + "</p>";
    return list.map(entryRowHtml).join("");
  }

  // --- Views -----------------------------------------------------------------
  function homeView() {
    var today = todayStr();
    return "<h1>" + formatDateID(today) + "</h1>" +
      '<p class="sub">Catatan warung hari ini</p>' +
      totalBarHtml(totalsOn(today)) +
      entryListHtml(entriesOn(today), "Belum ada transaksi hari ini.") +
      '<a class="btn primary block" href="#/add">＋ Catat Transaksi</a>' +
      "<h2>Hari lain</h2>" +
      '<div class="card"><label>Tanggal' +
      '<input type="date" max="' + today + '" onchange="App.gotoDay(this.value)">' +
      "</label>" +
      '<p class="sub">Pilih tanggal untuk melihat catatan hari itu.</p></div>';
  }

  function addView() {
    return "<h1>Catat Transaksi</h1>" +
      '<form onsubmit="return App.submitEntry(event)">' +
      "<label>Jenis" +
      '<select name="kind">' +
      '<option value="in">Pemasukan</option>' +
      '<option value="out">Pengeluaran</option>' +
      "</select></label>" +
      "<label>Keterangan" +
      '<input type="text" name="label" required placeholder="cth. Nasi bungkus">' +
      "</label>" +
      "<label>Jumlah (Rp)" +
      '<input type="number" name="amount" required min="1" step="1" inputmode="numeric" placeholder="cth. 12500">' +
      "</label>" +
      "<label>Tanggal" +
      '<input type="date" name="date" required value="' + todayStr() + '">' +
      "</label>" +
      "<label>Catatan (opsional)" +
      '<input type="text" name="note" placeholder="cth. langganan tetap">' +
      "</label>" +
      '<button type="submit" class="btn primary block">Simpan</button>' +
      '<a class="btn block" href="#/">Batal</a>' +
      "</form>";
  }

  function dayView(params) {
    var date = params.date;
    if (!DATE_RE.test(date)) {
      return "<h1>Tanggal tidak dikenal</h1>" +
        '<p class="sub">Format tanggalnya tidak cocok.</p>' +
        '<a class="btn" href="#/">← Kembali</a>';
    }
    return "<h1>" + formatDateID(date) + "</h1>" +
      '<p class="sub">Catatan warung hari itu</p>' +
      totalBarHtml(totalsOn(date)) +
      entryListHtml(entriesOn(date), "Tidak ada transaksi pada tanggal ini.") +
      '<a class="btn" href="#/">← Kembali ke hari ini</a>';
  }

  // --- Handlers (exposed for inline HTML handlers) ---------------------------
  // The add form lives on its own route and never writes to the store while
  // typing; the store is only touched here, on submit.
  function submitEntry(ev) {
    ev.preventDefault();
    var form = ev.target;
    var fd = new FormData(form);
    var kind = fd.get("kind") === "out" ? "out" : "in";
    var label = String(fd.get("label") || "").trim();
    var amount = Math.floor(Number(fd.get("amount")));
    var date = String(fd.get("date") || "");
    var note = String(fd.get("note") || "").trim();
    if (!label || !isFinite(amount) || amount <= 0) return false;
    if (!DATE_RE.test(date)) date = todayStr();
    var entry = {
      id: Bones.uid(),
      date: date,
      kind: kind,
      label: label,
      amount: amount,
      note: note
    };
    store.set({ entries: store.get().entries.concat([entry]) });
    window.location.hash = "#/";
    return false;
  }

  function removeEntry(id) {
    if (!window.confirm("Hapus catatan ini?")) return;
    store.set({
      entries: store.get().entries.filter(function (e) { return e.id !== id; })
    });
  }

  function gotoDay(dateStr) {
    if (DATE_RE.test(dateStr)) window.location.hash = "#/day/" + dateStr;
  }

  window.App = {
    submitEntry: submitEntry,
    removeEntry: removeEntry,
    gotoDay: gotoDay
  };

  // --- Boot --------------------------------------------------------------------
  Bones.route(
    {
      "/": homeView,
      "/add": addView,
      "/day/:date": dayView
    },
    document.getElementById("app"),
    store
  );
})();
