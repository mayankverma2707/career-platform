// Scholarship finder logic. Runs fully in the browser. Depends on data.js.
(function () {
  "use strict";

  var state = { dest: null, country: null };
  var STORE_KEY = "cp_masters_profile_v1";

  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // ---------- remember the form (optional convenience) ----------
  function saveProfile(raw) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(raw)); } catch (e) { /* ignore */ }
  }
  function loadProfile() {
    try {
      var v = localStorage.getItem(STORE_KEY);
      return v ? JSON.parse(v) : null;
    } catch (e) { return null; }
  }

  // ---------- step 1: destination ----------
  function setPressed(container, attr, value) {
    var buttons = container.querySelectorAll("button");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", String(buttons[i].getAttribute(attr) === value));
    }
  }

  function chooseDest(dest) {
    state.dest = dest;
    state.country = null;
    setPressed($("dest-choices"), "data-dest", dest);
    $("step-country").hidden = dest !== "abroad";
    setPressed($("country-choices"), "data-country", "__none__");
    $("india-only").hidden = dest !== "india";
    $("step-profile").hidden = dest === "abroad"; // shown after a country is chosen
    if (dest === "india") $("step-profile").hidden = false;
    $("num-profile").textContent = dest === "india" ? "2" : "3";
    $("results").hidden = true;
  }

  function chooseCountry(country) {
    state.country = country;
    setPressed($("country-choices"), "data-country", country);
    $("step-profile").hidden = false;
    $("results").hidden = true;
  }

  function buildCountryChips() {
    var box = $("country-choices");
    COUNTRIES.forEach(function (c) {
      var b = el("button", "chip", c);
      b.type = "button";
      b.setAttribute("data-country", c);
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { chooseCountry(c); });
      box.appendChild(b);
    });
  }

  // ---------- read the form ----------
  function readProfile() {
    var raw = {
      cgpa: $("cgpa").value,
      year: $("year").value,
      work: $("work").value,
      field: $("field").value,
      income: $("income").value,
      class12: $("class12").value,
      gate: $("gate").value,
    };
    return raw;
  }

  function toProfile(raw) {
    return {
      cgpa: parseFloat(raw.cgpa),
      year: raw.year,
      work: parseInt(raw.work, 10),
      field: raw.field,
      income: parseInt(raw.income, 10),
      class12: raw.class12,
      gate: raw.gate,
    };
  }

  // ---------- evaluate one scholarship ----------
  function evaluate(s, p) {
    var results = s.rules.map(function (r) {
      var out = r.check(p);
      return { label: r.label, state: out[0], note: out[1] || "" };
    });
    var key;
    if (results.some(function (r) { return r.state === "fail"; })) key = "no";
    else if (results.some(function (r) { return r.state === "later"; })) key = "later";
    else if (results.some(function (r) { return r.state === "unknown"; })) key = "check";
    else key = "yes";
    return { key: key, results: results };
  }

  var STATUS = {
    yes:   { label: "Likely eligible", order: 0 },
    check: { label: "Check the details", order: 1 },
    later: { label: "Not yet", order: 2 },
    no:    { label: "Not eligible", order: 3 },
  };

  var RULE_ICON = {
    pass:    { sym: "\u2713", word: "Meets" },
    fail:    { sym: "\u2715", word: "Doesn't meet" },
    later:   { sym: "\u23F3", word: "Not yet" },
    unknown: { sym: "?",      word: "Can't check" },
  };

  var WINDOW_LABEL = {
    open: "Open",
    closed: "Closed right now",
    rolling: "Rolling",
    check: "Check dates",
  };

  // ---------- render ----------
  function renderCard(s, ev) {
    var card = el("article", "card status-" + ev.key);

    var head = el("div", "card-head");
    head.appendChild(el("h3", "card-title", s.name));
    head.appendChild(el("span", "pill pill-" + ev.key, STATUS[ev.key].label));
    card.appendChild(head);

    var meta = s.countries.indexOf("Any") >= 0 ? "Any country abroad" : s.countries.join(", ");
    card.appendChild(el("p", "card-meta", meta + "  \u00B7  " + s.level));
    card.appendChild(el("p", "card-gives", s.gives));

    var list = el("ul", "rules");
    ev.results.forEach(function (r) {
      var li = el("li", "rule rule-" + r.state);
      var icon = el("span", "rule-icon", RULE_ICON[r.state].sym);
      icon.setAttribute("aria-hidden", "true");
      li.appendChild(icon);
      var body = el("div", "rule-body");
      var sr = el("span", "sr-only", RULE_ICON[r.state].word + ": ");
      body.appendChild(sr);
      body.appendChild(el("span", "rule-label", r.label));
      if (r.note) body.appendChild(el("span", "rule-note", r.note));
      li.appendChild(body);
      list.appendChild(li);
    });
    card.appendChild(list);

    var win = el("div", "window window-" + s.window.state);
    win.appendChild(el("strong", "", WINDOW_LABEL[s.window.state] + ". "));
    win.appendChild(document.createTextNode(s.window.text));
    card.appendChild(win);

    var foot = el("div", "card-foot");
    var srcs = el("div", "sources");
    srcs.appendChild(el("span", "sources-label", "Sources: "));
    s.sources.forEach(function (src, i) {
      var a = el("a", "source-link", src.label);
      a.href = src.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      srcs.appendChild(a);
      if (src.kind === "secondary") srcs.appendChild(el("span", "tag-secondary", "guide site"));
      if (i < s.sources.length - 1) srcs.appendChild(document.createTextNode(" \u00B7 "));
    });
    foot.appendChild(srcs);
    var checked = "Checked " + CHECKED_ON + ".";
    if (s.verify) checked += " Confirm the details on the official site before you rely on this.";
    foot.appendChild(el("p", "checked" + (s.verify ? " checked-verify" : ""), checked));
    card.appendChild(foot);

    return card;
  }

  function matches(s) {
    if (state.dest === "india") return s.countries.indexOf("India") >= 0;
    return s.countries.indexOf(state.country) >= 0 || s.countries.indexOf("Any") >= 0;
  }

  function showResults(p) {
    var list = SCHOLARSHIPS.filter(matches).map(function (s) {
      return { s: s, ev: evaluate(s, p) };
    });
    list.sort(function (a, b) { return STATUS[a.ev.key].order - STATUS[b.ev.key].order; });

    var box = $("results-list");
    box.textContent = "";

    var counts = { yes: 0, check: 0, later: 0, no: 0 };
    list.forEach(function (x) { counts[x.ev.key]++; });

    var where = state.dest === "india" ? "studying in India" : "studying in " + state.country;
    $("results-title").textContent = list.length + " scholarships for " + where;

    var bits = [];
    if (counts.yes) bits.push(counts.yes + " likely eligible");
    if (counts.check) bits.push(counts.check + " to check");
    if (counts.later) bits.push(counts.later + " not yet");
    if (counts.no) bits.push(counts.no + " not eligible");
    $("results-summary").textContent = bits.join("  \u00B7  ");

    list.forEach(function (x) { box.appendChild(renderCard(x.s, x.ev)); });

    var extra = $("results-extra");
    extra.textContent = "";
    if (state.dest === "abroad") {
      extra.appendChild(el("p", "", "Much of the funding for a masters abroad comes from the university itself. Once you shortlist universities, check each department's funding page too."));
    } else {
      extra.appendChild(el("p", "", "The India list is short for now. More will be added."));
    }

    $("results").hidden = false;
    $("results").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- submit ----------
  function onSubmit(e) {
    e.preventDefault();
    var err = $("cgpa-error");
    var raw = readProfile();
    var cgpa = parseFloat(raw.cgpa);
    if (isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
      err.textContent = "Enter your CGPA as a number between 0 and 10.";
      $("cgpa").focus();
      return;
    }
    err.textContent = "";
    saveProfile(raw);
    showResults(toProfile(raw));
  }

  function restoreForm() {
    var saved = loadProfile();
    if (!saved) return;
    ["cgpa", "year", "work", "field", "income", "class12", "gate"].forEach(function (k) {
      if (saved[k] !== undefined && $(k)) $(k).value = saved[k];
    });
  }

  // ---------- start ----------
  document.addEventListener("DOMContentLoaded", function () {
    buildCountryChips();
    restoreForm();
    var dests = $("dest-choices").querySelectorAll("button");
    for (var i = 0; i < dests.length; i++) {
      (function (b) {
        b.addEventListener("click", function () { chooseDest(b.getAttribute("data-dest")); });
      })(dests[i]);
    }
    $("profile-form").addEventListener("submit", onSubmit);
    $("checked-on").textContent = CHECKED_ON;
  });
})();
