/* Pebble world (Sarath, 13 Dec 2026; notes/PEBBLE.md). Loaded only when someone presses Play.
   Twelve Pebbles live on this island for good and decide for themselves what to do (the server runs their lives,
   pebbles.py). Bodham lives here too and does his own work: his spot shows what he is doing right now. Pebbles call
   him by phone and he tells them what to do. Pick a Pebble by its mood and what it remembers, and it follows you
   around the site. Inside the world it decides where to go: a click on the ground is only a suggestion.
   Everything about Pebbles is childish (Sarath): crayon doodles, kid poems. "Go outside" opens the real world
   (OpenStreetMap; tiles load only then). */
(function () {
  "use strict";
  if (window.PebbleWorld) return;
  var body = document.body, UP = body.getAttribute("data-up") || "";
  var P = window.Pebble || {};
  var NS = "http://www.w3.org/2000/svg";
  var VW = 1000, VH = 620;
  var PLACES = { library: [250, 352], studio: [762, 346], workshop: [430, 478], home: [505, 318] };

  function rng(seed) { var t = (seed >>> 0) || 1; return function () { t += 0x6D2B79F5; var r = Math.imul(t ^ t >>> 15, 1 | t);
    r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  var CRAYON = ["#f0a64a", "#e84f4f", "#4f9df0", "#5cc08a", "#9b8cf8", "#f2d24b", "#ff8fc6"];
  // a kid's crayon doodle drawn by code from a seed (a sun, a house, a flower, a smiley, a wobbly scribble),
  // never anyone's text or picture
  function doodleInner(seed) {
    var r = rng(seed), out = '<rect width="64" height="64" rx="6" fill="#fffdf6"/>';
    function w(v) { return (v + (r() - 0.5) * 3).toFixed(1); }   // a shaky hand
    function col() { return CRAYON[Math.floor(r() * CRAYON.length)]; }
    var st = ' fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke="';
    var kinds = ["sun", "house", "flower", "smiley", "pebble", "scribble", "star"], n = 1 + Math.floor(r() * 2);
    for (var i = 0; i < n; i++) {
      var k = kinds[Math.floor(r() * kinds.length)], x = 16 + r() * 32, y = 18 + r() * 28, c = col();
      if (k === "sun") { out += '<circle cx="' + w(x) + '" cy="' + w(y) + '" r="7"' + st + c + '"/>';
        for (var a = 0; a < 8; a++) { var t = a * Math.PI / 4; out += '<path d="M' + w(x + Math.cos(t) * 10) + ' ' + w(y + Math.sin(t) * 10) + 'L' + w(x + Math.cos(t) * 15) + ' ' + w(y + Math.sin(t) * 15) + '"' + st + c + '"/>'; } }
      else if (k === "house") out += '<path d="M' + w(x - 11) + ' ' + w(y + 12) + 'L' + w(x - 11) + ' ' + w(y) + 'L' + w(x) + ' ' + w(y - 11) + 'L' + w(x + 11) + ' ' + w(y) + 'L' + w(x + 11) + ' ' + w(y + 12) + 'Z"' + st + c + '"/>' +
        '<path d="M' + w(x - 3) + ' ' + w(y + 12) + 'L' + w(x - 3) + ' ' + w(y + 4) + 'L' + w(x + 3) + ' ' + w(y + 4) + 'L' + w(x + 3) + ' ' + w(y + 12) + '"' + st + col() + '"/>';
      else if (k === "flower") { var pc = col(); for (var f = 0; f < 5; f++) { var u = f * 1.2566; out += '<circle cx="' + w(x + Math.cos(u) * 6) + '" cy="' + w(y - 6 + Math.sin(u) * 6) + '" r="4"' + st + pc + '"/>'; }
        out += '<path d="M' + w(x) + ' ' + w(y) + 'Q' + w(x - 3) + ' ' + w(y + 10) + ' ' + w(x) + ' ' + w(y + 18) + '"' + st + '#5cc08a"/>'; }
      else if (k === "smiley") out += '<circle cx="' + w(x) + '" cy="' + w(y) + '" r="10"' + st + c + '"/><circle cx="' + w(x - 4) + '" cy="' + w(y - 3) + '" r="1.4" fill="' + c + '"/>' +
        '<circle cx="' + w(x + 4) + '" cy="' + w(y - 3) + '" r="1.4" fill="' + c + '"/><path d="M' + w(x - 5) + ' ' + w(y + 3) + 'Q' + w(x) + ' ' + w(y + 8) + ' ' + w(x + 5) + ' ' + w(y + 3) + '"' + st + c + '"/>';
      else if (k === "pebble") out += '<ellipse cx="' + w(x) + '" cy="' + w(y) + '" rx="11" ry="9"' + st + '#4f9df0"/><circle cx="' + w(x - 4) + '" cy="' + w(y - 2) + '" r="1.4" fill="#1b1622"/>' +
        '<circle cx="' + w(x + 4) + '" cy="' + w(y - 2) + '" r="1.4" fill="#1b1622"/><path d="M' + w(x + 2) + ' ' + w(y - 9) + 'L' + w(x + 5) + ' ' + w(y - 15) + '"' + st + '#9b8cf8"/>';
      else if (k === "star") out += '<path d="M' + w(x) + ' ' + w(y - 11) + 'L' + w(x + 4) + ' ' + w(y - 2) + 'L' + w(x + 11) + ' ' + w(y - 2) + 'L' + w(x + 5) + ' ' + w(y + 4) + 'L' + w(x + 8) + ' ' + w(y + 12) +
        'L' + w(x) + ' ' + w(y + 7) + 'L' + w(x - 8) + ' ' + w(y + 12) + 'L' + w(x - 5) + ' ' + w(y + 4) + 'L' + w(x - 11) + ' ' + w(y - 2) + 'L' + w(x - 4) + ' ' + w(y - 2) + 'Z"' + st + c + '"/>';
      else { var d = 'M' + w(x - 12) + ' ' + w(y); for (var s = 0; s < 6; s++) d += ' Q' + w(x - 10 + s * 4) + ' ' + w(y - 12 + r() * 24) + ' ' + w(x - 8 + s * 4) + ' ' + w(y - 6 + r() * 12); out += '<path d="' + d + '"' + st + c + '"/>'; }
    }
    return out + '<path d="M' + w(4) + ' ' + w(60) + 'Q32 ' + w(57) + ' ' + w(60) + ' ' + w(60) + '"' + st + '#5cc08a" opacity=".7"/>';   // grass, every kid draws grass
  }
  function doodle(seed, size) { return '<svg viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true">' + doodleInner(seed) + "</svg>"; }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // a Pebble on the island; face = the server's mood face, calling shows a phone, napping shows z's
  function pebbleSvg(face) {
    var eyes = face === "sleepy" ? '<path d="M-10 -21 q3 3 6 0 M4 -21 q3 3 6 0" fill="none" stroke="#1b1622" stroke-width="1.8" stroke-linecap="round"/>' :
      face === "wow" ? '<circle cx="-7" cy="-21" r="4.6" fill="#1b1622"/><circle cx="7" cy="-21" r="4.6" fill="#1b1622"/><circle cx="-5.6" cy="-22.6" r="1.6" fill="#fff"/><circle cx="8.4" cy="-22.6" r="1.6" fill="#fff"/>' :
      '<circle cx="-7" cy="-21" r="3.4" fill="#1b1622"/><circle cx="7" cy="-21" r="3.4" fill="#1b1622"/><circle cx="-6" cy="-22.2" r="1.1" fill="#fff"/><circle cx="8" cy="-22.2" r="1.1" fill="#fff"/>';
    var mouth = face === "needy" ? '<path d="M-3.5 -10 Q0 -13 3.5 -10" fill="none" stroke="#1b1622" stroke-width="1.6" stroke-linecap="round"/>' :
      face === "wow" || face === "sleepy" ? '<circle cx="0" cy="-11.5" r="2.2" fill="#1b1622"/>' :
      face === "play" ? '<ellipse cx="0" cy="-11.5" rx="3.4" ry="2.8" fill="#1b1622"/>' :
      '<path d="M-3.5 -13 Q0 -10 3.5 -13" fill="none" stroke="#1b1622" stroke-width="1.6" stroke-linecap="round"/>';
    return '<ellipse cx="-8" cy="1" rx="6" ry="3" fill="#2f6fc4"/><ellipse cx="8" cy="1" rx="6" ry="3" fill="#2f6fc4"/>' +
      '<g class="pbody"><path d="M0 -36 Q1 -42 4 -46" fill="none" stroke="#3d86e0" stroke-width="2"/><circle cx="4.5" cy="-47" r="3" fill="#9b8cf8"/>' +
      '<ellipse cx="0" cy="-17" rx="20" ry="18" fill="#4f9df0"/><ellipse cx="0" cy="-11" rx="12" ry="8" fill="#7fb9f7"/>' + eyes +
      '<circle cx="-13" cy="-14" r="3" fill="#f0a64a" opacity=".85"/><circle cx="13" cy="-14" r="3" fill="#f0a64a" opacity=".85"/>' + mouth + "</g>" +
      '<g class="phone"><rect x="17" y="-30" width="7" height="12" rx="2" fill="#1b1622"/><rect x="18.4" y="-28.4" width="4.2" height="6.6" rx="1" fill="#9b8cf8"/>' +
      '<text x="22" y="-34" class="ring">ring!</text></g><g class="zz"><text x="16" y="-38">z</text><text x="23" y="-46">z</text></g>';
  }
  // Bodham: his Ripple sign come alive, an amber core with rings and one violet point, floating
  var BODHAM = '<g class="bod-float"><circle r="54" fill="#f0a64a" opacity=".08"/><circle r="14" fill="#f0a64a"/>' +
    '<circle r="26" fill="none" stroke="#f0a64a" stroke-opacity=".6" stroke-width="3.5" stroke-dasharray="150 13" transform="rotate(-60)"/>' +
    '<circle r="39" fill="none" stroke="#f0a64a" stroke-opacity=".3" stroke-width="3" stroke-dasharray="220 25" transform="rotate(-60)"/>' +
    '<circle cx="21" cy="-21" r="4.5" fill="#9b8cf8"/><circle cx="-5" cy="-3" r="2.4" fill="#1b1622"/><circle cx="5" cy="-3" r="2.4" fill="#1b1622"/></g>';

  var css = '#pw{position:fixed;inset:0;z-index:950;background:#0d0b12;color:#f3ead8;display:flex;flex-direction:column;font:15px system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '#pw[hidden]{display:none}#pw header{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #2e2836;flex-wrap:wrap}' +
    '#pw header h2{margin:0;font:400 20px Georgia,serif;flex:1}#pw header .ct{color:#a8a093;font-size:13px}' +
    '#pw button{font:14px system-ui,sans-serif;cursor:pointer;border-radius:18px;min-height:36px;padding:0 14px;border:1px solid #2e2836;background:#1a1621;color:#f3ead8}' +
    '#pw button:hover{border-color:#f0a64a}#pw button:focus-visible,#pw input:focus-visible,#pw .wp:focus-visible{outline:2px solid #9b8cf8;outline-offset:2px}' +
    '#pw .go{background:#f0a64a;color:#1a1410;border-color:#f0a64a}' +
    '#pw .stage{position:relative;flex:1;min-height:0}#pw svg.isl{position:absolute;inset:0;width:100%;height:100%;cursor:pointer}' +
    '#pw .map{position:absolute;inset:0;background:#17202e}#pw .map[hidden]{display:none}' +
    '#pw .card{position:absolute;z-index:5;width:260px;background:#1a1621;border:1px solid #2e2836;border-radius:16px;padding:12px;font-size:13.5px;line-height:1.45}' +
    '#pw .card[hidden]{display:none}#pw .card h3{margin:0 0 4px;font:400 17px Georgia,serif}#pw .card .m{color:#a8a093}' +
    '#pw .card .row{display:flex;gap:6px;margin:8px 0;flex-wrap:wrap}#pw .card .row svg{border-radius:6px;transform:rotate(-2deg)}' +
    '#pw .card .row svg:nth-child(2n){transform:rotate(3deg)}' +
    '#pw .card .poem{white-space:pre-wrap;margin:8px 0;padding:8px 10px;background:#fffdf6;color:#3a3150;border-radius:6px;transform:rotate(-1deg);' +
    'font:15px/1.35 "Comic Sans MS","Comic Neue","Chalkboard SE","Marker Felt",cursive}' +
    '#pw .card .x{position:absolute;right:8px;top:8px;min-height:28px;padding:0 9px}' +
    '#pw .tag{display:inline-block;padding:1px 8px;border-radius:10px;background:#2a2238;margin:2px 3px 0 0;font-size:12px}' +
    '#pw .bubble{position:absolute;background:#f3ead8;color:#1b1622;border-radius:14px 14px 14px 4px;padding:7px 11px;font-size:13.5px;max-width:240px;' +
    'transform:translate(-10%,-100%);pointer-events:none;opacity:0;transition:opacity .2s;z-index:4}#pw .bubble.on{opacity:1}' +
    '#pw .bubble.bod{background:#2a2238;color:#f3ead8;border:1px solid #f0a64a}' +
    '#pw form{display:flex;gap:8px;padding:10px 14px;border-top:1px solid #2e2836}#pw form input{flex:1;min-width:0;height:40px;border-radius:20px;' +
    'border:1px solid #2e2836;background:#1a1621;color:#f3ead8;padding:0 14px;font:15px system-ui,sans-serif}' +
    '#pw .note-foot{color:#a8a093;font-size:12px;padding:0 14px 10px;margin:0}' +
    '#pw .wp{transition:transform 3.2s ease-in-out;cursor:pointer}#pw .wp .phone,#pw .wp .zz{display:none}' +
    '#pw .wp.calling .phone,#pw .wp.napping .zz{display:inline}#pw .wp .ring{fill:#9b8cf8;font:700 9px system-ui,sans-serif}' +
    '#pw .wp .zz text{fill:#9b8cf8;font:700 10px system-ui,sans-serif}' +
    '#pw .wp .pbody{transform-box:fill-box;transform-origin:50% 100%}' +
    '#pw .wp.walking .pbody{animation:pwrock .36s ease-in-out infinite alternate}@keyframes pwrock{from{rotate:-6deg}to{rotate:6deg}}' +
    '#pw .wp.calling .phone{animation:pwring .18s linear infinite alternate}@keyframes pwring{from{translate:0 -1px}to{translate:0 1px}}' +
    '#pw .wp .halo{display:none}#pw .wp.mine .halo{display:inline}' +
    '#pw .bod{transition:transform 4s ease-in-out;cursor:pointer}#pw .bod-float{animation:pwfloat 3s ease-in-out infinite alternate}@keyframes pwfloat{to{translate:0 -8px}}' +
    '#pw .ripple{fill:none;stroke:#f0a64a;stroke-width:2;animation:pwrip 2.4s ease-out forwards}@keyframes pwrip{from{r:2;opacity:1}to{r:60;opacity:0}}' +
    '#pw .label{fill:#a8a093;font:12px system-ui,sans-serif}' +
    '#pw .leaflet-container{background:#17202e;font:13px system-ui,sans-serif}' +
    '@media (max-width:560px){#pw .card{left:8px!important;right:8px;width:auto;top:auto!important;bottom:8px}}' +
    '@media (prefers-reduced-motion:reduce){#pw *{animation:none!important;transition:none!important}}';

  var root, isl, layer, bubble, bbub, card, mapBox, map, meLL = null, data = null, mine = null, poll = 0;
  var bubbleT = 0, bbT = 0, outside = false, leafletReady = null, nodes = {}, bodNode = null, lastBod = "";

  function build() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    root = document.createElement("div"); root.id = "pw"; root.hidden = true;
    root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Pebble world");
    root.innerHTML = '<header><h2>Pebble world</h2><span class="ct" id="pw-ct"></span>' +
      '<button type="button" id="pw-out">Go outside</button><button type="button" id="pw-close" aria-label="Close Pebble world">Close</button></header>' +
      '<div class="stage"><svg class="isl" viewBox="0 0 ' + VW + ' ' + VH + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Pebble island, where twelve Pebbles and Bodham live"></svg>' +
      '<div class="map" hidden aria-label="The real world"></div><div class="card" id="pw-card" hidden></div>' +
      '<div class="bubble" id="pw-bub" aria-live="polite"></div><div class="bubble bod" id="pw-bbub" aria-live="polite"></div></div>' +
      '<form id="pw-form"><label for="pw-in" class="sr">Talk to your Pebble</label><input id="pw-in" type="text" maxlength="200" placeholder="pick a Pebble, then talk to it" autocomplete="off">' +
      '<button type="submit" class="go">Send</button></form>' +
      '<p class="note-foot">Pebbles are pretend pets made of code. They live here even when no one is watching. They remember topics and how chats felt, never your words. What you say can shape what Bodham explores.</p>';
    body.appendChild(root);
    isl = root.querySelector("svg.isl"); bubble = root.querySelector("#pw-bub"); bbub = root.querySelector("#pw-bbub");
    card = root.querySelector("#pw-card"); mapBox = root.querySelector(".map");
    root.querySelector("#pw-close").onclick = close;
    root.querySelector("#pw-out").onclick = function () { outside ? goHome() : goOutside(); };
    addEventListener("keydown", function (e) { if (e.key === "Escape" && !root.hidden) { if (!card.hidden) card.hidden = true; else close(); } });
    root.querySelector("#pw-form").addEventListener("submit", function (e) {
      e.preventDefault(); var inp = root.querySelector("#pw-in"), q = inp.value; inp.value = ""; if (!q.trim()) return;
      if (!mine) { say(null, "pick a Pebble first! click one.", 2600); return; }
      say(mine, "...", 9000);
      P.talk(q, outside ? "outside" : "world").then(function (a) { if (a) say(mine, a, 5200); refresh(); });
    });
    isl.addEventListener("click", function (e) {
      var g = e.target.closest && e.target.closest("g.wp");
      if (g) { e.stopPropagation(); show(+g.getAttribute("data-n")); return; }
      if (e.target.closest && e.target.closest("g.bod")) { bodSay(true); return; }
      card.hidden = true;
      var pt = toSvg(e); if (!pt || !mine) return;
      ripple(pt[0], pt[1]);
      var sx = P.session && P.session();
      if (!sx) return;
      P.call("suggest", { id: sx.id, x: Math.round(pt[0]), y: Math.round(pt[1]) }).then(function (j) {
        if (j && j.say) say(mine, j.say, 2400);
        if (j && j.pebble) { merge(j.pebble); place(j.pebble); }
      }).catch(function () {});
    });
  }
  function toSvg(e) { var m = isl.getScreenCTM(); if (!m) return null; var p = isl.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    p = p.matrixTransform(m.inverse()); return [p.x, p.y]; }
  function screenOf(x, y) { var m = isl.getScreenCTM(), r = root.querySelector(".stage").getBoundingClientRect(), p = isl.createSVGPoint();
    p.x = x; p.y = y; p = p.matrixTransform(m); return [p.x - r.left, p.y - r.top]; }
  function say(n, t, ms) {
    var r = root.querySelector(".stage").getBoundingClientRect(), at = [r.width / 2 - 100, 90];
    if (outside && map && meLL) { var c = map.latLngToContainerPoint(meLL); at = [c.x, c.y - 34]; }
    else if (n && nodes[n]) { var g = nodes[n].getBoundingClientRect(); at = [g.left - r.left + g.width / 2, g.top - r.top - 4]; }
    bubble.style.left = at[0] + "px"; bubble.style.top = at[1] + "px";
    bubble.textContent = t; bubble.classList.add("on"); clearTimeout(bubbleT);
    bubbleT = setTimeout(function () { bubble.classList.remove("on"); }, ms || 3000);
  }
  function bodSay(force) {
    if (!data || !data.bodham || !bodNode || outside) return;
    var b = data.bodham, txt = b.doing === "napping" ? "zzz... (Bodham is napping)" : "Bodham is " + b.doing;
    if (!force && txt === lastBod) return;
    lastBod = txt;
    var g = bodNode.getBoundingClientRect(), r = root.querySelector(".stage").getBoundingClientRect();
    bbub.style.left = (g.left - r.left + g.width / 2) + "px"; bbub.style.top = (g.top - r.top) + "px";
    bbub.textContent = txt; bbub.classList.add("on"); clearTimeout(bbT);
    bbT = setTimeout(function () { bbub.classList.remove("on"); }, 4200);
  }
  function ripple(x, y) { var c = document.createElementNS(NS, "circle"); c.setAttribute("class", "ripple"); c.setAttribute("cx", x); c.setAttribute("cy", y);
    c.setAttribute("r", 2); isl.appendChild(c); setTimeout(function () { c.remove(); }, 2500); }

  function scenery() {
    var r = rng(4242), stars = "";
    for (var i = 0; i < 90; i++) stars += '<circle cx="' + (r() * VW).toFixed(0) + '" cy="' + (r() * 230).toFixed(0) + '" r="' + (0.6 + r() * 1.4).toFixed(1) + '" fill="#f3ead8" opacity="' + (0.25 + r() * 0.6).toFixed(2) + '"/>';
    var ISL = "M70 430 Q90 300 260 262 Q420 222 560 238 Q760 250 900 318 Q972 368 930 438 Q870 520 640 540 Q420 560 230 528 Q90 500 70 430Z";
    function spot(k, art, label) { var p = PLACES[k]; return '<g transform="translate(' + p[0] + ' ' + (p[1] - 6) + ')">' + art +
      (label ? '<text class="label" x="0" y="30" text-anchor="middle">' + label + "</text>" : "") + "</g>"; }
    var lib = '<rect x="-30" y="-34" width="60" height="34" rx="4" fill="#2b2338"/><rect x="-24" y="-28" width="7" height="22" fill="#f0a64a"/><rect x="-14" y="-28" width="7" height="22" fill="#9b8cf8"/><rect x="-4" y="-28" width="7" height="22" fill="#4f9df0"/><rect x="6" y="-28" width="7" height="22" fill="#5cc08a"/><rect x="16" y="-28" width="7" height="22" fill="#e8b04f"/>';
    var studio = '<path d="M-16 0 L0 -40 L16 0 M0 -40 L0 4" stroke="#7a6248" stroke-width="3" fill="none"/><rect x="-20" y="-36" width="40" height="26" rx="2" fill="#fffdf6"/><circle cx="-6" cy="-24" r="6" fill="none" stroke="#f0a64a" stroke-width="2"/><path d="M2 -16 q4 -8 10 -2" fill="none" stroke="#9b8cf8" stroke-width="2"/>';
    var shop = '<rect x="-28" y="-28" width="56" height="28" rx="5" fill="#2b2338"/><circle cx="-8" cy="-14" r="8" fill="none" stroke="#e8b04f" stroke-width="3" stroke-dasharray="4 3"/><circle cx="12" cy="-10" r="5" fill="none" stroke="#7fb9f7" stroke-width="2.5" stroke-dasharray="3 2"/>';
    isl.innerHTML = '<rect width="' + VW + '" height="' + VH + '" fill="#0d0b12"/>' + stars +
      '<circle cx="840" cy="90" r="34" fill="#f3ead8" opacity=".9"/><circle cx="828" cy="82" r="34" fill="#0d0b12"/>' +
      '<path d="' + ISL + '" fill="#1d3a57"/><path d="' + ISL + '" fill="#24486b" transform="translate(0 -14)"/>' +
      spot("library", lib, "library") + spot("studio", studio, "studio") + spot("workshop", shop, "workshop") +
      spot("home", '<ellipse cx="0" cy="8" rx="46" ry="10" fill="#2b5680" opacity=".7"/>', "") +
      '<g class="bod" transform="translate(505 248)" role="button" tabindex="0" aria-label="Bodham">' + BODHAM + '<text class="label" x="0" y="62" text-anchor="middle">Bodham</text></g>' +
      '<g id="pw-peb"></g>';
    layer = isl.querySelector("#pw-peb"); bodNode = isl.querySelector("g.bod"); nodes = {};
  }
  function moodWord(m) { return { happy: "happy", sad: "a little sad", playful: "playful", curious: "curious", calm: "calm", sleepy: "sleepy", lonely: "lonely" }[m] || m; }
  function merge(p) { if (!data) return; for (var i = 0; i < data.pebbles.length; i++) if (data.pebbles[i].n === p.n) data.pebbles[i] = p; }
  function place(p) {
    var g = nodes[p.n], fresh = !g;
    if (fresh) {
      g = document.createElementNS(NS, "g"); g.setAttribute("data-n", p.n); g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button"); layer.appendChild(g);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(p.n); } });
      nodes[p.n] = g;
    }
    var doing = String(p.doing || ""), cls = "wp" + (doing.indexOf("calling") === 0 ? " calling" : "") + (doing === "napping" ? " napping" : "") +
      (mine === p.n ? " mine" : "");
    var old = g.getAttribute("data-xy"), xy = p.x + "," + p.y;
    if (!fresh && old !== xy) { cls += " walking"; setTimeout(function () { g.classList.remove("walking"); }, 3300); }
    g.setAttribute("class", cls); g.setAttribute("data-xy", xy);
    g.setAttribute("aria-label", "Pebble " + p.n + ", " + moodWord(p.mood) + ", " + doing);
    g.innerHTML = '<circle class="halo" cx="0" cy="-17" r="27" fill="none" stroke="#f0a64a" stroke-width="2" stroke-dasharray="4 4"/>' +
      pebbleSvg(p.face) + '<text class="label" x="0" y="16" text-anchor="middle">' + p.n + "</text>";
    g.setAttribute("transform", "translate(" + p.x + " " + p.y + ")");
  }
  function draw() {
    if (!data) return;
    data.pebbles.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (p) { place(p); layer.appendChild(nodes[p.n]); });
    var b = data.bodham || {}, at = PLACES[b.place] || PLACES.home;
    bodNode.setAttribute("transform", "translate(" + at[0] + " " + (at[1] - 70) + ")");
    var playing = data.pebbles.reduce(function (s, p) { return s + (p.playing || 0); }, 0);
    root.querySelector("#pw-ct").textContent = data.count + " Pebbles" + (playing ? " · " + playing + " playing with visitors" : "");
    setTimeout(function () { bodSay(false); }, 900);
  }
  function show(n) {
    var p = ((data && data.pebbles) || []).filter(function (q) { return q.n === n; })[0]; if (!p) return;
    var tops = (p.topics || []).map(function (t) { return '<span class="tag">' + esc(t.topic) + " · " + esc(t.feeling) + "</span>"; }).join("") ||
      '<span class="m">no memories yet. be its first!</span>';
    var doods = (p.doodles || []).map(function (s) { return doodle(s, 52); }).join("");
    var poem = p.note ? '<div class="poem">' + esc(p.note.text) + "</div>" : "";
    card.innerHTML = '<button type="button" class="x" aria-label="Close">×</button><h3>Pebble ' + p.n + "</h3>" +
      '<div class="m">' + esc(moodWord(p.mood)) + " · " + esc(p.doing) + (p.playing ? " · playing with " + p.playing + (p.playing === 1 ? " visitor" : " visitors") : "") + "</div>" +
      '<div style="margin-top:6px">remembers: ' + tops + "</div>" + (doods ? '<div class="row">' + doods + "</div>" : "") + poem +
      '<button type="button" class="go" id="pw-pick">' + (mine === n ? "This is your Pebble" : "Play with Pebble " + n) + "</button>";
    var s = screenOf(p.x, p.y), r = root.querySelector(".stage").getBoundingClientRect();
    card.style.left = Math.max(8, Math.min(r.width - 268, s[0] + 24)) + "px"; card.style.top = Math.max(8, Math.min(r.height - 320, s[1] - 150)) + "px";
    card.hidden = false;
    card.querySelector(".x").onclick = function () { card.hidden = true; };
    card.querySelector("#pw-pick").onclick = function () {
      if (mine === n) { card.hidden = true; return; }
      (P.choose ? P.choose(n) : Promise.resolve(null)).then(function (j) {
        if (!j || !j.n) throw new Error("no");
        mine = n; card.hidden = true; merge(j); draw();
        root.querySelector("#pw-in").placeholder = "talk to Pebble " + n;
        say(n, pick(["yay! you picked me!", "best friends now. that's the rule.", "i'll follow you everywhere!"]), 3200);
      }).catch(function () { say(null, "the island is sleepy right now. try again soon!", 3000); });
    };
  }
  function refresh() {
    if (!P.call) return Promise.resolve();
    return P.call("world", {}).then(function (w) {
      if (!w || !w.pebbles) return;
      data = w; draw();
      var mp = mine && data.pebbles.filter(function (q) { return q.n === mine; })[0];
      if (mp && /calling/.test(mp.doing)) say(mine, "ring ring! Bodham says: " + ((data.bodham || {}).order || {}).say, 4200);
    }).catch(function () {});
  }
  function load() {
    mine = P.chosen ? P.chosen() : null;
    if (mine) root.querySelector("#pw-in").placeholder = "talk to Pebble " + mine;
    return refresh().then(function () {
      if (!data) { say(null, "the island is sleepy right now. come back soon!", 4000); return; }
      setTimeout(function () {
        if (mine) say(mine, "you came back! this is home. i go wherever i like, but you can point.", 4500);
        else say(null, "twelve Pebbles live here. click one to meet it, then pick a friend!", 4500);
      }, 500);
    });
  }

  // the real world: OpenStreetMap through Leaflet, shipped with the site; tiles load only now
  function loadLeaflet() {
    if (leafletReady) return leafletReady;
    leafletReady = new Promise(function (ok, no) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = UP + "vendor/leaflet.css"; document.head.appendChild(l);
      var s = document.createElement("script"); s.src = UP + "vendor/leaflet.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
    return leafletReady;
  }
  function goOutside() {
    if (!mine) { say(null, "pick a Pebble first, then it can take you outside!", 3000); return; }
    outside = true; isl.style.display = "none"; mapBox.hidden = false; card.hidden = true; bbub.classList.remove("on");
    root.querySelector("#pw-out").textContent = "Go home";
    loadLeaflet().then(function () {
      if (!map) {
        map = L.map(mapBox, { worldCopyJump: true }).setView([20, 10], 2);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
        ((data && data.outside) || []).forEach(function (o) {
          L.circleMarker([o.lat, o.lon], { radius: 5, color: "#9b8cf8", weight: 1, fillColor: "#9b8cf8", fillOpacity: 0.6 })
            .bindTooltip("Pebble " + esc(o.n) + " was here").addTo(map);
        });
        var mk = null;
        map.on("click", function (e) {
          meLL = e.latlng;
          var icon = L.divIcon({ html: '<svg viewBox="-26 -52 52 58" width="44" height="48">' + pebbleSvg("idle") + "</svg>", className: "", iconSize: [44, 48], iconAnchor: [22, 44] });
          if (mk) mk.setLatLng(meLL); else mk = L.marker(meLL, { icon: icon, keyboard: false }).addTo(map);
          var c = L.circle(meLL, { radius: 1, color: "#f0a64a", weight: 2, fill: false }).addTo(map), start = performance.now();
          (function grow(now) { var t = (now - start) / 2000; if (t >= 1) { map.removeLayer(c); return; }
            c.setRadius(400000 * t / Math.pow(2, map.getZoom() - 2)); c.setStyle({ opacity: 1 - t }); requestAnimationFrame(grow); })(start);
          say(mine, pick(["ooh, where are we?", "is this where you live?", "i've never been here!", "it smells like adventure."]), 2600);
          var sx = P.session && P.session();
          if (sx) P.call("ripple", { id: sx.id, lat: +meLL.lat.toFixed(1), lon: +meLL.lng.toFixed(1) }).catch(function () {});
        });
      }
      setTimeout(function () { map.invalidateSize(); }, 50);
      say(mine, "we're outside! tap anywhere and i'll go there.", 3500);
    }).catch(function () { say(mine, "the outside is stuck. let's go home.", 3000); });
  }
  function goHome() { outside = false; mapBox.hidden = true; isl.style.display = ""; root.querySelector("#pw-out").textContent = "Go outside";
    say(mine, "home sweet home.", 2000); }

  var lastFocus = null;
  function open() {
    if (!root) { build(); scenery(); }
    lastFocus = document.activeElement; root.hidden = false; document.documentElement.style.overflow = "hidden";
    root.querySelector("#pw-close").focus();
    load();
    clearInterval(poll); poll = setInterval(function () { if (!root.hidden && !outside) refresh(); }, 15000);   // the world goes on
  }
  function close() { root.hidden = true; clearInterval(poll); document.documentElement.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  window.PebbleWorld = { open: open, close: close, doodle: doodle };
})();
