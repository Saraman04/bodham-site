/* Pebble village (Sarath, 13 Dec 2026; notes/PEBBLE.md). Loaded only when someone presses Play.
   A top-down, cute village you can drag and zoom. Twelve Pebbles live here for good, each with a house, a personality
   it starts with and likings that grow from what visitors talk about (pebbles.py runs their lives on the server).
   Bodham lives in the tower at the centre, or goes to the library, studio or workshop when he works there.
   Pick a Pebble by its personality, mood and memories, and it follows you around the site. Inside the village it
   decides where to go: a click on the ground is only a suggestion.
   "Go outside" opens the real world (OpenStreetMap). Tap a street and your Pebble walks into street view (Mapillary)
   and says what it sees, when you ask and on its own every so often, as the day's looking budget allows.
   Everything about Pebbles is childish (Sarath): crayon doodles, kid poems. */
(function () {
  "use strict";
  if (window.PebbleWorld) return;
  var body = document.body, UP = body.getAttribute("data-up") || "";
  var P = window.Pebble || {};
  var NS = "http://www.w3.org/2000/svg";
  var WW = 2000, WH = 1300;
  var PLACES = { tower: [1000, 610], library: [560, 420], studio: [1450, 420], workshop: [700, 920], pond: [1350, 900],
    garden: [300, 760], market: [1000, 1040], school: [1700, 780], hill: [1760, 230] };
  var HOUSES = [[250, 300], [430, 170], [800, 200], [1200, 180], [1560, 140], [1880, 470], [1900, 1060], [1560, 1170],
    [1200, 1210], [430, 1160], [150, 1030], [110, 560]];
  var ROOFS = ["#e8735a", "#f0a64a", "#9b8cf8", "#5cc08a", "#ff8fc6", "#4f9df0", "#e8b04f", "#c77dff", "#ef6f6c", "#57c4c0", "#f2d24b", "#8bc34a"];

  function rng(seed) { var t = (seed >>> 0) || 1; return function () { t += 0x6D2B79F5; var r = Math.imul(t ^ t >>> 15, 1 | t);
    r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  var CRAYON = ["#f0a64a", "#e84f4f", "#4f9df0", "#5cc08a", "#9b8cf8", "#f2d24b", "#ff8fc6"];
  // a kid's crayon doodle drawn by code from a seed, never anyone's text or picture
  function doodleInner(seed) {
    var r = rng(seed), out = '<rect width="64" height="64" rx="6" fill="#fffdf6"/>';
    function w(v) { return (v + (r() - 0.5) * 3).toFixed(1); }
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
    return out + '<path d="M' + w(4) + ' ' + w(60) + 'Q32 ' + w(57) + ' ' + w(60) + ' ' + w(60) + '"' + st + '#5cc08a" opacity=".7"/>';
  }
  function doodle(seed, size) { return '<svg viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true">' + doodleInner(seed) + "</svg>"; }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function pebbleSvg(face) {
    var eyes = face === "sleepy" ? '<path d="M-10 -21 q3 3 6 0 M4 -21 q3 3 6 0" fill="none" stroke="#1b1622" stroke-width="1.8" stroke-linecap="round"/>' :
      face === "wow" ? '<circle cx="-7" cy="-21" r="4.6" fill="#1b1622"/><circle cx="7" cy="-21" r="4.6" fill="#1b1622"/><circle cx="-5.6" cy="-22.6" r="1.6" fill="#fff"/><circle cx="8.4" cy="-22.6" r="1.6" fill="#fff"/>' :
      '<circle cx="-7" cy="-21" r="3.4" fill="#1b1622"/><circle cx="7" cy="-21" r="3.4" fill="#1b1622"/><circle cx="-6" cy="-22.2" r="1.1" fill="#fff"/><circle cx="8" cy="-22.2" r="1.1" fill="#fff"/>';
    var mouth = face === "needy" ? '<path d="M-3.5 -10 Q0 -13 3.5 -10" fill="none" stroke="#1b1622" stroke-width="1.6" stroke-linecap="round"/>' :
      face === "wow" || face === "sleepy" ? '<circle cx="0" cy="-11.5" r="2.2" fill="#1b1622"/>' :
      face === "play" ? '<ellipse cx="0" cy="-11.5" rx="3.4" ry="2.8" fill="#1b1622"/>' :
      '<path d="M-3.5 -13 Q0 -10 3.5 -13" fill="none" stroke="#1b1622" stroke-width="1.6" stroke-linecap="round"/>';
    return '<ellipse cx="0" cy="3" rx="20" ry="5" fill="#1b1622" opacity=".16"/><ellipse cx="-8" cy="1" rx="6" ry="3" fill="#2f6fc4"/><ellipse cx="8" cy="1" rx="6" ry="3" fill="#2f6fc4"/>' +
      '<g class="pbody"><path d="M0 -36 Q1 -42 4 -46" fill="none" stroke="#3d86e0" stroke-width="2"/><circle cx="4.5" cy="-47" r="3" fill="#9b8cf8"/>' +
      '<ellipse cx="0" cy="-17" rx="20" ry="18" fill="#4f9df0"/><ellipse cx="0" cy="-11" rx="12" ry="8" fill="#7fb9f7"/>' + eyes +
      '<circle cx="-13" cy="-14" r="3" fill="#f0a64a" opacity=".85"/><circle cx="13" cy="-14" r="3" fill="#f0a64a" opacity=".85"/>' + mouth + "</g>" +
      '<g class="phone"><rect x="17" y="-30" width="7" height="12" rx="2" fill="#1b1622"/><rect x="18.4" y="-28.4" width="4.2" height="6.6" rx="1" fill="#9b8cf8"/>' +
      '<text x="22" y="-34" class="ring">ring!</text></g><g class="zz"><text x="16" y="-38">z</text><text x="23" y="-46">z</text></g>';
  }
  var BODHAM = '<g class="bod-float"><circle r="50" fill="#f0a64a" opacity=".14"/><circle r="14" fill="#f0a64a"/>' +
    '<circle r="26" fill="none" stroke="#f0a64a" stroke-opacity=".75" stroke-width="3.5" stroke-dasharray="150 13" transform="rotate(-60)"/>' +
    '<circle r="39" fill="none" stroke="#f0a64a" stroke-opacity=".4" stroke-width="3" stroke-dasharray="220 25" transform="rotate(-60)"/>' +
    '<circle cx="21" cy="-21" r="4.5" fill="#9b8cf8"/><circle cx="-5" cy="-3" r="2.4" fill="#1b1622"/><circle cx="5" cy="-3" r="2.4" fill="#1b1622"/></g>';

  var css = '#pw{position:fixed;inset:0;z-index:950;background:#cfe9b8;color:#2a2238;display:flex;flex-direction:column;font:15px system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '#pw[hidden]{display:none}#pw header{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#fffdf6;border-bottom:2px solid #e9dcc0;flex-wrap:wrap}' +
    '#pw header h2{margin:0;font:400 20px Georgia,serif;flex:1}#pw header .ct{color:#7a6e60;font-size:13px}' +
    '#pw button{font:14px system-ui,sans-serif;cursor:pointer;border-radius:18px;min-height:36px;padding:0 14px;border:2px solid #e9dcc0;background:#fffdf6;color:#2a2238}' +
    '#pw button:hover{border-color:#f0a64a}#pw button:focus-visible,#pw input:focus-visible,#pw .wp:focus-visible{outline:3px solid #9b8cf8;outline-offset:2px}' +
    '#pw .go{background:#f0a64a;color:#1a1410;border-color:#f0a64a}' +
    '#pw .stage{position:relative;flex:1;min-height:0;overflow:hidden}#pw svg.vil{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}' +
    '#pw svg.vil.drag{cursor:grabbing}#pw .zoom{position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:6px;z-index:3}' +
    '#pw .zoom button{width:40px;padding:0;font-size:20px}#pw .zoom .me{width:auto;font-size:13px;padding:0 10px}' +
    '#pw .map,#pw .street{position:absolute;inset:0;background:#dfe9f2}#pw .map[hidden],#pw .street[hidden]{display:none}' +
    '#pw .street .mly{position:absolute;inset:0}#pw .street .tools{position:absolute;left:10px;top:10px;z-index:4;display:flex;gap:6px;flex-wrap:wrap}' +
    '#pw .street .buddy{position:absolute;left:14px;bottom:10px;z-index:4;width:84px;height:92px;pointer-events:none}' +
    '#pw .card{position:absolute;z-index:5;width:270px;background:#fffdf6;border:2px solid #e9dcc0;border-radius:18px;padding:12px;font-size:13.5px;line-height:1.45;box-shadow:0 6px 18px rgba(60,40,20,.15)}' +
    '#pw .card[hidden]{display:none}#pw .card h3{margin:0;font:400 18px Georgia,serif}#pw .card .t{color:#c0712b;font-weight:600}#pw .card .m{color:#7a6e60}' +
    '#pw .card .row{display:flex;gap:6px;margin:8px 0;flex-wrap:wrap}#pw .card .row svg{border-radius:6px;transform:rotate(-2deg);box-shadow:0 1px 3px rgba(0,0,0,.15)}' +
    '#pw .card .row svg:nth-child(2n){transform:rotate(3deg)}' +
    '#pw .card .poem{white-space:pre-wrap;margin:8px 0;padding:8px 10px;background:#fff;color:#3a3150;border-radius:6px;transform:rotate(-1deg);box-shadow:0 1px 3px rgba(0,0,0,.12);' +
    'font:15px/1.35 "Comic Sans MS","Comic Neue","Chalkboard SE","Marker Felt",cursive}' +
    '#pw .card .x{position:absolute;right:8px;top:8px;min-height:28px;padding:0 9px}' +
    '#pw .tag{display:inline-block;padding:1px 8px;border-radius:10px;background:#f3ead8;margin:2px 3px 0 0;font-size:12px}' +
    '#pw .bubble{position:absolute;background:#fff;color:#1b1622;border:2px solid #2a2238;border-radius:16px 16px 16px 4px;padding:6px 11px;font-size:14px;max-width:250px;' +
    'transform:translate(-10%,-100%);pointer-events:none;opacity:0;transition:opacity .2s;z-index:6}#pw .bubble.on{opacity:1}' +
    '#pw .bubble.bod{background:#2a2238;color:#f3ead8;border-color:#f0a64a}' +
    '#pw form{display:flex;gap:8px;padding:8px 12px;background:#fffdf6;border-top:2px solid #e9dcc0}#pw form input{flex:1;min-width:0;height:40px;border-radius:20px;' +
    'border:2px solid #e9dcc0;background:#fff;color:#2a2238;padding:0 14px;font:15px system-ui,sans-serif}' +
    '#pw .note-foot{color:#7a6e60;font-size:12px;padding:0 12px 8px;margin:0;background:#fffdf6}' +
    '#pw .wp{transition:transform 3.2s ease-in-out;cursor:pointer}#pw .phone,#pw .zz{display:none}' +
    '#pw .wp.calling .phone,#pw .wp.napping .zz{display:inline}#pw .wp .ring{fill:#7b5cd6;font:700 9px system-ui,sans-serif}' +
    '#pw .wp .zz text{fill:#7b5cd6;font:700 10px system-ui,sans-serif}#pw .wp .pbody{transform-box:fill-box;transform-origin:50% 100%}' +
    '#pw .wp.walking .pbody{animation:pwrock .36s ease-in-out infinite alternate}@keyframes pwrock{from{rotate:-6deg}to{rotate:6deg}}' +
    '#pw .wp.calling .phone{animation:pwring .18s linear infinite alternate}@keyframes pwring{from{translate:0 -1px}to{translate:0 1px}}' +
    '#pw .wp .halo{display:none}#pw .wp.mine .halo{display:inline}#pw .wp .nm{fill:#2a2238;font:700 11px system-ui,sans-serif;paint-order:stroke;stroke:#fffdf6;stroke-width:3px}' +
    '#pw .bod{transition:transform 4s ease-in-out;cursor:pointer}#pw .bod-float{animation:pwfloat 3s ease-in-out infinite alternate}@keyframes pwfloat{to{translate:0 -8px}}' +
    '#pw .ripple{fill:none;stroke:#f0a64a;stroke-width:3;animation:pwrip 2.4s ease-out forwards}@keyframes pwrip{from{r:2;opacity:1}to{r:70;opacity:0}}' +
    '#pw .lbl{fill:#5a4a3a;font:600 15px system-ui,sans-serif;paint-order:stroke;stroke:#fffdf6;stroke-width:4px}' +
    '#pw .leaflet-container{font:13px system-ui,sans-serif}' +
    '@media (max-width:560px){#pw .card{left:8px!important;right:8px;width:auto;top:auto!important;bottom:8px}#pw .note-foot{display:none}}' +
    '@media (prefers-reduced-motion:reduce){#pw *{animation:none!important;transition:none!important}}';

  var root, svg, layer, bubble, bbub, card, mapBox, streetBox, map = null, viewer = null, data = null, mine = null, poll = 0;
  var bubbleT = 0, bbT = 0, mode = "village", leafletReady = null, mlyReady = null, nodes = {}, bodNode = null, lastBod = "";
  var cam = { x: 300, y: 150, w: 1400, h: 1000 }, imageId = "", lookedId = "", lookTimer = 0;

  function build() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    root = document.createElement("div"); root.id = "pw"; root.hidden = true;
    root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Pebble village");
    root.innerHTML = '<header><h2>Pebble village</h2><span class="ct" id="pw-ct"></span>' +
      '<button type="button" id="pw-out">Go outside</button><button type="button" id="pw-close" aria-label="Close Pebble village">Close</button></header>' +
      '<div class="stage"><svg class="vil" role="img" aria-label="Pebble village, seen from above. Drag to look around."></svg>' +
      '<div class="zoom"><button type="button" id="pw-zi" aria-label="Zoom in">+</button><button type="button" id="pw-zo" aria-label="Zoom out">−</button>' +
      '<button type="button" class="me" id="pw-me">my Pebble</button></div>' +
      '<div class="map" hidden aria-label="The real world"></div>' +
      '<div class="street" hidden><div class="mly"></div><div class="tools"><button type="button" class="go" id="pw-see">what do you see?</button>' +
      '<button type="button" id="pw-back">back to the map</button></div><svg class="buddy" viewBox="-30 -56 60 64" aria-hidden="true"></svg></div>' +
      '<div class="card" id="pw-card" hidden></div><div class="bubble" id="pw-bub" aria-live="polite"></div><div class="bubble bod" id="pw-bbub" aria-live="polite"></div></div>' +
      '<form id="pw-form"><label for="pw-in" class="sr">Talk to your Pebble</label><input id="pw-in" type="text" maxlength="200" placeholder="pick a Pebble, then talk to it" autocomplete="off">' +
      '<button type="submit" class="go">Send</button></form>' +
      '<p class="note-foot">Pebbles are pretend pets made of code. They live here even when no one is watching. They remember topics and how chats felt, never your words. What you say can shape what Bodham explores.</p>';
    body.appendChild(root);
    svg = root.querySelector("svg.vil"); bubble = root.querySelector("#pw-bub"); bbub = root.querySelector("#pw-bbub");
    card = root.querySelector("#pw-card"); mapBox = root.querySelector(".map"); streetBox = root.querySelector(".street");
    root.querySelector("#pw-close").onclick = close;
    root.querySelector("#pw-out").onclick = function () { mode === "village" ? goOutside() : goHome(); };
    root.querySelector("#pw-zi").onclick = function () { zoom(0.75); };
    root.querySelector("#pw-zo").onclick = function () { zoom(1.33); };
    root.querySelector("#pw-me").onclick = function () { findMine(); };
    root.querySelector("#pw-see").onclick = function () { look(true); };
    root.querySelector("#pw-back").onclick = function () { streetBox.hidden = true; mode = "map"; clearInterval(lookTimer); say(null, "back to the big map!", 2000); };
    addEventListener("keydown", function (e) { if (e.key === "Escape" && !root.hidden) { if (!card.hidden) card.hidden = true; else close(); } });
    root.querySelector("#pw-form").addEventListener("submit", function (e) {
      e.preventDefault(); var inp = root.querySelector("#pw-in"), q = inp.value; inp.value = ""; if (!q.trim()) return;
      if (!mine) { say(null, "pick a Pebble first! tap one.", 2600); return; }
      say(mine, "...", 9000);
      P.talk(q, mode === "village" ? "world" : "outside").then(function (a) { if (a) say(mine, a, 5600); if (mode === "village") refresh(); });
    });
    panzoom();
  }

  // ---- the camera: drag to pan, wheel or pinch to zoom; a tap that didn't move is a click ----
  function setCam() {
    var r = svg.getBoundingClientRect(), aspect = (r.width || 1) / (r.height || 1);
    cam.h = cam.w / aspect;
    cam.w = Math.max(360, Math.min(WW + 400, cam.w)); cam.h = cam.w / aspect;
    cam.x = Math.max(-200, Math.min(WW + 200 - cam.w, cam.x)); cam.y = Math.max(-200, Math.min(WH + 200 - cam.h, cam.y));
    svg.setAttribute("viewBox", cam.x.toFixed(1) + " " + cam.y.toFixed(1) + " " + cam.w.toFixed(1) + " " + cam.h.toFixed(1));
  }
  function zoom(f, cx, cy) {
    var r = svg.getBoundingClientRect();
    cx = cx == null ? cam.x + cam.w / 2 : cx; cy = cy == null ? cam.y + cam.h / 2 : cy;
    var nw = Math.max(360, Math.min(WW + 400, cam.w * f)), k = nw / cam.w;
    cam.x = cx - (cx - cam.x) * k; cam.y = cy - (cy - cam.y) * k; cam.w = nw; setCam(); card.hidden = true;
  }
  function centre(x, y) { cam.x = x - cam.w / 2; cam.y = y - cam.h / 2; setCam(); }
  function panzoom() {
    var pts = {}, start = null, moved = 0, pinch = 0;
    svg.addEventListener("pointerdown", function (e) {
      pts[e.pointerId] = [e.clientX, e.clientY]; svg.setPointerCapture(e.pointerId);
      if (Object.keys(pts).length === 1) { start = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; moved = 0; }
      if (Object.keys(pts).length === 2) { var a = Object.values(pts); pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); moved = 99; }
    });
    svg.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pts), r = svg.getBoundingClientRect(), k = cam.w / r.width;
      if (ids.length === 2 && pinch) {
        var a = Object.values(pts), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), mx = (a[0][0] + a[1][0]) / 2, my = (a[0][1] + a[1][1]) / 2;
        zoom(pinch / d, cam.x + (mx - r.left) * k, cam.y + (my - r.top) * k); pinch = d; return;
      }
      if (!start) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      if (moved > 6) { svg.classList.add("drag"); cam.x = start.cx - dx * k; cam.y = start.cy - dy * k; setCam(); card.hidden = true; }
    });
    function up(e) {
      var was = pts[e.pointerId]; delete pts[e.pointerId]; svg.classList.remove("drag");
      if (Object.keys(pts).length < 2) pinch = 0;
      if (was && moved <= 6 && Object.keys(pts).length === 0 && e.type === "pointerup") tap(e);
      if (!Object.keys(pts).length) start = null;
    }
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    svg.addEventListener("wheel", function (e) {
      e.preventDefault(); var r = svg.getBoundingClientRect(), k = cam.w / r.width;
      zoom(e.deltaY > 0 ? 1.12 : 0.89, cam.x + (e.clientX - r.left) * k, cam.y + (e.clientY - r.top) * k);
    }, { passive: false });
    addEventListener("resize", function () { if (root && !root.hidden) setCam(); });
  }
  function toWorld(e) { var r = svg.getBoundingClientRect(), k = cam.w / r.width; return [cam.x + (e.clientX - r.left) * k, cam.y + (e.clientY - r.top) * k]; }
  function tap(e) {
    var t = document.elementFromPoint(e.clientX, e.clientY), g = t && t.closest && t.closest("g.wp");
    if (g) { show(+g.getAttribute("data-n")); return; }
    if (t && t.closest && t.closest("g.bod")) { bodSay(true); return; }
    card.hidden = true;
    var pt = toWorld(e); if (!mine) { say(null, "tap a Pebble to meet it!", 2000); return; }
    ripple(pt[0], pt[1]);
    var sx = P.session && P.session(); if (!sx) return;
    P.call("suggest", { id: sx.id, x: Math.round(pt[0]), y: Math.round(pt[1]) }).then(function (j) {
      if (j && j.say) say(mine, j.say, 2400);
      if (j && j.pebble) { merge(j.pebble); place(j.pebble); }
    }).catch(function () {});
  }

  function stage() { return root.querySelector(".stage").getBoundingClientRect(); }
  function say(n, t, ms) {
    var r = stage(), at = [r.width / 2 - 110, 80];
    if (mode === "street") at = [100, r.height - 96];
    else if (mode === "map" && map && P._ll) { var c = map.latLngToContainerPoint(P._ll); at = [c.x, c.y - 40]; }
    else if (n && nodes[n]) { var g = nodes[n].getBoundingClientRect(); at = [g.left - r.left + g.width / 2, g.top - r.top - 4]; }
    bubble.style.left = Math.max(6, Math.min(r.width - 260, at[0])) + "px"; bubble.style.top = Math.max(60, at[1]) + "px";
    bubble.textContent = t; bubble.classList.add("on"); clearTimeout(bubbleT);
    bubbleT = setTimeout(function () { bubble.classList.remove("on"); }, ms || 3000);
  }
  function bodSay(force) {
    if (!data || !data.bodham || !bodNode || mode !== "village") return;
    var b = data.bodham, txt = b.doing === "napping" ? "zzz... (Bodham is napping in his tower)" : "Bodham is " + b.doing;
    if (!force && txt === lastBod) return;
    lastBod = txt;
    var g = bodNode.getBoundingClientRect(), r = stage();
    bbub.style.left = (g.left - r.left + g.width / 2) + "px"; bbub.style.top = Math.max(60, g.top - r.top) + "px";
    bbub.textContent = txt; bbub.classList.add("on"); clearTimeout(bbT);
    bbT = setTimeout(function () { bbub.classList.remove("on"); }, 4500);
  }
  function ripple(x, y) { var c = document.createElementNS(NS, "circle"); c.setAttribute("class", "ripple"); c.setAttribute("cx", x); c.setAttribute("cy", y);
    c.setAttribute("r", 2); svg.appendChild(c); setTimeout(function () { c.remove(); }, 2500); }

  // ---- the village, top-down and cute ----
  function scenery() {
    var r = rng(77), out = '<rect x="-400" y="-400" width="' + (WW + 800) + '" height="' + (WH + 800) + '" fill="#bfe3a4"/>' +
      '<rect x="40" y="60" width="' + (WW - 80) + '" height="' + (WH - 80) + '" rx="80" fill="#cdeeb0"/>';
    for (var i = 0; i < 260; i++) out += '<path d="M' + (r() * WW).toFixed(0) + ' ' + (r() * WH).toFixed(0) + 'l3 -7 l3 7" fill="none" stroke="#9fd17f" stroke-width="2" stroke-linecap="round"/>';
    var c = PLACES.tower;   // sandy paths from the tower to everything
    Object.keys(PLACES).forEach(function (k) { if (k === "tower") return; var p = PLACES[k], mx = (c[0] + p[0]) / 2 + (r() - .5) * 160, my = (c[1] + p[1]) / 2 + (r() - .5) * 120;
      out += '<path d="M' + c[0] + ' ' + c[1] + ' Q' + mx.toFixed(0) + ' ' + my.toFixed(0) + ' ' + p[0] + ' ' + p[1] + '" fill="none" stroke="#efe0b6" stroke-width="30" stroke-linecap="round"/>'; });
    HOUSES.forEach(function (h) { var k = PLACES.tower, near = Object.keys(PLACES).map(function (q) { return PLACES[q]; }).sort(function (a, b) {
      return Math.hypot(a[0] - h[0], a[1] - h[1]) - Math.hypot(b[0] - h[0], b[1] - h[1]); })[0] || k;
      out += '<path d="M' + h[0] + ' ' + (h[1] + 30) + ' L' + near[0] + ' ' + near[1] + '" fill="none" stroke="#efe0b6" stroke-width="16" stroke-linecap="round"/>'; });
    // the pond
    var pd = PLACES.pond;
    out += '<ellipse cx="' + pd[0] + '" cy="' + pd[1] + '" rx="150" ry="95" fill="#7cc6ee"/><ellipse cx="' + pd[0] + '" cy="' + pd[1] + '" rx="132" ry="80" fill="#94d4f4"/>' +
      '<circle cx="' + (pd[0] - 60) + '" cy="' + (pd[1] - 20) + '" r="14" fill="#6cc07a"/><circle cx="' + (pd[0] + 40) + '" cy="' + (pd[1] + 26) + '" r="11" fill="#6cc07a"/>' +
      '<circle cx="' + (pd[0] + 42) + '" cy="' + (pd[1] + 22) + '" r="4" fill="#ff8fc6"/><path d="M' + (pd[0] - 20) + ' ' + (pd[1] - 40) + ' q10 -6 20 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
    // the garden: flower beds
    var gd = PLACES.garden;
    out += '<rect x="' + (gd[0] - 110) + '" y="' + (gd[1] - 70) + '" width="220" height="140" rx="30" fill="#a7d98a"/>';
    for (var f = 0; f < 40; f++) { var fx = gd[0] - 95 + r() * 190, fy = gd[1] - 55 + r() * 110, fc = CRAYON[Math.floor(r() * CRAYON.length)];
      out += '<circle cx="' + fx.toFixed(0) + '" cy="' + fy.toFixed(0) + '" r="5" fill="' + fc + '"/><circle cx="' + fx.toFixed(0) + '" cy="' + fy.toFixed(0) + '" r="2" fill="#fffdf6"/>'; }
    // the hill with a telescope
    var hl = PLACES.hill;
    out += '<ellipse cx="' + hl[0] + '" cy="' + hl[1] + '" rx="150" ry="110" fill="#b2dc95"/><ellipse cx="' + hl[0] + '" cy="' + hl[1] + '" rx="100" ry="72" fill="#c3e6a6"/>' +
      '<ellipse cx="' + hl[0] + '" cy="' + hl[1] + '" rx="50" ry="36" fill="#d2eebb"/><rect x="' + (hl[0] - 6) + '" y="' + (hl[1] - 30) + '" width="40" height="12" rx="6" fill="#7a6248" transform="rotate(-25 ' + hl[0] + ' ' + hl[1] + ')"/>';
    // trees, kept off the paths and places
    for (var t = 0; t < 90; t++) {
      var tx = 60 + r() * (WW - 120), ty = 80 + r() * (WH - 140), ok = true;
      Object.keys(PLACES).forEach(function (k) { var p = PLACES[k]; if (Math.hypot(p[0] - tx, (p[1] - ty) * 1.2) < 190) ok = false; });
      HOUSES.forEach(function (h) { if (Math.hypot(h[0] - tx, h[1] - ty) < 110) ok = false; });
      if (!ok) continue;
      var tr = 22 + r() * 16;
      out += '<circle cx="' + (tx + 5).toFixed(0) + '" cy="' + (ty + 7).toFixed(0) + '" r="' + tr.toFixed(0) + '" fill="#000" opacity=".08"/>' +
        '<circle cx="' + tx.toFixed(0) + '" cy="' + ty.toFixed(0) + '" r="' + tr.toFixed(0) + '" fill="' + (r() < 0.5 ? "#72b85c" : "#82c46a") + '"/>' +
        '<circle cx="' + (tx - tr / 3).toFixed(0) + '" cy="' + (ty - tr / 3).toFixed(0) + '" r="' + (tr / 2.6).toFixed(0) + '" fill="#98d47e"/>';
      if (r() < 0.25) out += '<circle cx="' + (tx + tr / 3).toFixed(0) + '" cy="' + (ty).toFixed(0) + '" r="3.5" fill="#e84f4f"/>';
    }
    // houses: one for each Pebble, roofs seen from above
    HOUSES.forEach(function (h, i) {
      var c2 = ROOFS[i % ROOFS.length];
      out += '<g transform="translate(' + h[0] + ' ' + h[1] + ')"><rect x="-42" y="-34" width="88" height="74" rx="8" fill="#000" opacity=".1"/>' +
        '<rect x="-46" y="-38" width="88" height="72" rx="8" fill="' + c2 + '"/><path d="M-46 -2 H42" stroke="#fffdf6" stroke-opacity=".55" stroke-width="3"/>' +
        '<rect x="-12" y="34" width="20" height="10" rx="3" fill="#a77a52"/><rect x="18" y="-30" width="12" height="12" rx="2" fill="#7a6248"/>' +
        '<text class="lbl" x="-2" y="60" text-anchor="middle" font-size="13">house ' + (i + 1) + "</text></g>";
    });
    function bld(k, col, art, label) { var p = PLACES[k]; return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><rect x="-66" y="-50" width="140" height="104" rx="14" fill="#000" opacity=".1"/>' +
      '<rect x="-70" y="-54" width="140" height="104" rx="14" fill="' + col + '"/>' + art + '<text class="lbl" x="0" y="76" text-anchor="middle">' + label + "</text></g>"; }
    out += bld("library", "#c9a27a", '<rect x="-46" y="-34" width="92" height="64" rx="6" fill="#fffdf6"/><rect x="-36" y="-26" width="12" height="48" fill="#f0a64a"/><rect x="-20" y="-26" width="12" height="48" fill="#9b8cf8"/>' +
      '<rect x="-4" y="-26" width="12" height="48" fill="#4f9df0"/><rect x="12" y="-26" width="12" height="48" fill="#5cc08a"/><rect x="28" y="-20" width="10" height="42" fill="#e84f4f" transform="rotate(12 33 0)"/>', "library");
    out += bld("studio", "#f6c9da", '<rect x="-44" y="-36" width="88" height="62" rx="4" fill="#fffdf6"/>' + '<g transform="translate(-30 -34) scale(.95)">' + doodleInner(4242) + "</g>", "art studio");
    out += bld("workshop", "#9fb3c8", '<circle cx="-18" cy="-4" r="22" fill="none" stroke="#f2d24b" stroke-width="9" stroke-dasharray="9 6"/><circle cx="26" cy="10" r="14" fill="none" stroke="#fffdf6" stroke-width="7" stroke-dasharray="7 5"/>', "workshop");
    out += bld("market", "#ffe3b0", '<g>' + [-48, -16, 16, 48].map(function (x, i) { return '<rect x="' + (x - 14) + '" y="-40" width="28" height="22" fill="' + ["#e84f4f", "#4f9df0", "#5cc08a", "#f0a64a"][i] + '"/><rect x="' + (x - 14) + '" y="-40" width="28" height="22" fill="url(#pw-stripe)"/>' +
      '<circle cx="' + x + '" cy="2" r="9" fill="' + ["#f2d24b", "#ff8fc6", "#e84f4f", "#9b8cf8"][i] + '"/>'; }).join("") + "</g>", "market");
    out += bld("school", "#f2d24b", '<rect x="-40" y="-34" width="80" height="58" rx="6" fill="#fffdf6"/><path d="M-30 -20 h60 M-30 -6 h44 M-30 8 h52" stroke="#4f9df0" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M54 -54 v-34" stroke="#7a6248" stroke-width="3"/><path d="M54 -88 l22 7 l-22 7z" fill="#e84f4f"/>', "school");
    out += '<text class="lbl" x="' + PLACES.pond[0] + '" y="' + (PLACES.pond[1] + 120) + '" text-anchor="middle">pond</text>' +
      '<text class="lbl" x="' + PLACES.garden[0] + '" y="' + (PLACES.garden[1] + 96) + '" text-anchor="middle">garden</text>' +
      '<text class="lbl" x="' + PLACES.hill[0] + '" y="' + (PLACES.hill[1] + 136) + '" text-anchor="middle">lookout hill</text>';
    // Bodham's tower
    var tw = PLACES.tower;
    out += '<g transform="translate(' + tw[0] + ' ' + tw[1] + ')"><circle r="86" fill="#000" opacity=".1" cx="6" cy="8"/><circle r="86" fill="#d9cfe8"/><circle r="70" fill="#ece5f5"/>' +
      '<circle r="70" fill="none" stroke="#b9acd3" stroke-width="3" stroke-dasharray="10 8"/><text class="lbl" y="112" text-anchor="middle">Bodham\'s tower</text></g>';
    svg.innerHTML = '<defs><pattern id="pw-stripe" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="8" fill="#fffdf6" opacity=".55"/></pattern></defs>' + out +
      '<g class="bod" transform="translate(' + tw[0] + ' ' + (tw[1] - 10) + ')" role="button" tabindex="0" aria-label="Bodham">' + BODHAM + "</g><g id=\"pw-peb\"></g>";
    layer = svg.querySelector("#pw-peb"); bodNode = svg.querySelector("g.bod"); nodes = {};
  }
  function moodWord(m) { return { happy: "happy", sad: "a little sad", playful: "playful", curious: "curious", calm: "calm", sleepy: "sleepy", lonely: "lonely" }[m] || m; }
  function placeWord(k) { return { library: "a bookworm", studio: "an artist", workshop: "a builder", pond: "a pond splasher", garden: "a garden kid",
    market: "a snack hunter", school: "a little teacher", hill: "a stargazer" }[k] || k; }
  function merge(p) { if (!data) return; for (var i = 0; i < data.pebbles.length; i++) if (data.pebbles[i].n === p.n) data.pebbles[i] = p; }
  function place(p) {
    var g = nodes[p.n], fresh = !g;
    if (fresh) {
      g = document.createElementNS(NS, "g"); g.setAttribute("data-n", p.n); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
      layer.appendChild(g); nodes[p.n] = g;
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(p.n); } });
    }
    var doing = String(p.doing || ""), cls = "wp" + (doing.indexOf("calling") === 0 ? " calling" : "") + (/napping/.test(doing) ? " napping" : "") + (mine === p.n ? " mine" : "");
    var xy = p.x + "," + p.y;
    if (!fresh && g.getAttribute("data-xy") !== xy) { cls += " walking"; setTimeout(function () { g.classList.remove("walking"); }, 3300); }
    g.setAttribute("class", cls); g.setAttribute("data-xy", xy);
    g.setAttribute("aria-label", "Pebble " + p.n + ", " + (p.title || "") + ", " + moodWord(p.mood) + ", " + doing);
    g.innerHTML = '<circle class="halo" cx="0" cy="-17" r="28" fill="none" stroke="#f0a64a" stroke-width="3" stroke-dasharray="5 4"/>' +
      '<g transform="scale(1.35)">' + pebbleSvg(p.face) + '</g><text class="nm" x="0" y="20" text-anchor="middle">' + p.n + "</text>";
    g.setAttribute("transform", "translate(" + p.x + " " + p.y + ")");
  }
  function draw() {
    if (!data) return;
    data.pebbles.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (p) { place(p); layer.appendChild(nodes[p.n]); });
    var b = data.bodham || {}, at = PLACES[b.place] || PLACES.tower;
    bodNode.setAttribute("transform", "translate(" + at[0] + " " + (at[1] - (b.place === "tower" ? 10 : 110)) + ")");
    var playing = data.pebbles.reduce(function (s, p) { return s + (p.playing || 0); }, 0);
    root.querySelector("#pw-ct").textContent = data.count + " Pebbles" + (playing ? " · " + playing + " playing with visitors" : "");
    setTimeout(function () { bodSay(false); }, 900);
  }
  function show(n) {
    var p = ((data && data.pebbles) || []).filter(function (q) { return q.n === n; })[0]; if (!p) return;
    var tops = (p.topics || []).map(function (t) { return '<span class="tag">' + esc(t.topic) + " · " + esc(t.feeling) + "</span>"; }).join("") ||
      '<span class="m">nothing yet. be its first friend!</span>';
    var doods = (p.doodles || []).map(function (s) { return doodle(s, 52); }).join("");
    var poem = p.note ? '<div class="poem">' + esc(p.note.text) + "</div>" : "";
    card.innerHTML = '<button type="button" class="x" aria-label="Close">×</button><h3>Pebble ' + p.n + '</h3><div class="t">' + esc(p.title || "") +
      (p.growing ? ' <span class="m">· becoming ' + esc(placeWord(p.growing)) + "</span>" : "") + "</div>" +
      '<div class="m">' + esc(moodWord(p.mood)) + " · " + esc(p.doing) + (p.playing ? " · with " + p.playing + (p.playing === 1 ? " visitor" : " visitors") : "") + "</div>" +
      '<div style="margin-top:6px">remembers: ' + tops + "</div>" + (doods ? '<div class="row">' + doods + "</div>" : "") + poem +
      '<button type="button" class="go" id="pw-pick">' + (mine === n ? "This is your Pebble" : "Play with Pebble " + n) + "</button>";
    var g = nodes[n] && nodes[n].getBoundingClientRect(), r = stage();
    card.style.left = Math.max(8, Math.min(r.width - 278, (g ? g.left - r.left : r.width / 2) + 40)) + "px";
    card.style.top = Math.max(8, Math.min(r.height - 340, (g ? g.top - r.top : 100) - 120)) + "px";
    card.hidden = false;
    card.querySelector(".x").onclick = function () { card.hidden = true; };
    card.querySelector("#pw-pick").onclick = function () {
      if (mine === n) { card.hidden = true; return; }
      (P.choose ? P.choose(n) : Promise.resolve(null)).then(function (j) {
        if (!j || !j.n) throw new Error("no");
        mine = n; card.hidden = true; merge(j); draw();
        root.querySelector("#pw-in").placeholder = "talk to Pebble " + n;
        say(n, pick(["yay! you picked me!", "best friends now. that's the rule.", "i'll follow you everywhere!"]), 3200);
      }).catch(function () { say(null, "the village is sleepy right now. try again soon!", 3000); });
    };
  }
  function findMine() {
    var p = mine && data && data.pebbles.filter(function (q) { return q.n === mine; })[0];
    if (p) { centre(p.x, p.y - 20); say(mine, "here i am!", 1800); } else say(null, "tap a Pebble and pick a friend!", 2400);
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
    var r = svg.getBoundingClientRect(); cam.w = r.width < 600 ? 760 : 1400; setCam(); centre(PLACES.tower[0], PLACES.tower[1]);
    return refresh().then(function () {
      if (!data) { say(null, "the village is sleepy right now. come back soon!", 4000); return; }
      if (mine) findMine();
      setTimeout(function () {
        if (mine) say(mine, "you came back! i go wherever i like, but you can point.", 4500);
        else say(null, "twelve Pebbles live here, each a bit different. tap one to meet it!", 4800);
      }, 600);
    });
  }

  // ---- outside: the real world map, then street view where your Pebble looks around ----
  function loadLeaflet() {
    if (leafletReady) return leafletReady;
    leafletReady = new Promise(function (ok, no) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = UP + "vendor/leaflet.css"; document.head.appendChild(l);
      var s = document.createElement("script"); s.src = UP + "vendor/leaflet.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
    return leafletReady;
  }
  function loadMly() {
    if (mlyReady) return mlyReady;
    mlyReady = new Promise(function (ok, no) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = UP + "vendor/mapillary.css"; document.head.appendChild(l);
      var s = document.createElement("script"); s.src = UP + "vendor/mapillary.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
    return mlyReady;
  }
  function goOutside() {
    if (!mine) { say(null, "pick a Pebble first, then it can take you outside!", 3000); return; }
    mode = "map"; svg.style.display = "none"; root.querySelector(".zoom").style.display = "none"; mapBox.hidden = false; card.hidden = true;
    bbub.classList.remove("on"); root.querySelector("#pw-out").textContent = "Go home";
    loadLeaflet().then(function () {
      if (!map) {
        map = L.map(mapBox, { worldCopyJump: true }).setView([20, 10], 2);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · street pictures &copy; Mapillary' }).addTo(map);
        ((data && data.outside) || []).forEach(function (o) {
          L.circleMarker([o.lat, o.lon], { radius: 5, color: "#7b5cd6", weight: 1, fillColor: "#9b8cf8", fillOpacity: 0.7 })
            .bindTooltip("Pebble " + esc(o.n) + " was here").addTo(map);
        });
        var mk = null;
        map.on("click", function (e) {
          P._ll = e.latlng;
          var icon = L.divIcon({ html: '<svg viewBox="-26 -52 52 58" width="44" height="48">' + pebbleSvg("idle") + "</svg>", className: "", iconSize: [44, 48], iconAnchor: [22, 44] });
          if (mk) mk.setLatLng(e.latlng); else mk = L.marker(e.latlng, { icon: icon, keyboard: false }).addTo(map);
          var sx = P.session && P.session();
          if (sx) P.call("ripple", { id: sx.id, lat: +e.latlng.lat.toFixed(1), lon: +e.latlng.lng.toFixed(1) }).catch(function () {});
          street(e.latlng);
        });
      }
      setTimeout(function () { map.invalidateSize(); }, 50);
      say(mine, "we're outside! tap a street, zoomed in, and i'll walk there.", 3800);
    }).catch(function () { say(mine, "the outside is stuck. let's go home.", 3000); });
  }
  function nearest(ll, d) {
    var tok = data && data.mapillary;
    return fetch("https://graph.mapillary.com/images?access_token=" + encodeURIComponent(tok) + "&fields=id&limit=1&bbox=" +
      [ll.lng - d, ll.lat - d, ll.lng + d, ll.lat + d].map(function (v) { return v.toFixed(5); }).join(","))
      .then(function (r) { return r.json(); }).then(function (j) { return j && j.data && j.data[0] && j.data[0].id; });
  }
  function street(ll) {
    if (!data || !data.mapillary) { say(mine, "ooh! i wish i could see the street here. (street view needs a Mapillary key)", 4200); return; }
    if (map.getZoom() < 13) { say(mine, "zoom in more! i'm too small to see the streets.", 3000); return; }
    say(mine, "looking for a street...", 4000);
    nearest(ll, 0.0015).then(function (id) { return id || nearest(ll, 0.006); }).then(function (id) {
      if (!id) { say(mine, "no street pictures here. try a big town!", 3000); return; }
      return loadMly().then(function () {
        mode = "street"; streetBox.hidden = false;
        streetBox.querySelector(".buddy").innerHTML = pebbleSvg("wow");
        if (!viewer) {
          viewer = new mapillary.Viewer({ accessToken: data.mapillary, container: streetBox.querySelector(".mly"), imageId: String(id) });
          viewer.on("image", function (ev) { imageId = String((ev.image && ev.image.id) || ""); });
        } else viewer.moveTo(String(id)).catch(function () {});
        imageId = String(id);
        say(mine, "we're on the street! walk with the arrows. ask me what i see!", 4200);
        clearInterval(lookTimer);
        var every = (data.look_every || 0) * 1000;
        if (every) lookTimer = setInterval(function () { if (mode === "street" && imageId !== lookedId) look(false); }, every);
      });
    }).catch(function () { say(mine, "the street pictures are stuck. let's try somewhere else.", 3000); });
  }
  function look(asked) {
    var sx = P.session && P.session(); if (!sx || !imageId) return;
    if (asked) say(mine, "hmm, let me look...", 6000);
    lookedId = imageId;
    P.call("look", { id: sx.id, image: imageId, asked: !!asked }).then(function (j) {
      if (!j || j.wait) { if (asked) say(mine, "wait, my eyes are still blinking!", 1800); return; }
      if (j.ended && P.hello) { P.hello(); return; }
      if (j.reply) { say(mine, j.reply, 6500); streetBox.querySelector(".buddy").innerHTML = pebbleSvg(j.mood === "sleepy" ? "sleepy" : j.mood === "confused" ? "idle" : "wow"); }
    }).catch(function () { if (asked) say(mine, "i blinked and missed it!", 2000); });
  }
  function goHome() {
    mode = "village"; clearInterval(lookTimer); mapBox.hidden = true; streetBox.hidden = true; svg.style.display = ""; root.querySelector(".zoom").style.display = "";
    root.querySelector("#pw-out").textContent = "Go outside"; say(mine, "home sweet home.", 2000);
  }

  var lastFocus = null;
  function open() {
    if (!root) { build(); scenery(); }
    lastFocus = document.activeElement; root.hidden = false; document.documentElement.style.overflow = "hidden";
    root.querySelector("#pw-close").focus();
    load();
    clearInterval(poll); poll = setInterval(function () { if (!root.hidden && mode === "village") refresh(); }, 15000);   // the village goes on
  }
  function close() { root.hidden = true; clearInterval(poll); clearInterval(lookTimer); document.documentElement.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  window.PebbleWorld = { open: open, close: close, doodle: doodle };
})();
