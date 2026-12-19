import { flight } from "./flight.js";
import { models } from "./models.js";
import { citizen } from "./citizen.js";
const { sin, cos, min, max, round, floor, abs, sqrt, PI } = Math;
const mix = (a, b, k) => a + (b - a) * k,
  clamp = (x) => max(0, min(1, x));
function E(t, a, b) {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
}
const pulse = (t, a, b, d, e) => E(t, a, b) * (1 - E(t, d, e));
function seeded(s) {
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function prepare(canvas, make, dark) {
  const tau = PI * 2;
  const lanes = new Map(),
    history = [];
  const w = canvas.width,
    h = canvas.height,
    m = w / 2,
    floorY = round(h * 0.51),
    rand = seeded(428),
    main = canvas.getContext("2d");
  const ink = "#0a112b",
    steel = "#526790",
    rim = "#99bcda",
    snow = "#ecfcff",
    cyan = "#66fff5",
    amber = "#ff9d42",
    red = "#ff484b",
    slate = "#263658";
  let c = main;
  function box(x, y, a, b, col) {
    c.fillStyle = col;
    c.fillRect(round(x), round(y), round(a), round(b));
  }
  function line(x, y, x1, y1, col, r = 1) {
    r = Math.max(r, 2);
    const n = max(1, round(max(abs(x - x1), abs(y - y1))));
    for (let i = 0; i <= n; i++)
      box(mix(x, x1, i / n), mix(y, y1, i / n), r, r, col);
  }
  function oval(x, y, a, b, col) {
    if (a <= 0 || b <= 0) return;
    for (let j = -floor(b); j <= b; j++) {
      const v = round(a * sqrt(1 - (j / (b + 0.26)) ** 2));
      box(x - v, y + j, 2 * v + 1, 1, col);
    }
  }
  function glow(x, y, r, col) {
    for (let i = 5; i > 0; i--)
      oval(x, y, (r * i) / 5, (r * i) / 5, col + "18");
  }
  function star(x, y, r, col) {
    box(x - r, y, r * 2 + 1, 1, col);
    box(x, y - r, 1, 2 * r + 1, col);
    box(x, y, 1, 1, snow);
  }
  function plate(x, y, a, b, color = steel) {
    box(x, y, a, b, ink);
    box(x + 1, y + 1, a - 2, b - 2, color);
    box(x + 1, y + 1, a - 2, 1, rim);
    box(x + 1, y + b - 3, a - 2, 2, slate);
  }
  function layer(paint) {
    const out = make(w, h);
    c = out.getContext("2d");
    paint();
    c = main;
    return out;
  }
  // Cached orbital panorama. Multiple scales of noise break up coastlines and cloud bands.
  const field = Array.from({ length: 65536 }, rand);
  function noise(x, y) {
    const i = floor(x),
      j = floor(y),
      a = x - i,
      b = y - j;
    const at = (x, y) => field[(x & 255) + 256 * (y & 255)];
    return mix(
      mix(at(i, j), at(i + 1, j), a),
      mix(at(i, j + 1), at(i + 1, j + 1), a),
      b,
    );
  }
  const sunrise = w * 0.67;
  function edge(x) {
    return h * 0.18 + h * 0.46 * ((x / w - 0.29) * 1.95) ** 2;
  }
  const sky = layer(() => {
    box(0, 0, w, h, ink);
    for (let y = 0; y < h; y += 2)
      box(
        0,
        y,
        w,
        2,
        ["#090b26", "#101034", "#191641", "#24194b", "#33214e"][
          min(4, floor((5 * y) / h))
        ],
      );
    for (let i = 0; i < w * 2; i++) {
      let x = rand() * w,
        y = rand() * h;
      if (i % 27 === 0) star(x, y, 1 + (i % 3), "#a7caff");
      else box(x, y, 1, 1, ["#6d78ac", "#ffffe8", "#b694ee", "#9ce9fb"][i % 4]);
    }
    for (let x = 0; x < w; x++) {
      const e = round(edge(x)),
        k = abs(x - sunrise);
      for (let i = 0; i < 6; i++)
        box(
          x,
          e - 23 + i * 4,
          1,
          23 - i * 4,
          k < 78 ? "#ff8b482a" : "#137aff21",
        );
      box(x, e - 5, 1, 6, k < 74 ? "#ffd081" : "#37d4ff");
      box(x, e - 2, 1, 4, snow);
      for (let y = e + 2; y < h; y++) {
        const d = y - e,
          a = x + y * 0.37,
          b = sqrt(d) * 12;
        const coast =
          noise(a / 65, b / 30) * 0.53 +
          noise(a / 24, b / 13) * 0.29 +
          noise(a / 6, b / 5) * 0.18;
        const cl =
          noise(a / 43, b / 9 + cos(a * 0.024) * 2) * 0.5 +
          noise(a / 12, b / 5) * 0.33 +
          noise(a / 3, b / 2) * 0.17;
        const idx = min(4, floor(d / 12));
        const sea = ["#449ef7", "#2776dd", "#2154b3", "#19348c", "#172666"][
          idx
        ];
        let col = coast > 0.59 ? (coast > 0.67 ? "#21758c" : "#2aa6b8") : sea;
        if (cl > 0.57)
          col = cl > 0.68 ? snow : cl > 0.61 ? "#bae4ff" : "#74b9ed";
        box(x, y, 1, 1, col);
      }
      if (x > m * 0.85)
        box(
          x,
          e + 2,
          1,
          h,
          "#10164b" +
            round(min(197, (x / w - 0.425) * 390))
              .toString(16)
              .padStart(2, "0"),
        );
    }
  });
  const ribs = w > 520 ? [0.126, 0.31, 0.69, 0.874] : [0.122, 0.878];
  const actor = models(make, 2, dark, citizen, 12);
  const prop = models(make, 2, dark, (B, id, pose, mode, arms, g, k) => {
    const ivory = "e7e6df",
      grey = "9faabe",
      navy = "37445e",
      blue = "63dded",
      gold = "f79948";
    if (mode === "console") {
      B(0, 0, 0, 18, 8, 7, navy);
      B(0, 0, 1.4, 18.3, 8.5, 4, grey);
      B(0, 0, 6, 21, 11, 1.6, ivory);
      B(0, -3, 8, 19, 2, 10, navy);
      B(0, -1.85, 9, 17, 0.4, 8, "173253");
      for (let i = 0; i < 6; i++)
        B(-7 + i * 1.3, -1.5, 10, 1, 0.25, 3 + g + sin(i + g) * 2, blue);
      for (let i = 0; i < 4; i++)
        B(4, -1.5, 10 + i * 1.6, 6 - (i % 3), 0.3, 0.65, i % 2 ? gold : blue);
      for (let i = 0; i < 9; i++)
        B(-8 + i * 2, 2, 7.6, 1.55, 2, 0.48, i % 4 ? navy : gold);
      return;
    }
    if (mode === "cargo") {
      B(0, 0, 0, 12, 10, 10, grey);
      B(0, 0, 7, 12.5, 10.5, 3.3, ivory);
      for (const d of [-1, 1]) B(3.9 * d, 0, 0, 1.4, 11, 10.9, gold);
      B(0, 5.2, 3, 5, 0.5, 2.7, navy);
      B(0, 5.5, 4.4, 3, 0.4, 0.7, blue);
      return;
    }
    if (mode === "repair") {
      B(0, 0, 0, 15, 9, 19, grey);
      B(0, 0, 18, 16, 10, 2, ivory);
      B(0, 4.5, 2, 13, 1, 15, navy);
      for (let i = 0; i < 4; i++) {
        B(0, 5.2, 3 + i * 3.5, 11, 0.8, 2.5, "1b273d");
        B(-2, 5.75, 4 + i * 3.5, 5, 0.3, 0.8, id ? "ff5939" : blue);
        B(4, 5.75, 4 + i * 3.5, 1, 0.3, 1, gold);
      }
      return;
    }
    if (mode === "bot") {
      B(0, 0, 6, 10, 8, 8, ivory);
      B(0, 4, 7, 9, 1, 6, navy);
      for (const d of [-1, 1]) {
        B(2 * d, 4.6, 9, 1, 0.5, 2, blue);
        B(5.5 * d, 0, 7, 1.5, 5, 5, gold);
      }
      B(0, 0, 4, 5, 5, 2, navy);
      B(0, 0, 3, 4, 4, 1.4, blue);
      B(2, 0, 14, 0.7, 0.7, 3, navy);
      B(2, 0, 17, 1.5, 1.5, 1.5, gold);
      return;
    }
    if (mode === "ship") {
      B(0, 0, 3, 12, 13, 16, ivory);
      B(0, 0, 1, 10, 10, 3, navy);
      B(0, 0, 18, 9, 10, 3, grey);
      B(0, 0, 20, 7, 8, 2, navy);
      B(0, 0, 6, 12.4, 13.4, 2, gold);
      for (const d of [-1, 1]) {
        B(d * 8, 0, 4, 4, 7, 12, grey);
        B(d * 8, 0, 13, 4.4, 7.3, 2, gold);
        B(d * 8, 0, 3, 3, 6, 2, navy);
        B(d * 2.7, 6.6, 12, 4.6, 0.6, 4, navy);
        B(d * 2.7, 7, 13, 3.5, 0.4, 2, blue);
      }
      return;
    }
    if (mode === "cat") {
      B(0, 1.9, 8, 5.7, 1.6, 5.7, blue);
      B(0, 0, 8, 5, 9, 4.6, "e7843c");
      B(0, 0, 7.8, 5.3, 5, 5, ivory);
      for (let i = 0; i < 9; i++)
        B(
          sin(i * 0.5 + g) * 1.3,
          -4 - i * 0.72,
          9 + i * 0.4,
          1.4,
          1.6,
          1.6,
          i % 4 ? "cd622a" : "ffdb94",
        );
      B(0, 4, 11, 6, 5, 5, "f5923d");
      B(0, 6, 11, 4, 2, 2, "fff1cb");
      for (const d of [-1, 1]) {
        B(2 * d, 4, 15, 1.6, 2, 2, "a9532d");
        B(1.7 * d, 6.55, 13, 1, 0.5, 1, "352337");
        B(1.7 * d, 4 + d * g, 8, 1.6, 4, 1.7, ivory);
        B(1.7 * d, -4 + d * k, 7, 1.6, 3, 1.7, ivory);
      }
    }
  });
  function object(mode, x, y, yaw, phase = 0, id = 0) {
    c.drawImage(prop(id, yaw, phase, 0, mode), round(x) - 30, round(y) - 48);
  }
  const shell = layer(() => {
    for (let y = floorY; y < h; y++) {
      const row = floor((y - floorY) / 11);
      box(
        0,
        y,
        w,
        1,
        (y - floorY) % 11 === 0
          ? "#737e97"
          : (y - floorY) % 11 === 1
            ? "#eaeced"
            : row % 2
              ? "#bbc5d2"
              : "#c9d0db",
      );
      for (let x = -54; x < w + 50; x += 46) {
        const a = x + (row % 2) * 23 + (y - floorY) * 0.42;
        box(a, y, 1, 1, "#81899e");
        if ((y - floorY) % 11 === 3) {
          box(a + 3, y, 2, 1, "#929db3");
          box(a + 7, y, 10, 1, "#dbe1e6");
        }
      }
    }
    box(0, floorY - 8, w, 9, "#434c67");
    box(0, floorY - 8, w, 2, "#d4e4ed");
    for (let x = 0; x < w; x += 37) {
      box(x, floorY - 4, 31, 2, "#8294a8");
      box(x, floorY - 4, 5, 2, "#ffe7ac");
    }
    for (const v of ribs) {
      const x = round(w * v);
      plate(x - 5, -2, 11, floorY - 2, "#c6cddd");
      box(x - 4, 0, 2, floorY - 5, "#f7f4df");
      for (const s of [-1, 1]) {
        line(x + s * 4, floorY - 19, x + s * 17, floorY - 8, slate, 3);
        line(x + s * 4, floorY - 19, x + s * 17, floorY - 8, rim);
      }
      box(x - 6, 11, 13, 4, steel);
      box(x - 5, floorY - 16, 11, 5, "#cd7845");
      line(x, floorY, x + 23, floorY + 12, "#40527436", 6);
    }
    for (let j = 0; j < w; j += 68) {
      plate(j, -3, 68, 10, "#c6cfdb");
      box(j + 12, 3, 44, 3, "#fff1c8");
    }
    for (const d of [-1, 1]) {
      const x = d < 0 ? 15 : w - 15;
      plate(x - 15, -2, 30, floorY + 7, "#919eb4");
      for (let i = 0; i < 3; i++) {
        plate(x - 12, 7 + i * 17, 24, 16, "#ced7de");
        box(x - 5, 10 + i * 17, 10, 2, slate);
        box(x + 6, 16 + i * 17, 3, 2, i % 2 ? cyan : amber);
      }
      if (w > 430) {
        const a = x - d * 29,
          b = floorY + 9;
        oval(a + 5, b, 21, 5, "#29385a52");
        plate(a - 11, b - 16, 22, 17, "#dcdacb");
        box(a - 12, b - 16, 24, 4, slate);
        for (let j = 0; j < 20; j++) {
          const X = a + sin(j * 3.7) * 11,
            Y = b - 16 - rand() * 19;
          line(a, b - 16, X, Y, "#34765b", 2);
          oval(X, Y, 4, 3, ["#3e8069", "#67a36a", "#92b966"][j % 3]);
          box(X - 2, Y - 2, 3, 1, "#c0d77f");
        }
      }
      oval(x + 3, h - 14, 18, 5, "#26325549");
      object("cargo", x, h - 15, d * 0.6);
    }
    if (dark) box(0, 0, w, h, "#171a4d49");
  });
  function bot(x, y, t) {
    glow(x, y + 11, 8, cyan);
    object("bot", x, y + 17, -0.55 + sin(t) * 0.18);
  }
  function satellite(x, y, k) {
    for (const d of [-1, 1]) {
      const a = x + (d < 0 ? -11 - 38 * k : 10);
      box(a, y - 1, 38 * k, 3, rim);
      if (k > 0.12) {
        box(a, y - 10, 38 * k, 21, amber);
        box(a + 1, y - 9, 38 * k - 2, 19, "#313d99");
        for (let j = 0; j < 6; j++) box(a + j * 6 * k, y - 9, 1, 19, "#819afa");
        for (let j = 0; j < 3; j++) box(a, y - 7 + j * 6, 38 * k, 1, "#7386eb");
      }
    }
    plate(x - 10, y - 12, 21, 26, amber);
    plate(x - 7, y - 9, 15, 19);
    oval(x, y, 5, 5, ink);
    oval(x, y, 3, 3, cyan);
    box(x - 1, y - 17, 2, 6, rim);
    box(x - 5, y - 18, 11, 3, snow);
  }
  return function draw(
    t,
    p,
    name,
    clock,
    wind,
    variant = { worker: 0, tempo: 1, delay: 0 },
  ) {
    const u =
        variant.age ??
        clamp((((clock % 15) - variant.delay) * variant.tempo) / 12.46) * 12.46,
      f = pulse(u, 0, 3.8, 8.35, 12.41),
      cy = h * 0.614,
      span = min(w * 0.136, 119),
      alarm =
        name === "blackout"
          ? pulse(u, 1.4, 2, 7.56, 7.96)
          : name === "repair"
            ? pulse(u, 0.57, 1.3, 6.8, 7.17)
            : 0;
    c.clearRect(0, 0, w, h);
    if (!p) return;
    c.save();
    c.imageSmoothingEnabled = false;
    if (p < 1) {
      c.beginPath();
      c.rect(round(m * (1 - p)), 0, round(w * p), h);
      c.clip();
    }
    // Keep the planet and lighting on their own clock, independent of story changes.
    const orbit = (t * tau) / 74,
      light = (1 + cos(orbit)) * 0.5,
      dusk = sin(orbit) ** 2;
    const dx = round(27 * sin(orbit)),
      dy = round(6 * sin(orbit * 0.5));
    c.drawImage(sky, dx, dy - 6);
    if (dx > 0) c.drawImage(sky, 0, 0, 1, h, 0, dy - 6, dx, h);
    if (dx < 0) c.drawImage(sky, w - 1, 0, 1, h, w + dx, dy - 6, -dx, h);
    box(0, 0, w, h, "rgba(9,12,49," + 0.78 * (1 - light) + ")");
    box(0, 0, w, h, "rgba(255,113,60," + dusk * 0.25 + ")");
    const sx = sunrise + dx,
      sy = edge(sunrise) + dy - 8 + (1 - light) * 29;
    glow(sx, sy, 35 + dusk * 36, "#ffb456");
    oval(sx, sy, 7, 7, "#fff5cd");
    if (light < 0.64) {
      c.globalAlpha = clamp(1.3 - 2 * light);
      for (let j = 0; j < w * 0.24; j++) {
        const x = (j * 173.89) % w;
        const y = edge(x - dx) + dy + 2 + abs(sin(j * 0.71)) * 13;
        box(x, y, 1, 1, j % 2 ? amber : "#fff6d2");
      }
      c.globalAlpha = 1;
    }
    const transit = ((t + 2) % 22) / 11;
    if (transit < 1) {
      const x = transit * (w + 66) - 33,
        y = h * 0.15 + 9 * sin(t * 0.4);
      for (const d of [-1, 1]) {
        plate(x + d * 10 - 6, y - 3, 13, 7, "#33569b");
        box(x + d * 10, y - 2, 1, 5, cyan);
      }
      plate(x - 3, y - 5, 7, 10, rim);
    }
    const director = flight({
      w,
      h,
      t,
      clock,
      shift: variant.leg,
      lanes,
      history,
      reflection:
        alarm > 0.2
          ? 4
          : light < 0.24
            ? 0
            : dusk > 0.67
              ? 3
              : light > 0.9
                ? 2
                : 1,
      u,
      name,
      actor,
      c,
      box,
      oval,
      line,
      glow,
      star,
      object,
      plate,
      amber,
      cyan,
      ink,
      snow,
      red,
      steel,
      slate,
    });

    for (let i = 0; i < 15; i++) {
      const x = (i * 117.3 + t * 2) % w,
        y = 14 + ((i * 19.7) % (h * 0.32));
      if (y < edge(x) - 6 && sin(t * 2 + i * 31) > 0.62)
        star(x, y, 1, "#c0deff");
    }
    if (name === "meteor") {
      for (let i = 0; i < 39; i++) {
        const a = (u - 1 - i * 0.25) * 0.78;
        if (a < 0 || a > 1) continue;
        const x = ((i * 139) % (w * 0.81)) + w * 0.17 - a * 126,
          y = a * h * 0.43;
        for (let j = 0; j < 22; j++) {
          c.globalAlpha = (1 - j / 22) * (1 - a);
          box(x + j * 2, y - (j * h * 0.43) / 63, 3, 2, i % 3 ? snow : amber);
        }
        c.globalAlpha = 1;
        star(x, y, 3, "#ffe7ae");
        glow(x, y, 8, amber);
      }
    }
    if (name === "probe")
      satellite(
        m + sin(u * 0.9) * 9,
        mix(-27, h * 0.246, E(u, 0, 4)) + E(u, 9, 12.4) * h,
        pulse(u, 3.5, 6.5, 12, 13),
      );
    if (name === "dock") {
      const x = m,
        y = mix(-36, floorY - 6, f);
      glow(x, y - 38, 10, cyan);
      object("ship", x, y, 0.39);
    }
    director.background();
    c.drawImage(shell, 0, 0);
    if (alarm) {
      box(0, 0, w, h, "rgba(9,4,32," + 0.64 * alarm + ")");
      box(
        0,
        0,
        w,
        h,
        "rgba(240,15,25," + alarm * (0.12 + 0.09 * sin(t * 9)) + ")",
      );
    }
    box(0, 0, w, h, "rgba(27,30,83," + 0.42 * (1 - light) + ")");
    for (const d of [-1, 1]) {
      const x = m + d * w * 0.33,
        y = floorY + 17;
      oval(x + 5, y + 2, 29, 8, "#28334e55");
      object("console", x, y, d * 0.7, t * 2);
      box(x - 11, 4, 22, 2, alarm ? red : "#fff1c8");
      glow(x, 5, 14, alarm ? red : "#ffeeb9");
      // Airlock leaves retreat into the jambs.
      const hatch = d < 0 ? 2 : w - 28;
      const open = round(
        11 * pulse((t + (d + 1) * 3.6) % 17, 1.3, 2.4, 5.6, 6.6),
      );
      plate(hatch, 12, 26, 43, ink);
      for (const side of [-1, 1]) {
        const left = hatch + (side < 0 ? 1 : 13 + open);
        box(left, 14, 12 - open, 39, rim);
        box(left, 18, 12 - open, 6, slate);
        box(left, 43, 12 - open, 3, amber);
      }
      box(hatch + 7, 10, 12, 2, open ? cyan : amber);
      if (open) glow(hatch + 13, 42, open, cyan);
    }
    // A survey robot glides along the rails and joins the water recovery.
    const service = name === "drops" ? pulse(u, 0.25, 3, 9.7, 12.41) : 0;
    const robotX = m + w * 0.427 * sin(0.29 * t + 0.85),
      robotY = 22 + sin(t * 0.72) * 6;
    const bx = mix(robotX, m + span * 0.23, service),
      by = mix(robotY, cy - 8 + sin(t * 2) * 4, service);
    if (!service) bot(bx, by, t);
    for (let i = 0; i < 3; i++) {
      const x = ((t * (15 + i * 3) + w * (0.26 + i * 0.29)) % (w + 50)) - 25;
      const y = h * 0.53 + sin(t * 0.91 + i * 4) * h * 0.19;
      const a = i + t * 1.05;
      line(
        x - 4 * cos(a),
        y - 4 * sin(a),
        x + 4 * cos(a),
        y + 4 * sin(a),
        steel,
        2,
      );
      line(
        x - 3 * sin(a),
        y + 3 * cos(a),
        x + 3 * sin(a),
        y - 3 * cos(a),
        i ? amber : snow,
      );
    }
    if (!director.special) {
      for (const d of [-1, 1])
        director.place(
          d < 0 ? 3 : 0,
          m + d * (w * 0.33 - 15),
          floorY + 13 + sin(t * 1.8 + d) * 2,
          d * 2.35,
          -d * 0.13,
          0.82 + 0.16 * sin(t * 4 + d),
        );
    }
    function crew(x, y, d, angle, t, id, reach = 0.45, yaw = 1.12) {
      return director.place(id, x, y, d * yaw, angle * 0.76, reach);
    }
    // Short push, constant velocity, short braking impulse.
    function glide(a, b) {
      const v = clamp((u - a) / (b - a)),
        r = 0.18;
      return (
        (v < r
          ? (v * v) / (2 * r)
          : v > 1 - r
            ? 1 - r - (1 - v) ** 2 / (2 * r)
            : v - r / 2) /
        (1 - r)
      );
    }
    if (!director.special) {
      // The shift runs on continuous time. Each story only displaces crew
      // from their patrols, with zero displacement at both slot boundaries.
      const action = glide(0.35, 3.54) - glide(8.7, 12.25);
      const attention = pulse(u, 1.3, 3.5, 8, 11);
      const wave = sin(t * 0.67);
      for (const d of [-1, 1]) {
        const phase = t * 0.49 + d * 2.7;
        const x = m + d * w * (0.425 + 0.018 * sin(phase));
        const y = h * (0.37 + 0.13 * sin(phase * 1.41));
        const roll = d * (0.42 + 0.5 * sin(phase * 0.83));
        const reach = 0.45 + 0.35 * cos(phase * 2);
        crew(x, y, -d, roll, t, d < 0 ? 2 : 5, reach, 1.05 + sin(phase) * 0.68);
      }
      const watch = name === "meteor" || name === "probe";
      const lock = pulse(u, 3.85, 5.25, 7.3, 8.28);
      const signal = pulse(u, 3.2, 4.35, 6.45, 7.6);
      const topX = m - w * (0.122 + 0.036 * sin(t * 0.4));
      const topY = max(27, h * 0.242 + 3 * cos(t * 0.85));
      const commander = crew(
        mix(topX, m - w * (watch ? 0.23 : 0.14), action),
        topY,
        1,
        0.48 * wave - 0.45 * signal,
        t,
        6,
        0.22 + signal * 0.75,
        1.04 + attention * (watch ? 1.18 : 0.21),
      );
      const gap = min(w * 0.157, 196);
      const toward =
        name === "repair"
          ? 34
          : name === "dock"
            ? max(37, span * 0.48)
            : name === "tool"
              ? span * 0.7
              : span * 0.88;
      const l = mix(m - gap + wave * w * 0.018, m - toward, action);
      const r = mix(
        m + gap + sin(t * 0.72) * w * 0.016,
        m + (name === "repair" ? max(36, span * 0.63) : toward),
        action,
      );
      const bounce = pulse(u, 4.18, 4.6, 5.2, 6);
      const ready = pulse(u, 2.4, 3.9, 7.9, 9.3);
      const aim = watch ? 1.25 : name === "dock" ? 0.88 : 0;
      const lift = name === "tool" ? pulse(u, 2, 3.3, 7.2, 8.5) : 0;
      const drift = sin(t * 1.05);
      const left = crew(
        l - (name === "ball" ? bounce * 8 : 0),
        cy + 10 + drift * 4 - (watch ? 4 : 0) * action,
        1,
        0.26 * wave +
          action *
            (name === "repair"
              ? 0.2 * sin(t * 4)
              : name === "ball"
                ? -0.46 + 0.95 * bounce
                : watch
                  ? -0.34
                  : 0.38),
        t,
        1,
        0.25 + ready * (name === "repair" ? 0.53 + 0.2 * sin(t * 7) : 0.73),
        1.22 + aim * attention,
      );
      const right = crew(
        r,
        cy + 10 + sin(t * 0.89 + 1) * 7 - 12 * lift - 8 * attention,
        -1,
        -0.23 * cos(t * 0.74) + action * (watch ? 0.52 : -0.46) + 0.34 * lift,
        t,
        4,
        0.27 + 0.72 * ready,
        1.22 + aim * attention,
      );
      director.paint();
      const transfer = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
      if (name === "dock" && f > 0) {
        c.save();
        c.globalAlpha = f;
        for (const d of [-1, 1]) {
          const x = m + d * 17,
            y = mix(floorY + 5, floorY - 23, lock);
          plate(x - 3, y, 7, floorY + 9 - y);
          box(x - 3, y, 7, 3, lock === 1 ? cyan : amber);
        }
        if (lock > 0.95) glow(m, floorY - 5, 13, cyan);
        c.restore();
      } else if (name === "tool" || name === "repair") {
        const repair = name === "repair";
        const pass = repair
          ? glide(2.6, 4.15)
          : glide(3.2, 5.37) - glide(7, 9.3);
        const [x, y] = transfer(right, left, pass);
        const angle =
          pass * 2 * PI + 0.5 + (repair ? sin(t * 10) * 0.39 * signal : 0);
        const dx = cos(angle) * 11,
          dy = sin(angle) * 11;
        if (repair) {
          const a = pulse(u, 0.4, 2, 9, 11.3);
          const Y = mix(h + 30, cy + 4, a);
          object("repair", m, Y + 18, -0.56, 0, alarm ? 1 : 0);
          if (u > 4.15 && u < 7)
            for (let i = 0; i < 10; i++) {
              const b = (t * 3 + i * 0.37) % 1;
              line(x, y, m - 14, Y, amber);
              box(
                m - 14 + b * cos(i * 4) * 21,
                Y + b * sin(i * 4) * 19,
                2,
                2,
                i % 2 ? snow : amber,
              );
            }
        }
        if (u > 0.3 && u < 12.15) {
          c.globalAlpha = pulse(u, 0.3, 1.1, 11.25, 12.15);
          line(x - dx - 1, y - dy - 1, x + dx - 1, y + dy - 1, ink, 4);
          line(x - dx, y - dy, x + dx, y + dy, rim, 2);
          oval(x + dx, y + dy, 4, 4, steel);
          oval(x + dx, y + dy - 1, 3, 3, snow);
          oval(x + dx * 1.2, y + dy * 1.2, 2, 2, slate);
          box(x - 2, y - 2, 5, 5, amber);
          c.globalAlpha = 1;
        }
      } else if (name === "catfloat") {
        const a = glide(0.05, 3.7),
          b = glide(3.9, 6.4),
          q = glide(6.7, 9.25),
          z = glide(9.55, 12.42);
        const X =
          mix(-45, left[0] + 16, a) +
          (right[0] - left[0] - 32) * (b - q) +
          (w + 40 - left[0] - 16) * z;
        const Y = cy + 12 * sin(u * 1.65) - 14 * sin(b * PI);
        const dir = 1 - 2 * pulse(u, 6.28, 6.8, 9.16, 9.6);
        const dot = X + dir * min(31, w * 0.048);
        glow(dot, Y - 4, 7, red);
        box(dot - 1, Y - 5, 3, 3, red);
        object("cat", X, Y + 18, dir * 1.08, t * 5);
      } else if (name === "drops") {
        const [hx, hy] = left;
        if (attention) {
          c.globalAlpha = attention;
          box(hx, hy - 8, 8, 12, "#73432f");
          box(hx + 1, hy - 8, 6, 10, amber);
          box(hx + 1, hy - 5, 6, 3, snow);
          box(hx + 3, hy - 11, 3, 3, steel);
          c.globalAlpha = 1;
        }
        for (let i = 0; i < 14; i++) {
          const v = E(u, 2 + i * 0.13, 5 + i * 0.12),
            q = E(u, 5 + i * 0.18, 7.1 + i * 0.21);
          if (!v || q === 1) continue;
          const x = mix(
            mix(hx, m + sin(i * 4.77 + t * 0.45) * span * 0.51, v),
            i % 3 ? bx : right[0],
            q,
          );
          const y = mix(
            mix(hy, cy + cos(i * 9 + t * 0.62) * 24, v),
            i % 3 ? by : right[1],
            q,
          );
          const radius = 2 + (i % 4);
          oval(x, y, radius, radius, cyan);
          oval(x, y, radius - 1, radius - 1, "#277dde");
          box(x - 1, y - 1, 2, 1, snow);
        }
        if (service) bot(bx, by, t);
      } else if (name === "ball") {
        // Relay to the commander, then bank into the hoop held by the receiver.
        const a = glide(1.9, 3.5),
          b = clamp((u - 4.3) / 2.1),
          q = max(0, (u - 6.4) / 0.27);
        const X = right[0] - 11,
          Y = right[1];
        c.globalAlpha = attention;
        plate(X + 10, Y - 18, 5, 29, snow);
        for (let j = -1; j <= 1; j++) {
          line(X + j * 10, Y, X + j * 6, Y + 14, rim);
          line(X + j * 9, Y, X - j * 6, Y + 14, rim);
        }
        box(X - 12, Y, 25, 3, red);
        c.globalAlpha = pulse(u, 0.1, 1, 7.83, 8.35);
        const [sx, sy] = transfer(left, commander, a);
        const bx = mix(sx, X + 3, b) - 3 * q,
          by = mix(sy, Y - 11, b) + 11 * q;
        oval(bx, by, 7, 7, ink);
        oval(bx, by, 6, 6, amber);
        line(bx - 5, by, bx + 5, by, "#8b391c");
        line(bx, by - 5, bx, by + 5, "#8b391c");
        if (u > 6.56 && u < 7.6)
          for (let i = 0; i < 9; i++)
            star(X + cos(i * 3) * 23, Y + sin(i * 3) * 19, 2, "#fff590");
        c.globalAlpha = 1;
      }
    } else director.paint();
    c.restore();
  };
}
