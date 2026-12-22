/* ============================================================
   Nepal Company Registration Simulator: shared practice store
   Everything is kept in this browser (localStorage). Nothing is sent anywhere.
   Every phase reads what the learner typed in earlier phases from here.
   ============================================================ */
(function () {
  "use strict";
  var KEY = "ocr_sim_v2";
  var mem = null;

  function blank() {
    return {
      v: 2,
      plan: {},   // Start page: founders, group, sector (set by the learner)
      p1: {},     // Phase 1 outputs: account, reserved name, type, objectives, company email
      p2: {},     // Phase 2 outputs: address, capital, people, drafter, registration number
      p3: {},     // Phase 3 outputs: initial update and share allotment
      p4: {},     // Phase 4 outputs: three-month update
      gen: {},    // Document Studio overrides (witness, advocate, dates, governance)
      files: [],  // "My files": generated documents and practice files
      done: {}    // {"1":true,...}
    };
  }
  function read() {
    /* Re-read on every call so the Document Studio and the phases, open in different tabs, never overwrite each other with a stale copy. */
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.v === 2) { mem = o; return mem; }
      }
    } catch (e) { /* private mode or blocked storage: fall back to memory */ }
    if (!mem) mem = blank();
    return mem;
  }
  function write() {
    try { window.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* memory only */ }
  }

  var OCR = {
    PHASES: [
      { n: 1, t: "Account and name reservation", f: "OCR_Simulation_Phase1_Account_and_Name_Reservation.html" },
      { n: 2, t: "Company registration", f: "OCR_Simulation_Phase2_Company_Registration.html" },
      { n: 3, t: "Post-registration activities", f: "OCR_Simulation_Phase3_Post_Registration.html" },
      { n: 4, t: "Three-month update", f: "OCR_Simulation_Phase4_Three_Month_Update.html" }
    ],
    get: function () { return read(); },
    patch: function (section, obj) {
      var s = read();
      s[section] = Object.assign({}, s[section], obj);
      write();
      return s;
    },
    set: function (section, obj) { var s = read(); s[section] = obj; write(); return s; },
    markDone: function (n) { var s = read(); s.done[String(n)] = true; write(); },
    isDone: function (n) { return !!read().done[String(n)]; },
    /* files tray */
    addFile: function (f) {
      var s = read();
      f.id = f.id || ("f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
      var i = s.files.findIndex(function (x) { return x.name === f.name; });
      if (i >= 0) s.files[i] = Object.assign(s.files[i], f); else s.files.push(f);
      write();
      return f;
    },
    removeFile: function (id) { var s = read(); s.files = s.files.filter(function (x) { return x.id !== id; }); write(); },
    /* clear one phase's outputs (and everything after it) so it can be practised again */
    resetFrom: function (n) {
      var s = read();
      for (var i = n; i <= 4; i++) { s["p" + i] = {}; delete s.done[String(i)]; }
      if (n <= 2) s.files = [];
      write();
    },
    resetAll: function () { mem = blank(); write(); },
    /* small helpers shared by phases */
    esc: function (s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    },
    phaseNav: function (current) {
      var s = read();
      return OCR.PHASES.map(function (p) {
        var cls = p.n === current ? "cur" : (s.done[String(p.n)] ? "ok" : "");
        return '<a class="' + cls + '" href="' + p.f + '">' + p.n + ". " + OCR.esc(p.t) + "</a>";
      }).join("");
    }
  };
  /* ---- practice data that stands in for the portal's own lists (fictional, not official) ---- */
  OCR.SECTORS = [
    { id: "it", label: "Software and IT services" },
    { id: "edu", label: "Education and training" },
    { id: "trade", label: "Trading (retail and wholesale)" },
    { id: "food", label: "Food, restaurants and hospitality" },
    { id: "mfg", label: "Manufacturing" },
    { id: "agri", label: "Agriculture and food processing" },
    { id: "build", label: "Construction, design and real estate" },
    { id: "tour", label: "Tourism and travel" },
    { id: "health", label: "Health services" },
    { id: "other", label: "Something else or mixed (no sector check)" }
  ];
  /* [code, English wording, sector tags]. ISIC-style codes. A sample of the 400+ objectives on the real portal. */
  OCR.NSIC = [
    ["6201", "Computer programming activities", "it"],
    ["6202", "Computer consultancy and computer facilities management activities", "it"],
    ["6209", "Other information technology and computer service activities", "it"],
    ["6311", "Data processing, hosting and related activities", "it"],
    ["6312", "Web portals", "it"],
    ["5820", "Software publishing", "it"],
    ["9511", "Repair of computers and peripheral equipment", "it"],
    ["4651", "Wholesale of computers, computer peripheral equipment and software", "it|trade"],
    ["4741", "Retail sale of computers, peripheral units, software and telecommunications equipment in specialised stores", "it|trade"],
    ["8549", "Other education n.e.c. (including training)", "edu|it"],
    ["8510", "Pre-primary and primary education", "edu"],
    ["8560", "Educational support activities", "edu"],
    ["4711", "Retail sale in non-specialised stores with food, beverages or tobacco predominating", "trade"],
    ["4719", "Other retail sale in non-specialised stores", "trade"],
    ["4690", "Non-specialised wholesale trade", "trade"],
    ["4791", "Retail sale via mail order houses or via Internet", "trade"],
    ["5610", "Restaurants and mobile food service activities", "food"],
    ["5621", "Event catering", "food"],
    ["5630", "Beverage serving activities", "food"],
    ["5510", "Short term accommodation activities", "food|tour"],
    ["1071", "Manufacture of bakery products", "mfg|food"],
    ["1410", "Manufacture of wearing apparel, except fur apparel", "mfg"],
    ["2599", "Manufacture of other fabricated metal products n.e.c.", "mfg"],
    ["3100", "Manufacture of furniture", "mfg"],
    ["2817", "Manufacture of office machinery and equipment (except computers and peripheral equipment)", "mfg"],
    ["0113", "Growing of vegetables and melons, roots and tubers", "agri"],
    ["0150", "Mixed farming", "agri"],
    ["0161", "Support activities for crop production", "agri"],
    ["1030", "Processing and preserving of fruit and vegetables", "agri|mfg|food"],
    ["4100", "Construction of buildings", "build"],
    ["4290", "Construction of other civil engineering projects", "build"],
    ["6810", "Real estate activities with own or leased property", "build"],
    ["7110", "Architectural and engineering activities and related technical consultancy", "build"],
    ["7911", "Travel agency activities", "tour"],
    ["7912", "Tour operator activities", "tour"],
    ["7990", "Other reservation service and related activities", "tour"],
    ["8610", "Hospital activities", "health"],
    ["8620", "Medical and dental practice activities", "health"],
    ["8690", "Other human health activities", "health"],
    ["0510", "Mining of hard coal", "mine"],
    ["0610", "Extraction of crude petroleum", "mine"],
    ["0710", "Mining of iron ores", "mine"],
    ["0810", "Quarrying of stone, sand and clay", "mine"],
    ["0893", "Extraction of salt", "mine"],
    ["7740", "Leasing of intellectual property and similar products, except copyrighted works", "fin"]
  ];
  OCR.nsicFind = function (code) {
    for (var i = 0; i < OCR.NSIC.length; i++) if (OCR.NSIC[i][0] === code) return OCR.NSIC[i];
    return null;
  };
  /* Fictional companies already "registered" in the practice registry. */
  OCR.REGISTRY = ["Himalayan Tech", "Everest Tech", "Kathmandu Digital Solutions", "Kathmandu Digitals", "Sagarmatha Software", "Lumbini Foods", "Pokhara Outdoors", "Annapurna Cloud Services", "Himalayan Traders", "Everest Foods", "Mustang Tours", "Rara Agro", "Bagmati Builders", "Koshi Textiles", "Gandaki Health Care", "Janakpur Furniture"];
  /* Training sample only. The real portal has its own Black Listed Words. */
  OCR.BLACKLIST = ["government", "ministry", "royal", "national", "federal", "republic", "police", "army"];

  window.OCR = OCR;
})();
