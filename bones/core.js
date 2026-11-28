/* Bones — a dependency-free skeleton for offline-first micro web apps.
   The whole framework is this one object: store, persist, route, h, uid.
   Load it before your app.js. No build step, no modules, no network. */
(function (global) {
  "use strict";

  // R1 — state store -------------------------------------------------------
  function store(initial) {
    var state = initial;
    var listeners = [];
    return {
      get: function () { return state; },
      set: function (patch) {
        state = Object.assign({}, state, patch);
        listeners.slice().forEach(function (fn) { fn(state); });
      },
      subscribe: function (fn) {
        listeners.push(fn);
        return function () {
          listeners = listeners.filter(function (f) { return f !== fn; });
        };
      }
    };
  }

  // R2 — persistence -------------------------------------------------------
  function persist(key, st, seed) {
    try {
      var raw = global.localStorage.getItem(key);
      if (raw) st.set(JSON.parse(raw));
      else st.set(JSON.parse(JSON.stringify(seed)));
    } catch (e) {
      try { st.set(JSON.parse(JSON.stringify(seed))); } catch (e2) { /* keep initial */ }
    }
    st.subscribe(function (state) {
      try { global.localStorage.setItem(key, JSON.stringify(state)); }
      catch (e) { /* storage full or unavailable: app keeps running in memory */ }
    });
  }

  // R4 — escaping helper ---------------------------------------------------
  function h(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // R5 — ids ---------------------------------------------------------------
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  // R3 — hash routing ------------------------------------------------------
  function route(routes, mount, st) {
    var compiled = Object.keys(routes).map(function (pattern) {
      var names = [];
      var rx = pattern.replace(/:[^/]+/g, function (m) {
        names.push(m.slice(1));
        return "([^/]+)";
      });
      return { re: new RegExp("^" + rx + "$"), names: names, view: routes[pattern] };
    });

    function render() {
      var hash = global.location.hash.replace(/^#/, "") || "/";
      for (var i = 0; i < compiled.length; i++) {
        var m = hash.match(compiled[i].re);
        if (m) {
          var params = {};
          compiled[i].names.forEach(function (name, j) {
            params[name] = decodeURIComponent(m[j + 1]);
          });
          mount.innerHTML = compiled[i].view(params);
          return;
        }
      }
      if (routes["/"]) mount.innerHTML = routes["/"]({});
    }

    global.addEventListener("hashchange", render);
    if (st && st.subscribe) st.subscribe(render);
    render();
  }

  global.Bones = { store: store, persist: persist, route: route, h: h, uid: uid };
})(window);
