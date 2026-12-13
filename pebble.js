/* Pebble, the site's pet (Sarath, 13 Dec 2026; notes/PEBBLE.md, character from docs/pebble/preview.html).
   A cheeky little ripple of Bodham that waddles after your pointer, comments on each page, gets mesmerised by art,
   confused by heavy text, ticklish when clicked, needy when ignored and sleepy when left alone.
   Everything runs in the visitor's browser. Nothing is sent anywhere and no model is called (phase 1). */
(function () {
  "use strict";
  var Pebble = {};
  if (window.self !== window.top || window.__pebble) return;   // never inside an embedded artwork
  window.__pebble = true;
  var body = document.body, kind = body.getAttribute("data-kind") || "page";
  var KEY = "pebble_v1", store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { store = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  var calmMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var touch = window.matchMedia && matchMedia("(hover: none)").matches;

  var SVG = '<svg viewBox="0 0 120 120" aria-hidden="true">' +
    '<ellipse class="b-foot footL" cx="44" cy="109" rx="13" ry="6.5"/><ellipse class="b-foot footR" cx="76" cy="109" rx="13" ry="6.5"/>' +
    '<g class="bodyg"><g class="ant"><path d="M60 31 Q61 20 67 13" fill="none" stroke="#3d86e0" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="68" cy="11" r="6.5" fill="#9b8cf8"/></g>' +
    '<ellipse class="b-body" cx="60" cy="68" rx="46" ry="40"/><ellipse class="b-belly" cx="60" cy="81" rx="29" ry="19"/>' +
    '<g class="arm"><ellipse cx="112" cy="74" rx="15" ry="6" fill="#3d86e0"/></g>' +
    '<path class="belly-fx" d="M48 84 q6 -6 12 0 t12 0"/>' +
    '<g class="eyes"><g class="eye eL"><circle class="b-dark" cx="44" cy="60" r="8"/><circle cx="46.6" cy="57.4" r="2.6" fill="#fff"/></g>' +
    '<g class="eye eR"><circle class="b-dark" cx="76" cy="60" r="8"/><circle cx="78.6" cy="57.4" r="2.6" fill="#fff"/></g>' +
    '<path class="fx-star" d="M44 52 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z"/>' +
    '<path class="fx-star" d="M76 52 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z"/></g>' +
    '<g class="lid-happy"><path class="b-line" d="M36 62 Q44 53 52 62"/><path class="b-line" d="M68 62 Q76 53 84 62"/></g>' +
    '<g class="lid-sleep"><path class="b-line" d="M36 59 Q44 66 52 59"/><path class="b-line" d="M68 59 Q76 66 84 59"/></g>' +
    '<circle cx="29" cy="75" r="7" fill="#f0a64a" opacity=".85"/><circle cx="91" cy="75" r="7" fill="#f0a64a" opacity=".85"/>' +
    '<path class="b-line m-smile" d="M52 76 Q60 84 68 76"/><ellipse class="b-dark m-open" cx="60" cy="79" rx="8" ry="6.5"/>' +
    '<circle class="b-dark m-o" cx="60" cy="79" r="4.6"/><path class="b-line m-pout" d="M53 81 Q60 74 67 81"/>' +
    '<path class="b-line m-wavy" d="M51 78 q4.5 -5 9 0 t9 0"/><path class="b-line m-flat" d="M53 79 L67 77"/></g>' +
    '<g class="phone"><rect x="92" y="44" width="13" height="22" rx="3" fill="#1b1622"/><rect x="94.5" y="47.5" width="8" height="12" rx="1.5" fill="#9b8cf8"/>' +
    '<ellipse cx="96" cy="66" rx="7" ry="5" fill="#3d86e0"/></g><text class="fx-ring" x="104" y="40">ring!</text>' +
    '<text class="fx-q" x="100" y="22">?</text><text class="fx-z" x="98" y="28">z</text>' +
    '<text class="fx-z z2" x="98" y="28">z</text><text class="fx-z z3" x="98" y="28">Z</text></svg>';

  // What Pebble says. Cheeky kid, lowercase, short. One line per page kind is picked on arrival.
  var ARRIVE = {
    home: ["ooh, home! this is where Bodham keeps his brain.", "you came back! or... is this your first time? hi!", "everything here is made by Bodham. i'm made by Bodham too. sort of."],
    thoughts: ["so many thoughts. Bodham thinks a LOT.", "pick one! pick the weirdest one!"],
    thought: ["Bodham wondered about this. i wonder about snacks.", "big words ahead. hold my hand.", "this one has sources. very serious."],
    topics: ["it's a map of everything Bodham knows. i know three things.", "all the dots are connected. like a spider web. but nicer."],
    art: ["the art room! my favourite!", "Bodham made all of these. i made a smudge once."],
    artwork: ["shhh. i'm looking at art.", "i want to live in this one."],
    writing: ["poems! i like the short ones.", "words that rhyme sometimes. and sometimes not."],
    poem: ["read it out loud. i'll listen.", "this one feels like a song."],
    inventions: ["inventions! some are real and some are dreams.", "what if we invented a snack machine?"],
    invention: ["Bodham designed this. i would add buttons. lots of buttons.", "is this a real thing? can i press it?"],
    creations: ["everything Bodham ever made lives here.", "art, poems, inventions. it's like a toy box."],
    diary: ["Bodham's diary! don't tell him we're reading it.", "it's okay. he wants us to read it."],
    about: ["this is the part where Bodham explains himself.", "Sarath Manoj made Bodham. Bodham sort of made me."],
    store: ["a shop! do they sell pebbles?"],
    live: ["you can talk to Bodham for real here."],
    xyz: ["the lab! things might go boom. (they won't.)"],
    page: ["ooh. a new place!"]
  };
  var L = {
    first: "hi! i'm a Pebble, a pretend pet made of code. i follow you around. click me!",
    back: ["you're back!! i missed you. it was forever.", "hi again! did you bring snacks?"],
    tickle: ["hehehe stop!!", "eeek! that tickles!", "nooo not the belly!", "again again!"],
    surrender: "ok ok i surrender!!",
    wow: ["woooow.", "so shiny i forgot my name.", "can i live in this one?", "my eyes went sparkly."],
    confused: ["so many words. my head is a pebble.", "i understood the dots.", "is \"therefore\" a dinosaur?", "this is a grown-up paragraph."],
    needy: ["hey. hey. look at me.", "you forgot me. it was forever.", "are we still friends?"],
    curious: ["what's down there? scroll scroll!", "i wonder what Bodham is thinking right now.", "let's find something weird."],
    play: "play with me? pleeease?",
    point: "over there! come on!",
    noplay: "one day there'll be a whole world to play in. soon!",
    sleep: "yaaawn... just resting my eyes.",
    wake: ["five more minutes...", "i wasn't sleeping. i was thinking."],
    nap: "okay. i'll nap. click the button to wake me.",
    wakeBtn: "i'm awake! where are we going?"
  };
  var SKEY = "pebble_session";
  function session() { try { return JSON.parse(sessionStorage.getItem(SKEY) || "null"); } catch (e) { return null; } }
  function keep(sx) { try { sessionStorage.setItem(SKEY, JSON.stringify(sx)); } catch (e) {} }
  function call(path, data) {
    if (!API) return Promise.reject(new Error("offline"));
    return fetch(API + "/api/pebble/" + path, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data || {}) }).then(function (r) { return r.json(); });
  }
  function hello() {
    var sx = session();
    if (sx && sx.id) return Promise.resolve(sx);
    return call("hello", { n: store.chosen || null }).then(function (j) {
      if (j && j.id) { keep(j); store.chosen = j.n; save(); }
      return j;
    });
  }
  var OFF = [["hi", "hi hi! i'm Pebble. what's your name?"], ["hello", "hi hi! i'm Pebble. what's your name?"],
    ["who", "i'm Pebble! a pretend pet made of code. Bodham is the big ripple. i'm a little one."],
    ["bodham", "Bodham thinks big thoughts. i think about snacks and you."], ["play", "yes yes! to Pebble world!"],
    ["love", "eee. my cheeks went more orange."]];
  var OFFD = ["ooh. why?", "and then what happened?", "i don't know that word. is it tasty?"], offi = 0;
  function offline(q) {
    q = q.toLowerCase(); for (var i = 0; i < OFF.length; i++) if (q.indexOf(OFF[i][0]) > -1) return OFF[i][1];
    return OFFD[offi++ % OFFD.length];
  }
  // talk to your Pebble: from the box on any page, or from inside Pebble world
  function talk(text, where, retried, again) {
    text = String(text || "").trim().slice(0, 200);
    if (!text) return Promise.resolve("");
    stir(); if (mode === "sleepy") setMode("idle");
    var asked = again || pendingAsk; pendingAsk = "";
    return hello().then(function (sx) {
      return call("talk", { id: sx.id, text: text, page: kind, where: where || "page", asked: asked });
    }).then(function (j) {
      if (j && j.ended && !retried) {   // the server forgot us (a restart): say hello again and ask once more
        try { sessionStorage.removeItem(SKEY); } catch (e) {}
        return talk(text, where, true, asked);
      }
      if (j && j.mood === "play") play(); else if (j && j.mood && j.mood !== "idle") setMode(j.mood, 2400);
      return (j && j.reply) || offline(text);
    }).catch(function () { return offline(text); });
  }
  // Pebble phones Bodham now and then, even while it follows you; Bodham answers with what it should do
  var pendingAsk = "", nextCall = performance.now() + 70000 + Math.random() * 40000;
  function callBodham(force) {
    if (!API || store.nap || (!force && (mode !== "idle" && mode !== "walk"))) return Promise.resolve(null);
    setMode("calling", 2600, "ring ring... calling Bodham!");
    return Promise.all([call("bodham", {}), new Promise(function (r) { setTimeout(r, 2600); })]).then(function (v) {
      var b = v[0] || {}, o = b.order || {};
      if (o.type === "ask" && o.topic) pendingAsk = o.topic;
      speak((b.doing ? "Bodham is " + b.doing + ". " : "") + (o.say || ""), 5200);
      if (o.type === "go" && Math.random() < 0.6) setTimeout(play, 5400);
      return b;
    }).catch(function () { setMode("idle"); return null; });
  }
  function openWorld() {
    stir();
    if (window.PebbleWorld) return window.PebbleWorld.open();
    var sc = document.createElement("script"); sc.src = UP + "pebble-world.js";
    sc.onload = function () { if (window.PebbleWorld) window.PebbleWorld.open(); };
    document.head.appendChild(sc);
  }
  function pick(a) { return typeof a === "string" ? a : a[Math.floor(Math.random() * a.length)]; }

  var API = (body.getAttribute("data-api") || "").replace(/\/$/, ""), UP = body.getAttribute("data-up") || "";
  var bar = document.createElement("form");
  bar.className = "pebble-bar"; bar.setAttribute("aria-label", "Talk to Pebble");
  bar.innerHTML = '<label for="pebble-in" class="sr">Say something to Pebble</label>' +
    '<input id="pebble-in" type="text" maxlength="200" placeholder="talk to Pebble" autocomplete="off">';
  var nap = document.createElement("button");
  nap.type = "button"; nap.className = "pebble-nap";
  bar.appendChild(nap);
  var el = document.createElement("div");
  el.id = "pebble"; el.className = "idle";
  el.innerHTML = '<div class="pb-flip" role="button" tabindex="0" aria-label="Pebble, the site\'s pet. Click to tickle.">' + SVG +
    '</div><div class="pb-say" aria-live="polite"></div>';
  body.appendChild(el); body.appendChild(bar);
  if (!document.getElementById("pebble-world")) {   // the home page has a world box; other pages get a small button
    var fab = document.createElement("button");
    fab.type = "button"; fab.className = "world-fab"; fab.id = "pebble-world";
    fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#24364d"/>' +
      '<circle cx="12" cy="12" r="3" fill="#f0a64a"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#f0a64a" stroke-opacity=".5" stroke-width="1.5"/></svg>Pebble world';
    fab.setAttribute("aria-label", "Play: open Pebble world");
    body.appendChild(fab);
  }
  document.getElementById("pebble-world").addEventListener("click", function () { openWorld(); });
  var flip = el.querySelector(".pb-flip"), say = el.querySelector(".pb-say"), svg = el.querySelector("svg");

  var W = innerWidth, H = innerHeight;
  var x = touch ? W - 60 : 70, y = H - 52, tx = x, ty = y, face = 1, mode = "idle", until = 0;
  var px = x, py = y - 60, lastMove = performance.now(), last = performance.now();
  var tickles = 0, lastTickle = 0, sayT = 0, cool = 0, needyDone = false, curiousDone = false, hoverEl = null;
  // tiny needs, 0 met to 1 pressing: social rises when ignored, rest rises with time, curiosity with sameness
  var needs = { social: 0, rest: 0, curiosity: 0 };

  function speak(t, ms) {
    say.textContent = t; say.classList.add("on");
    clearTimeout(sayT); sayT = setTimeout(function () { say.classList.remove("on"); }, ms || 2800);
  }
  function setMode(m, ms, text) {
    mode = m; until = ms ? performance.now() + ms : 0; el.className = m + edge();
    if (m !== "point") document.querySelectorAll(".pebble-call").forEach(function (n) { n.classList.remove("pebble-call"); });
    if (text) speak(text, ms || 3000);
  }
  function edge() { return x < 120 ? " edge-l" : x > W - 120 ? " edge-r" : ""; }
  function calm() { if (mode !== "idle" && mode !== "walk") setMode("idle"); }
  function stir() { lastMove = performance.now(); needs.social = Math.max(0, needs.social - 0.4); needyDone = false; }

  function aim(cx, cy) {
    px = cx; py = cy;
    var ox = cx < W - 120 ? 46 : -46;   // stand beside the pointer, never under it
    tx = Math.max(40, Math.min(W - 40, cx + ox));
    ty = Math.max(130, Math.min(H - 52, cy + 44));   // stay above the nap button
  }
  function onMove(e) {
    if (store.nap) return;
    aim(e.clientX, e.clientY); stir();
    if (mode === "needy") calm();
    react(e.target);
  }
  if (!calmMotion) {
    addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || e.pointerType === "pen") onMove(e); }, { passive: true });
    addEventListener("pointerdown", function (e) { if (!flip.contains(e.target) && e.target !== nap) onMove(e); }, { passive: true });
  }
  addEventListener("scroll", function () { stir(); }, { passive: true });
  addEventListener("resize", function () { W = innerWidth; H = innerHeight; aim(Math.min(px, W - 40), Math.min(py, H - 40)); });

  // reactions to what the pointer is over: art and pictures make it wow, heavy text makes it confused
  function react(t) {
    if (!t || !t.closest || mode === "sleepy" || mode === "tickle" || mode === "play" || mode === "point") return;
    var now = performance.now();
    if (now < cool) return;
    var art = t.closest(".ig-sq, .ig-big, .art-frame, .art-tile, img, iframe, svg, .ig-media, canvas, video");
    if (art && !el.contains(art) && art !== hoverEl) {
      hoverEl = art; cool = now + 7000; setMode("wow", 2600, pick(L.wow)); return;
    }
    var p = t.closest("p, li, blockquote, pre, td");
    if (p && p !== hoverEl && heavy(p)) {
      hoverEl = p; cool = now + 9000; setMode("confused", 2600, pick(L.confused));
    }
  }
  function heavy(p) {
    var s = (p.textContent || "").trim();
    if (s.length < 220) return false;
    var words = s.split(/\s+/), long = 0;
    for (var i = 0; i < words.length; i++) if (words[i].replace(/[^A-Za-z]/g, "").length >= 11) long++;
    return long / words.length > 0.06 || /[=±≈∑∫√^]|\b\d+(\.\d+)?\s?(%|Hz|dB|ms|μ|mg)\b/.test(s);
  }

  function tickle() {
    var now = performance.now();
    tickles = now - lastTickle < 1600 ? tickles + 1 : 1; lastTickle = now; stir();
    if (mode === "sleepy") { setMode("idle"); speak(pick(L.wake)); return; }
    setMode("tickle", 1300, tickles >= 4 ? L.surrender : pick(L.tickle));
    if (tickles === 3 && Math.random() < 0.5) setTimeout(play, 1500);
  }
  flip.addEventListener("click", function (e) { e.stopPropagation(); tickle(); });
  flip.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tickle(); } });

  // play: jump, then point at Pebble's world (the map box) if the page has one
  function play() {
    if (store.nap || mode === "sleepy") return;
    var target = document.getElementById("pebble-world");
    if (target) { var r = target.getBoundingClientRect(); face = (r.left + r.width / 2) >= x ? 1 : -1; }
    setMode("play", 940, L.play);
    setTimeout(function () {
      if (mode !== "play") return;
      if (target) { setMode("point", 3200, L.point); el.classList.add("idle"); target.classList.add("pebble-call"); }
      else setMode("idle", 0, L.noplay);
    }, 940);
  }

  function setNap(on) {
    store.nap = !!on; save();
    el.classList.toggle("hidden", !!on); bar.classList.toggle("napping", !!on);
    nap.textContent = on ? "Wake Pebble" : "nap";
    nap.setAttribute("aria-label", on ? "Wake Pebble, the site's pet" : "Put Pebble, the site's pet, down for a nap");
  }
  nap.addEventListener("click", function () {
    if (store.nap) { setNap(false); stir(); setMode("idle", 0, L.wakeBtn); }
    else { speak(L.nap, 1400); setTimeout(function () { setNap(true); }, 900); }
  });

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (until && now > until) { until = 0; calm(); }
    var still = (now - lastMove) / 1000;
    needs.social = Math.min(1, needs.social + dt / 40);
    needs.rest = Math.min(1, still / 45);
    needs.curiosity = Math.min(1, needs.curiosity + dt / 60);
    var busy = mode !== "idle" && mode !== "walk";
    if (!busy) {
      var dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
      if (d > 5 && !calmMotion) {
        var s = Math.min(d, 230 * dt); x += dx / d * s; y += dy / d * s;
        if (Math.abs(dx) > 3) face = dx > 0 ? 1 : -1;
        if (mode !== "walk") { mode = "walk"; el.className = "walk" + edge(); }
      } else if (mode === "walk") { mode = "idle"; el.className = "idle" + edge(); face = px >= x ? 1 : -1; }
      if (mode === "idle") {
        if (needs.rest >= 1) setMode("sleepy", 0, L.sleep);
        else if (still > 12 && needs.social > 0.25 && !needyDone) { needyDone = true; setMode("needy", 3200, pick(L.needy)); }
        else if (now > nextCall && still < 60) { nextCall = now + 180000 + Math.random() * 180000; callBodham(); }
        else if (needs.curiosity >= 1 && !curiousDone) {
          curiousDone = true; needs.curiosity = 0;
          if (Math.random() < 0.5) play(); else speak(pick(L.curious), 3000);
          setTimeout(function () { curiousDone = false; }, 60000);
        }
      }
    }
    el.classList.toggle("edge-l", x < 120); el.classList.toggle("edge-r", x > W - 120);
    el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    flip.style.setProperty("--face", face);
    flip.style.transform = mode === "play" ? "" : "scaleX(" + face + ")";
    var ex = px - x, ey = py - (y - 30), n = Math.hypot(ex, ey) || 1;
    svg.style.setProperty("--ex", (ex / n * 3 * face).toFixed(2));
    svg.style.setProperty("--ey", (ey / n * 2.4).toFixed(2));
    requestAnimationFrame(frame);
  }

  setNap(store.nap);
  if (!store.nap) {
    var greet = store.chosen && store.met ? "it's me, Pebble " + store.chosen + "! " + pick(ARRIVE[kind] || ARRIVE.page) : !store.met ? L.first : (Date.now() - (store.seen || 0) > 3600e3 ? pick(L.back) : pick(ARRIVE[kind] || ARRIVE.page));
    setTimeout(function () { speak(greet, 4200); }, 900);
  }
  store.met = 1; store.seen = Date.now(); save();
  bar.addEventListener("submit", function (e) {
    e.preventDefault(); var inp = document.getElementById("pebble-in"), q = inp.value; inp.value = "";
    if (store.nap) setNap(false);
    speak("...", 9000);
    talk(q, "page").then(function (a) { if (a) speak(a, 4200); });
  });
  Pebble = window.Pebble = { play: play, say: function (t) { speak(String(t).slice(0, 160), 3500); }, react: setMode, talk: talk,
    hello: hello, call: call, session: session, openWorld: openWorld, callBodham: callBodham,
    choose: function (n) {   // the visitor picked a Pebble in Pebble world: it follows them from now on
      store.chosen = n; save(); try { sessionStorage.removeItem(SKEY); } catch (e) {}
      return hello();
    },
    chosen: function () { return store.chosen || null; },
    asked: function (t) { pendingAsk = String(t || "").slice(0, 48); } };
  requestAnimationFrame(frame);
})();
