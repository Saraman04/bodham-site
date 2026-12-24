// The map of thoughts. It draws what the list on the page already holds, loads nothing, and sends nothing anywhere.
"use strict";
(() => {
  const box = document.getElementById("map"), list = document.getElementById("all");
  const canvas = box.querySelector("canvas"), pen = canvas.getContext("2d"), stop = box.querySelector(".stop");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = { sleep: "#a5a1ff", sound: "#4fd0bf", light: "#f5c04e", touch: "#ff9479", breath: "#7cc0f5", brain: "#d295f7", music: "#ff8fbe", patterns: "#a5d873" };
  const areas = [...list.querySelectorAll("section[data-area]")];
  const dots = [], byId = new Map();

  // Places on a ball, evenly spread. Each field gets one, and its thoughts gather around it.
  const spread = (n, of) => {
    const up = of > 1 ? 1 - (2 * n + 1) / of : 0, round = Math.sqrt(1 - up * up), turn = n * 2.399963;
    return [Math.cos(turn) * round, up, Math.sin(turn) * round];
  };
  areas.forEach((section, a) => {
    const hub = spread(a, areas.length), items = [...section.querySelectorAll("li[data-id]")];
    items.forEach((item, n) => {
      const off = spread(n, items.length), wide = items.length > 1 ? 0.24 + 0.035 * items.length : 0;
      const dot = {
        id: item.dataset.id, work: "work" in item.dataset, area: section.dataset.area, field: section.querySelector("h2").textContent, item,
        title: item.querySelector("h3").textContent, text: item.querySelector("p").textContent, sure: item.querySelector(".sure"),
        at: hub.map((v, i) => v + off[i] * wide),
        near: [...item.querySelectorAll("a[data-near]")].map((way) => ({ id: way.dataset.near, why: way.nextElementSibling.textContent })),
        x: 0, y: 0, z: 0, s: 1,
      };
      dots.push(dot);
      byId.set(dot.id, dot);
    });
  });
  if (!dots.length) return;
  const hubs = areas.map((section, a) => ({ at: spread(a, areas.length).map((v) => v * 1.42), name: section.querySelector("h2").textContent, area: section.dataset.area }));

  let yaw = 0.4, pitch = 0.25, zoom = 1, aimYaw = null, aimPitch = null, aimZoom = 1;
  let here = null, before = null, step = 1, walking = 0, dirty = true, over = null, onScreen = true;
  const trail = [];

  const place = ([x, y, z]) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cy + z * sy, z1 = z * cy - x * sy, y1 = y * cp - z1 * sp, z2 = z1 * cp + y * sp;
    const size = Math.min(canvas.clientWidth, canvas.clientHeight) * 0.31 * zoom, s = 3.6 / (3.6 - z2);
    return { x: canvas.clientWidth / 2 + x1 * size * s, y: canvas.clientHeight / 2 - y1 * size * s, z: z2, s };
  };
  const dim = (z) => Math.max(0.16, Math.min(1, 0.55 + z * 0.42));

  const draw = () => {
    const wide = canvas.clientWidth, high = canvas.clientHeight, sharp = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(wide * sharp) || canvas.height !== Math.round(high * sharp)) {
      canvas.width = Math.round(wide * sharp);
      canvas.height = Math.round(high * sharp);
    }
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    pen.clearRect(0, 0, wide, high);
    for (const dot of dots) Object.assign(dot, place(dot.at));
    const line = (from, to, color, width, alpha) => {
      pen.strokeStyle = color; pen.lineWidth = width; pen.globalAlpha = alpha;
      pen.beginPath(); pen.moveTo(from.x, from.y); pen.lineTo(to.x, to.y); pen.stroke();
    };
    for (const dot of dots) for (const way of dot.near) {
      const to = byId.get(way.id);
      if (to) line(dot, to, COLORS[dot.area], 1, 0.28 * dim(Math.min(dot.z, to.z)));
    }
    const steps = trail.slice(-4);      // only the last few, or the way it came hides the map
    for (let n = 1; n < steps.length; n++) line(steps[n - 1], steps[n], "#ff8c6e", 3, 0.85 * n / (steps.length - 1));
    const ends = here ? here.near.map((way) => byId.get(way.id)).filter(Boolean) : [];
    for (const end of ends) line(here, end, "#ffffff", 1.5, 0.75);
    for (const dot of [...dots].sort((a, b) => a.z - b.z)) {
      pen.globalAlpha = dim(dot.z);
      pen.fillStyle = COLORS[dot.area];
      const size = (dot === over ? 9 : 6) * dot.s * Math.sqrt(zoom);
      pen.beginPath(); pen.arc(dot.x, dot.y, size, 0, 7); pen.fill();
      if (dot.work) { pen.strokeStyle = COLORS[dot.area]; pen.lineWidth = 2; pen.beginPath(); pen.arc(dot.x, dot.y, size + 5, 0, 7); pen.stroke(); }
    }
    pen.textAlign = "center";
    const say = (words, x, y, color, font, alpha) => {
      pen.font = font; pen.globalAlpha = alpha;
      const half = pen.measureText(words).width / 2 + 10, safe = Math.max(half, Math.min(wide - half, x));
      pen.lineWidth = 5; pen.strokeStyle = "#1a1630"; pen.strokeText(words, safe, y);
      pen.fillStyle = color; pen.fillText(words, safe, y);
    };
    const told = [];      // where names already stand, so that none lies on another
    for (const end of ends) if (end !== over) {
      let y = end.y - 16;
      while (told.some((other) => Math.abs(other.x - end.x) < 210 && Math.abs(other.y - y) < 18)) y += 18;
      told.push({ x: end.x, y });
      say(end.title.length > 32 ? `${end.title.slice(0, 30).trimEnd()}...` : end.title, end.x, y, "#f0edfb", "600 14px Nunito, sans-serif", 0.95);
    }
    for (const hub of hubs) {
      const at = place(hub.at);
      const free = !told.some((other) => Math.abs(other.x - at.x) < 170 && Math.abs(other.y - at.y) < 20);
      if (free && at.z > -0.25 && !(here && zoom > 1.2 && at.z < 0.3)) say(hub.name, at.x, at.y, COLORS[hub.area], "700 15px Nunito, sans-serif", dim(at.z));
    }
    if (here) {
      const from = before || here, x = from.x + (here.x - from.x) * step, y = from.y + (here.y - from.y) * step - Math.sin(step * Math.PI) * 22;
      pen.globalAlpha = 1;
      // The same Bodham as on the pages: a curl on top, two white eyes, and it looks the way it walks.
      const gaze = step < 1 ? Math.max(-1.6, Math.min(1.6, (here.x - from.x) / 40)) : 0;
      pen.strokeStyle = "#e0532f"; pen.lineWidth = 3; pen.lineCap = "round";
      pen.beginPath(); pen.moveTo(x, y - 14); pen.quadraticCurveTo(x - 3, y - 24, x + 4, y - 23); pen.stroke();
      pen.fillStyle = "#ff8c6e"; pen.beginPath(); pen.arc(x, y, 15, 0, 7); pen.fill();
      for (const side of [-5.5, 5.5]) {
        pen.fillStyle = "#ffffff"; pen.beginPath(); pen.ellipse(x + side, y - 2, 4, 4.8, 0, 0, 7); pen.fill();
        pen.fillStyle = "#2b2545"; pen.beginPath(); pen.arc(x + side + gaze, y - 1.5, 2.2, 0, 7); pen.fill();
      }
    }
    if (over && over !== here) say(over.title, over.x, over.y - 18, "#ffffff", "700 15px Nunito, sans-serif", 1);
    pen.globalAlpha = 1;
  };

  const tick = () => {
    if (onScreen) {
      if (aimYaw !== null) {
        yaw += (aimYaw - yaw) * (calm ? 1 : 0.07); pitch += (aimPitch - pitch) * (calm ? 1 : 0.07); dirty = true;
        if (Math.abs(aimYaw - yaw) + Math.abs(aimPitch - pitch) < 0.002) aimYaw = null;
      } else if (!here && !calm && !held) { yaw += 0.0016; dirty = true; }
      if (Math.abs(aimZoom - zoom) > 0.002) { zoom += (aimZoom - zoom) * (calm ? 1 : 0.07); dirty = true; }
      if (step < 1) { step = calm ? 1 : Math.min(1, step + 0.025); dirty = true; }
      if (dirty) { dirty = false; draw(); }
    }
    requestAnimationFrame(tick);
  };

  const make = (tag, words, kind) => {
    const made = document.createElement(tag);
    if (words) made.textContent = words;
    if (kind) made.className = kind;
    return made;
  };
  const leave = () => {      // back to the whole map
    clearInterval(walking); walking = 0; here = before = null; trail.length = 0; aimZoom = 1; dirty = true; show();
  };
  const go = (dot) => {
    before = here; here = dot; step = before ? 0 : 1; trail.push(dot); if (trail.length > 24) trail.shift();
    const [x, y, z] = dot.at, turn = Math.atan2(-x, z);
    aimYaw = turn + Math.round((yaw - turn) / (2 * Math.PI)) * 2 * Math.PI;
    aimPitch = Math.max(-1.2, Math.min(1.2, Math.atan2(y, Math.hypot(x, z)))); aimZoom = 1.45; dirty = true;
    show();
  };
  const onward = () => {      // where it goes by itself: along a thread to somewhere new, else to a field it has not seen
    const seen = new Set(trail), next = here && here.near.map((way) => byId.get(way.id)).find((dot) => dot && !seen.has(dot));
    const fresh = dots.filter((dot) => !seen.has(dot)), far = fresh.filter((dot) => !here || dot.area !== here.area);
    return next || far[Math.floor(Math.random() * far.length)] || fresh[0] || dots[0];
  };
  const walk = (on) => {
    clearInterval(walking);
    if (calm) { go(onward()); return; }      // someone who wants no motion takes each step themselves
    walking = on ? setInterval(() => { if (onScreen && !document.hidden) go(onward()); }, 6500) : 0;
    if (on) go(onward()); else show();
  };
  const fields = () => {
    const row = make("div", "", "fields");
    for (const hub of hubs) {
      const button = make("button", hub.name, `field-way ${hub.area}`);
      button.type = "button";
      button.onclick = () => go(dots.filter((dot) => dot.area === hub.area).sort((a, b) => b.near.length - a.near.length)[0]);
      row.append(button);
    }
    return row;
  };
  const show = () => {
    const focused = stop.contains(document.activeElement) ? document.activeElement.className : "";
    stop.replaceChildren();
    if (here) {
      stop.className = `stop ${here.area}`;
      const sure = here.sure.cloneNode(true);
      stop.append(make("p", here.field, "field"), make("h2", here.title), make("p", here.text), sure);
      const next = make("div", "", "next");
      next.append(make("p", "Follow a thread"));
      for (const way of here.near) {
        const to = byId.get(way.id);
        if (!to) continue;
        const button = make("button", to.title, "way");
        button.type = "button";
        button.append(make("small", way.why));
        button.onclick = () => { if (walking) walk(false); go(to); };
        next.append(button);
      }
      if (next.children.length > 1) stop.append(next);
    } else stop.append(make("h2", "Where shall we begin?"), make("p", "Pick any dot, or start from a field."), fields());
    const lead = make("button", walking ? "Stop here" : here ? "Lead me on" : "Take me for a walk", "walk");
    lead.type = "button";
    lead.onclick = () => walk(!walking);
    stop.append(lead);
    if (here) {
      const back = make("button", "See the whole map", "back plain");
      back.type = "button"; back.onclick = leave;
      stop.append(back);
    }
    if (focused) (stop.querySelector(`button.${focused.split(" ")[0]}`) || lead).focus({ preventScroll: true });
  };

  // Turning by hand, and picking a dot.
  let held = null, moved = 0;
  const nearest = (event) => {
    const edge = canvas.getBoundingClientRect(), x = event.clientX - edge.left, y = event.clientY - edge.top;
    let best = null, least = event.pointerType === "touch" ? 30 : 20;
    for (const dot of dots) {
      const far = Math.hypot(dot.x - x, dot.y - y) - Math.max(0, dot.z) * 5;
      if (dot.z > -0.7 && far < least) { best = dot; least = far; }
    }
    return best;
  };
  canvas.addEventListener("pointerdown", (event) => { held = [event.clientX, event.clientY]; moved = 0; });
  addEventListener("pointermove", (event) => {
    if (held) {
      const dx = event.clientX - held[0], dy = event.clientY - held[1];
      moved += Math.abs(dx) + Math.abs(dy); held = [event.clientX, event.clientY];
      if (moved > 5) {
        aimYaw = null; yaw += dx * 0.006; dirty = true;
        if (event.pointerType !== "touch") pitch = Math.max(-1.3, Math.min(1.3, pitch + dy * 0.006));
      }
    } else if (event.target === canvas) {
      const was = over; over = nearest(event); canvas.style.cursor = over ? "pointer" : "grab"; if (was !== over) dirty = true;
    }
  });
  addEventListener("pointerup", (event) => {
    if (held && moved <= 5 && event.target === canvas) { const dot = nearest(event); if (dot) { if (walking) walk(false); go(dot); } }
    held = null;
  });
  addEventListener("pointercancel", () => { held = null; });
  new ResizeObserver(() => { dirty = true; }).observe(canvas);
  new IntersectionObserver((seen) => { onScreen = seen[0].isIntersecting; }).observe(canvas);
  if (document.fonts) document.fonts.ready.then(() => { dirty = true; });

  box.hidden = false;
  list.open = false;
  show();
  const follow = () => {      // an address that names a thought, from a card on another page or from the list
    const asked = byId.get(location.hash.replace(/^#(?:s-)?/, ""));
    if (asked) { if (walking) walk(false); go(asked); }
  };
  addEventListener("hashchange", follow);
  follow();
  requestAnimationFrame(tick);
})();
