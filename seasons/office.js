import { carved } from "./finish.js";
function worker(B, id, pose, mode, arms, g, k) {
  const joints = citizen(B, id, pose, mode, arms, g, k);
  const q = Number(mode.split(":")[1]) / 12;
  const base = 5.1 + 1.85 * q,
    lean = pose / 12;
  const y = lean * 5.45,
    z = base + 6.65 - lean * 3.3;
  const highlight = [
    "b25339",
    "674066",
    "ff9654",
    "89cafa",
    "578bdb",
    "ab5261",
    "e9d8bd",
  ][id];
  for (let j = 0; j < 3; j++)
    B(
      -2 + j * 1.7,
      y - 0.83 + j * 0.56,
      z + 7.26,
      1.65,
      2.8 - j * 0.45,
      1.02,
      highlight,
    );
  if (id === 1 || id === 5) {
    B(0, y, z + 8, 8.5, 1.54, 0.9, "22213a");
    for (const d of [-1, 1]) {
      B(d * 4, y, z + 3.65, 1.25, 1.42, 4.68, "242139");
      B(d * 4.28, y, z + 1.52, 1.97, 3.4, 3.7, "251c37");
      B(d * 5.1, y, z + 2, 1, 2.5, 2.2, id === 1 ? "27ffdc" : "ff85cc");
    }
  }
  B(
    0,
    lean * 2.8 - 3.1,
    base + 4.4,
    5.2,
    1.72,
    1.22,
    ["ff9e59", "79ead8", "d29aff", "ffdb6c", "92def8", "ffacc3", "adccdf"][id],
  );
  return joints;
}
import { citizen } from "./citizen.js";
import { models } from "./models.js";
const { sin, cos, abs, min, max, round, floor, sqrt, PI } = Math;
const clamp = (x) => max(0, min(1, x)),
  mix = (a, b, f) => a + (b - a) * f;
function E(t, a, b) {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
}
const pulse = (t, a, b, d, e) => E(t, a, b) * (1 - E(t, d, e));
const workYaw = (3 * PI) / 4;
export function prepare(canvas, make, dark) {
  const w = canvas.width,
    h = canvas.height,
    narrow = w < 680,
    deskY = round(h * 0.747),
    sill = round(h * 0.41),
    aisle = h - 9;
  const mid = (i) =>
      round((narrow ? 88 : 114) + ((w - (narrow ? 157 : 202)) * i) / 6),
    seat = (i) => mid(i) - 16;
  const bar = round(min(w * 0.053, 46)),
    main = canvas.getContext("2d"),
    actor = models(make, 2, dark, worker, 12),
    cat = models(make, 2, dark, carved, 12);
  let c = main;
  function box(x, y, a, b, col) {
    c.fillStyle = col;
    c.fillRect(round(x), round(y), round(a), round(b));
  }
  function line(x, y, a, b, col, r = 1) {
    const n = max(1, abs(round(x - a)), abs(round(y - b)));
    for (let i = 0; i <= n; i++)
      box(mix(x, a, i / n), mix(y, b, i / n), r, r, col);
  }
  function oval(x, y, a, b, col) {
    if (a <= 0 || b <= 0) return;
    for (let i = -floor(b); i <= b; i++) {
      const m = round(a * sqrt(1 - (i / (b + 0.2)) ** 2));
      box(x - m, y + i, 2 * m + 1, 1, col);
    }
  }
  function glow(x, y, r, col) {
    for (let i = 1; i <= 5; i++)
      oval(x, y, (i * r) / 5, (i * r) / 5, col + "19");
  }
  function plant(x, y, s) {
    oval(x + 3, y, 12 * s, 3 * s, "#23103099");
    for (let j = 0; j < 7; j++) {
      const a = x + s * (j - 3) * 4,
        b = y - s * (19 + 13 * abs(sin(j * 2.12)));
      oval(a, b, 6 * s, 7 * s, "#192039");
    }
    for (let j = 0; j < 9; j++) {
      const a = x + s * (j - 4) * 2.7,
        b = y - s * (19 + 13 * abs(sin(j * 2.12)));
      line(x, y - 8 * s, a, b, "#244750", max(1, s * 2));
      oval(a, b, 4 * s, 5 * s, j % 2 ? "#26685e" : "#38b65c");
      oval(a - 1, b - 2, 3 * s, 2 * s, j % 2 ? "#4ba472" : "#baea59");
    }
    box(x - 6 * s, y - 9 * s, 12 * s, 9 * s, "#ad5943");
    box(x - 5 * s, y - 9 * s, 7 * s, 8 * s, "#fa9963");
    box(x - 7 * s, y - 11 * s, 14 * s, 3 * s, "#ffbf7f");
  }
  function room(night) {
    let seed = 327;
    const r = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const a = make(w, h);
    c = a.getContext("2d");
    const sky = night
      ? ["#14113c", "#29246b", "#5649ab", "#a363ad", "#e290a0"]
      : ["#6bb9df", "#93d5ea", "#b6e6e9", "#f6e1ad", "#ffbb78"];
    for (let j = 0; j < sky.length; j++)
      box(0, (j * sill) / 5, w, sill / 5 + 2, sky[j]);
    const sun = w * 0.514;
    glow(sun, sill * 0.38, 22, "#ffe7aa");
    oval(sun, sill * 0.38, 10, 10, night ? "#fff1c8" : "#fff7cb");
    for (let j = 0; j < w * 0.24; j++) {
      const x = r() * w,
        y = r() * sill * 0.65;
      box(
        x,
        y,
        night ? 1 : r() * 26 + 2,
        night ? 1 : 2,
        night ? "#fff0c692" : "#fffbed90",
      );
    }
    for (let l = 0; l < 2; l++)
      for (let x = 0; x < w; ) {
        const b = round(8 + r() * 18),
          y = round(sill * (0.16 + l * 0.24 + r() * 0.48));
        const col = (night ? ["#494179", "#232046"] : ["#779fb6", "#51718f"])[
          l
        ];
        box(x, y, b, sill - y, col);
        box(x + b * 0.67, y, b * 0.33, sill - y, "#24305b42");
        if (r() < 0.4) {
          box(x + 3, y - 3, 6, 3, col);
          box(x + 4, y - 8, 1, 6, col);
        }
        for (let v = y + 3; v < sill - 1; v += 5)
          for (let k = x + 2; k < x + b - 3; k += 5)
            box(
              k,
              v,
              3,
              2,
              r() < 0.25
                ? night
                  ? "#ffcc6d"
                  : "#ffeaba"
                : night
                  ? "#6365a4"
                  : "#97c3d6",
            );
        x += b + round(r() * 3);
      }
    for (let x = 0; x < w; x += 69) line(x, 0, x - 39, sill, "#ffffff0a", 5);
    for (let i = 0; i <= 8; i++) {
      const x = w * (0.105 + 0.0975 * i);
      box(x, 0, 4, sill, "#31314d");
      box(x + 4, 0, 2, sill, "#827b8a");
    }
    box(0, sill - 3, w, 4, "#37344d");
    box(0, sill, w, 3, "#d28b68");
    box(0, sill, w, 1, "#ffca91");
    for (const x of [0, w * 0.897]) {
      box(x, 0, w * 0.105 + 1, sill + 6, "#864b46");
      for (let i = 0; i < sill + 5; i += 6)
        for (let k = 0; k < w * 0.102; k += 15)
          box(
            x + k + (i % 12 ? 0 : -6),
            i,
            13,
            4,
            r() > 0.46 ? "#b96750" : "#c8795d",
          );
    }
    box(0, sill + 4, w, h, "#4e2d41");
    for (let j = sill + 6; j < h; j += 12) {
      for (let x = -round(r() * 47); x < w; x += 86) {
        let col = ["#c97855", "#d68859", "#de905c", "#b96952"][floor(r() * 4)];
        for (let l = 0; l < 5; l++) box(x + 2 * l, j + l * 2, 84, 2, col);
        box(x + 2, j, 78, 2, "#faaa6b");
        for (let z = 0; z < 6; z++)
          box(
            x + 11 + r() * 48,
            j + 2 + floor(r() * 4) * 2,
            4 + r() * 17,
            2,
            z % 2 ? "#9e494b59" : "#ffd78a4a",
          );
      }
    }
    if (!narrow)
      for (let i = 0; i < 6; i++)
        plant((mid(i) + mid(i + 1)) / 2, sill + 13, 0.75);
    const door = w - 33;
    box(door - 13, 6, 33, sill + 14, "#392c40");
    box(door - 10, 9, 27, sill + 10, "#6e5362");
    box(door - 7, 13, 21, sill - 16, "#45617d");
    box(door - 6, 14, 18, 2, "#8cb7c2");
    box(door + 10, sill + 4, 4, 2, "#efb669");
    plant(w - 19, deskY + 7, narrow ? 0.77 : 1.24);
    // Espresso machine, cup shelves and copper pipes.
    const y = deskY - 17;
    box(bar - 17, y, 34, 19, "#733c37");
    box(bar - 16, y + 3, 31, 14, "#c2714b");
    box(bar - 1, y + 3, 2, 14, "#79453d");
    box(bar - 19, y - 3, 38, 5, "#fbd296");
    box(bar - 13, y - 26, 26, 23, "#323447");
    box(bar - 12, y - 25, 24, 7, "#adb9bd");
    box(bar - 10, y - 23, 5, 3, "#60fed0");
    box(bar + 6, y - 23, 3, 3, "#ff6835");
    box(bar - 8, y - 17, 16, 12, "#191932");
    box(bar - 2, y - 17, 4, 4, "#a6b0bd");
    for (let j = -1; j < 2; j++) box(bar + j * 7 - 2, y - 31, 5, 5, "#ffedd4");
    if (!narrow) {
      oval(bar, 19, 10, 10, "#462e40");
      oval(bar, 19, 8, 8, "#fff1c8");
      line(bar, 19, bar + 4, 16, "#463447", 2);
      line(bar, 19, bar - 4, 17, "#433447");
    }
    if (night) box(0, sill - 1, w, h, "#22104865");
    for (let i = 0; i < 7; i++) {
      const left = mid(i) - 50;
      for (let y = sill + 6; y < h; y += 2) {
        const edge = left + (y - sill) * 0.65;
        for (let x = 0; x < 65; x += 2) {
          const strength = Math.min(x, 65 - x) / 24 + (h - y) / 100;
          if (strength > 1.3 || (strength > 0.7 && (x + y) % 4 === 0))
            box(edge + x, y, 2, 2, "#ff994525");
        }
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = mid(i) - 7,
        b = 8 + (i % 2) * 4;
      box(x, 0, 2, b, "#29233d");
      for (let j = 0; j < 5; j++)
        box(x - j - 2, b + j, 5 + j * 2, 1, "#35304b");
      box(x - 8, b + 3, 17, 5, "#21152f");
      box(x - 6, b + 1, 12, 4, "#604462");
      box(x - 4, b + 1, 6, 2, "#ca7353");
      box(x - 6, b + 6, 12, 2, "#ffbe4f");
      glow(x, b + 6, 15, "#ff9b37");
      box(x - 4, b + 5, 9, 3, "#fff9af");
      if (night) oval(x, deskY - 17, 36, 13, "#ffb55a16");
    }
    c = main;
    return a;
  }
  const day = room(false),
    night = room(true);
  // Desk coordinates use the projected 45-degree axes, scaled to canvas pixels.
  function desk(i, t, mode, offset = 0) {
    const x = seat(i),
      y = deskY;
    const P = (u, v, z) => [x + u + v, y + 0.5 * (u - v) - z];
    function seg(a, b, col, r = 1) {
      line(...P(...a), ...P(...b), col, r);
    }
    function surface(left, front, z, width, depth, col) {
      for (let j = 0; j <= depth; j++)
        seg([left, front + j, z], [left + width, front + j, z], col, 2);
    }
    function panel(left, v, z, width, height, col) {
      for (let j = 0; j < width; j++)
        box(...P(left + j, v, z + height), 1, height, col);
    }
    oval(x + 14, y + 1, 39, 9, "#2613346f");
    oval(x - 2, y + 2, 21, 5, "#2511308f");
    oval(x + 18, y - 5, 33, 8, "#231b3846");
    for (const u of [-15, 15])
      for (const v of [10, 29]) {
        box(...P(u, v, 15), 6, 18, "#17132a");
        box(...P(u, v, 15), 2, 15, "#935961");
      }
    for (let j = 0; j <= 23; j++) box(...P(17, 8 + j, 15), 2, 5, "#944c37");
    panel(-17, 8, 11, 35, 4, "#aa5c3c");
    seg([-18, 8, 11], [17, 8, 11], "#23152e", 3);
    seg([17, 8, 11], [17, 31, 11], "#23152e", 3);
    seg([18, 8, 15], [18, 31, 15], "#8c3932", 4);
    surface(-17, 8, 16, 34, 23, "#ffa349");
    seg([-17, 8, 16], [17, 8, 16], "#ffefa0", 2);
    surface(-6, 19, 17, 11, 6, "#443e51");
    panel(-2, 22, 17, 5, 8, "#322e42");
    if (mode !== "off")
      glow(...P(0, 22, 29), 18, mode === "error" ? "#4f81ff" : "#80eaff");
    panel(-16, 24, 19, 34, 25, "#140e24");
    panel(-15, 24, 21, 32, 22, "#a09dc3");
    panel(-15, 22, 20, 30, 21, "#0e0b21");
    panel(
      -14,
      22,
      22,
      28,
      18,
      mode === "error" ? "#194af0" : mode === "done" ? "#047b66" : "#21243c",
    );
    seg([-14, 22, 40], [13, 22, 40], "#615781", 2);
    if (mode === "black") {
      panel(-10, 22, 25, 20, 13, "#111627");
    } else if (mode === "error" || mode === "done") {
      if (mode === "done") {
        seg([-7, 22, 31], [-2, 22, 27], "#92ffb2", 2);
        seg([-2, 22, 27], [6, 22, 36], "#92ffb2", 2);
      } else {
        panel(-2, 22, 29, 3, 8, "#ffffff");
        panel(-2, 22, 25, 3, 2, "#ffffff");
      }
    } else if (mode === "layout" || mode === "board") {
      panel(-12, 22, 35, 23, 3, "#58acc1");
      panel(-12, 22, 24, 7, 9, "#fb926c");
      panel(
        -3 + offset,
        22,
        24,
        14,
        9,
        mode === "layout" ? "#a587ff" : "#e9c966",
      );
      if (mode === "board") panel(4, 22, 24, 2, 10, "#292840");
    } else if (mode === "ops" || mode === "tests") {
      for (let j = 0; j < 5; j++)
        panel(
          -12 + j * 5,
          22,
          24,
          3,
          3 + round((0.5 + 0.5 * sin(t * 3 + j)) * 10),
          j % 2 ? "#51edb5" : "#77acec",
        );
    } else if (mode !== "off") {
      const n = floor(t * 6 + i * 7);
      for (let j = 0; j < 4; j++) {
        const row = j + floor(n / 10),
          u = -12 + (row % 3) * 2,
          z = 37 - j * 4;
        seg(
          [u, 22, z],
          [u + 3 + (row % 4), 22, z],
          ["#ff819f", "#70e8fc", "#ffcd7b"][row % 3],
          2,
        );
        seg(
          [u + 9, 22, z],
          [u + 8 + (j === 3 ? n % 10 : 4 + (row % 7)), 22, z],
          "#a4dbf8",
          2,
        );
      }
    }
    if (mode === "progress") {
      panel(-12, 22, 28, 23, 4, "#111525");
      panel(-12, 22, 29, round(23 * E(t, 0.3, 2.85)), 2, "#60ffb5");
    }
    if (mode === "garble")
      for (let j = 0; j < 7; j++)
        panel(
          -11 + j * 3,
          22,
          27 + round(4 * sin(t * 12 + j)),
          2,
          5,
          "#ff6c92",
        );
    surface(-8, 8, 17, 15, 6, "#343249");
    for (let j = 0; j < 3; j++)
      for (let a = -7; a < 7; a += 2)
        box(...P(a, 9 + 2 * j, 17), 1, 1, "#e3cfbf");
    surface(10, 11, 17, 3, 3, "#f7f1df");
    if (!narrow) plant(...P(14, 26, 17), 0.43);
  }
  function chair(x, y) {
    oval(x, y + 1, 11, 3, "#3e213868");
    box(x - 2, y - 13, 4, 12, "#282b40");
    box(x - 10, y - 2, 19, 2, "#25243a");
    box(x - 11, y - 3, 4, 4, "#25243a");
    box(x + 6, y - 3, 4, 4, "#25243a");
    box(x - 9, y - 14, 18, 6, "#3c405d");
    for (let j = 0; j < 13; j++) {
      box(x - 12 + j, y - 26 + j * 0.5, 2, 14, "#25283d");
      box(x - 12 + j, y - 26 + j * 0.5, 1, 2, "#69718c");
    }
    box(x - 10, y - 28, 3, 17, "#655c81");
  }
  function mug(x, y, t, col = "#ffeed2") {
    box(x - 4, y - 7, 8, 7, col);
    box(x + 4, y - 6, 3, 5, col);
    box(x - 3, y - 7, 6, 2, "#733d34");
    for (let j = 0; j < 7; j++)
      box(x + sin(t * 5 + j * 0.7), y - 9 - j, 1, 2, "#fff2dcac");
  }
  function pizza(x, y, t) {
    box(x - 14, y - 7, 29, 12, "#bb6841");
    box(x - 14, y - 9, 28, 12, "#ffe3a2");
    oval(x, y - 4, 12, 5, "#b64f26");
    oval(x, y - 5, 11, 5, "#ffb534");
    for (let j = 0; j < 7; j++)
      oval(x + sin(j * 3.8) * 8, y - 5 + cos(j * 3.8) * 3, 1, 1, "#cd4335");
    box(x + 3, y - 8, 8, 4, "#ffe3a2");
    mug(x + 20, y, t, "#d53e4e");
  }
  function pet(x, y, t, d, sitting) {
    const sprite = cat(
      0,
      sitting ? 0.45 + 0.24 * sin(t * 2) : d * 1.36,
      t * (sitting ? 3 : 12),
      0,
      sitting ? "sit" : "walk",
    );
    c.drawImage(sprite, round(x / 2) * 2 - 30, round(y / 2) * 2 - 48, 62, 62);
  }
  function draw(
    t,
    p,
    name,
    clock,
    breeze,
    variant = { worker: 1, delay: 0.35, tempo: 1 },
  ) {
    c.clearRect(0, 0, w, h);
    if (!p) return;
    c.save();
    c.imageSmoothingEnabled = false;
    const u =
        variant.age ?? max(0, ((clock % 15) - variant.delay) * variant.tempo),
      lead = variant.worker;
    const active = pulse(u, 0.25, 2.4, 9.3, 12.35),
      late = name === "pizza" ? active : 0;
    if (p < 1) {
      c.beginPath();
      for (let i = 0; i < w; i += 5)
        c.rect(
          i,
          h,
          5,
          -round(h * clamp(p * 1.52 - (0.41 * i) / w - 0.08 * sin(i * 0.24))),
        );
      c.clip();
    }
    c.drawImage(dark ? night : day, 0, 0);
    if (late && !dark) {
      c.globalAlpha = late;
      c.drawImage(night, 0, 0);
      c.globalAlpha = 1;
    }
    const plane = ((t * 18 + 45) % (w + 50)) - 22;
    box(plane, 7, 9, 1, "#fff9de");
    box(plane + 3, 5, 2, 5, "#fdf8d6");
    box(plane - 4, 7, 2, 1, "#ff6056");
    if (late) {
      c.globalAlpha = 0.44 * late;
      box(0, 0, w, h, "#0e0e35");
      c.globalAlpha = 1;
    }
    const tasks = [];
    // One world-space clock for the plug, cable and display.
    const robot = mix(-22, w + 22, clamp((u - 0.35) / 11.6)),
      outlet = mid(3),
      caught = robot > outlet - 18;
    const pulled = robot > outlet + 26;
    const repair = E(u, 9.25, 10.22);
    const carrier = lead === 2 ? 3 : 2,
      handles = [];
    const arrival = variant.ending === 1 ? 4.95 : 4.05;
    const press = 4.47,
      blocked = arrival < press;
    const gesture = pulse(u, 3, 3.7, 8.4, 9) * sin(4.5 * (u - 3));
    const opsX = mix(seat(1), bar + 15, E(u, 3.85, 5.7) - E(u, 8, 10.51));
    const opsY = mix(deskY, aisle, pulse(u, 3.52, 4.08, 10.32, 10.88));

    const target = mid(lead);
    const issue = 2 + (lead % 3);
    const err = name === "crash" && u > 1.18 && u < 7.58;
    for (let i = 0; i < 7; i++) {
      const chosen = i === lead,
        x = seat(i),
        y = deskY,
        dx = mid(i);
      let stand = 0,
        X = x,
        Y = y,
        angle = workYaw,
        lift = 0,
        jump = 0,
        bend = 0,
        carry = false,
        mode = "code",
        walk = 0;
      // Enter the aisle before travelling sideways. Return along the reverse path.
      function visit(dest, a, b, d, e, facing, lane = 0) {
        stand = pulse(u, a, a + 0.49, e - 0.52, e);
        let forward = E(u, a + 0.45, b),
          back = E(u, d, e - 0.49);
        X = mix(x, dest, forward - back);
        Y +=
          pulse(u, a + 0.12, a + 0.68, e - 0.68, e - 0.12) * (aisle - y - lane);
        const dir = dest > x ? 1 : -1;
        const outward = dir > 0 ? 1.38 : 4.89,
          returning = dir > 0 ? 4.89 : 1.38;
        const face = facing < 0 ? facing + 2 * PI : facing;
        angle = mix(workYaw, outward, E(u, a + 0.08, a + 0.61));
        angle = mix(angle, face, E(u, b - 0.36, b + 0.17));
        angle = mix(angle, returning, E(u, d - 0.28, d + 0.26));
        angle = mix(angle, workYaw, E(u, e - 0.73, e - 0.06));
        walk = stand * (1 - pulse(u, b - 0.24, b + 0.04, d - 0.05, d + 0.29));
      }
      if (name === "sleep" && chosen) {
        bend =
          pulse(u, 1.3, 3.54, 8.48, 8.98) +
          0.23 * pulse(u, 0.3, 0.76, 0.82, 1.23);
        jump = 5 * sin(PI * clamp((u - 8.83) / 0.52));
        if (u > 8.38 && u < 9.36) mode = "error";
      }
      if (name === "coffee" && chosen) {
        visit(bar + 14, 0.4, 3.65, 7, 11.8, -2.36);
        Y -= pulse(u, 3.55, 4.42, 6.33, 7.04) * (aisle - y + 5);
        angle =
          workYaw +
          (2 * PI - workYaw - 1.49) * E(u, 0.57, 1.12) +
          0.49 * E(u, 5.25, 5.64) +
          2.36 * E(u, 6.52, 7.19) +
          (workYaw - 1.36) * E(u, 10.96, 11.56);
        carry = u >= 5.29 && u < 11.62;
        lift = carry
          ? pulse(u, 5.63, 6.06, 6.41, 6.82)
          : E(u, 4.87, 5.29) * (1 - E(u, 5.32, 5.39));
        if (u > 3.54 && u < 5.29) {
          box(bar, y - 32, 2, 6, "#793728");
          mug(bar, y - 20, t);
        }
      }
      if (name === "crash") {
        if (chosen) {
          if (err) mode = "error";
          else if (u >= 7.58 && u < 10.35) mode = "done";
          bend = 0.43 * pulse(u, 1.69, 2.34, 6.95, 7.63);
          jump = 4 * sin(PI * clamp((u - 1.18) / 0.5));
        } else {
          const helpers = [0, 1, 2, 3, 4, 5, 6]
            .filter((n) => n !== lead)
            .sort((a, b) => abs(a - lead) - abs(b - lead))
            .slice(0, 3)
            .sort((a, b) => a - b);
          const rank = helpers.indexOf(i);
          if (rank >= 0) {
            const offset = abs(i - lead) * 0.16;
            visit(
              target + 12 + 30 * (rank - 1),
              1.47 + offset,
              4.6 + offset,
              8.55 - offset,
              12 - offset,
              PI + 0.51 * (rank - 1),
              rank === 1 ? 0 : 4,
            );
            lift =
              0.59 *
              pulse(
                u,
                4.94 + rank * 0.6,
                5.34 + rank * 0.6,
                5.61 + rank * 0.6,
                6 + rank * 0.6,
              );
            jump = 7 * sin(PI * clamp((u - 7.65 - rank * 0.075) / 0.5));
          }
        }
      }
      if (name === "cat" && chosen) {
        stand = pulse(u, 2.08, 2.93, 9.34, 10.23);
        X -= 10 * stand;
        Y += 12 * stand;
        lift = 0.36 * stand * (0.75 + 0.25 * sin(t * 7));
        bend = 0.21 * pulse(u, 4.8, 5.6, 6.88, 7.7);
      }
      if (name === "deploy") {
        const start = 3.12 + i * 0.11;
        stand = pulse(
          u,
          start,
          start + 0.62,
          9.32 + i * 0.17,
          10.15 + i * 0.17,
        );
        Y += stand * 15;
        angle = mix(workYaw, 0.14, stand);
        lift = stand * clamp(0.65 + 0.33 * sin(t * 6 + i));
        for (const dt of [0, 1.08, 2.21, 3.59]) {
          const phase = clamp((u - start - 0.57 - dt) / 0.62);
          jump += 17 * 4 * phase * (1 - phase);
        }
        mode =
          u > 2.91 && u < 10.64
            ? "done"
            : u > 0.3 && u <= 2.91
              ? "progress"
              : "code";
      }
      if (name === "pizza" && !chosen) {
        const offset = (6 - i) * 0.21;
        visit(
          w + 39,
          0.04 + offset,
          3.12 + offset,
          9.04 - offset,
          12.12 - offset,
          1.57,
          (i % 3) * 3,
        );
        if (stand > 0.5) mode = "off";
      }
      if (name === "bug") {
        if (i === 5) {
          mode = u < 1.17 || u > 11.4 ? "tests" : u < 8.55 ? "error" : "done";
          visit(mid(0) + 26, 1.42, 4.77, 8.54, 12.25, -2.64);
          lift = 0.52 * pulse(u, 4.65, 5.1, 6.91, 7.4);
        }
        if (i === 0) {
          mode =
            u > 4.8 && u < 7.37
              ? "garble"
              : u > 7.37 && u < 10.82
                ? "done"
                : "layout";
          bend = 0.26 * pulse(u, 5.06, 5.47, 7.05, 7.46);
        }
      }
      if (name === "outage") {
        if (i >= 1 && i <= 4) {
          const alarm = 1.38 + (4 - i) * 0.36,
            clear = 6.9 + (i - 1) * 0.84;
          mode =
            u < alarm
              ? "code"
              : u < clear
                ? "error"
                : u < 11.7
                  ? "done"
                  : "code";
          bend = 0.27 * pulse(u, alarm, alarm + 0.52, clear - 0.26, clear);
          jump = 6 * sin(PI * clamp((u - clear) / 0.54));
        }
        if (i === 1) {
          visit(bar + 13, 2.7, 4.13, 7.35, 9.19, -2.48);
          lift = stand * (0.41 + 0.13 * sin(9 * t));
        }
      }
      if (name === "meeting") {
        const dest = w * 0.5 + (i - 3) * min(w * 0.094, 42);
        visit(
          dest,
          0.28 + 0.09 * i,
          3.48 + 0.12 * i,
          8.3 + 0.11 * i,
          11.44 + 0.11 * i,
          i === 6 ? -0.91 : 0.77 + 0.12 * sin(t * 2 + i),
          i === 6 ? 8 : abs(i - 3) * 2.8,
        );
        if (i === 6)
          lift = pulse(u, 4.18, 4.6, 7.92, 8.25) * (0.54 + 0.24 * sin(u * 6));
        else
          lift =
            0.9 *
            pulse(
              u,
              4.8 + i * 0.38,
              5 + i * 0.38,
              5.34 + i * 0.38,
              5.6 + i * 0.38,
            );
      }
      if (name === "pair") {
        if (i >= 2 && i <= 4) {
          if (i !== issue)
            visit(
              mid(issue) + (i < issue ? -31 : 28),
              0.87,
              3.25,
              8.91,
              11.81,
              i < issue ? 2.54 : -2.54,
            );
          mode =
            i === issue && u > 3.28 && u < 8.05
              ? "progress"
              : u > 8.05 && u < 10.75
                ? "done"
                : "code";
          lift =
            0.59 *
            pulse(
              u,
              3.82 + (i - 2),
              4.12 + (i - 2),
              4.6 + (i - 2),
              5.04 + (i - 2),
            );
        }
      }
      if (name === "cat" && chosen && u > 3.32 && u < 8.22) mode = "garble";

      if (name === "merge") {
        if (i === 2 || i === 4) {
          angle += (i === 2 ? -1 : 1) * pulse(u, 2, 3, 7, 8);
          mode = u < 2 ? "code" : u < 7 ? "garble" : u < 10 ? "done" : "code";
          lift = pulse(u, 1, 1.3, 1.8, 2);
        }
        if (i === 3) {
          visit(mid(2) + 25, 2.4, 4, 8, 11, 3.8);
          lift = active * 0.8;
        }
      }
      if (name === "friday") {
        if (i === 4) {
          mode =
            u < 0.6
              ? "code"
              : u < press
                ? "progress"
                : u < 9
                  ? blocked
                    ? "code"
                    : "error"
                  : "code";
          lift = pulse(u, 2, 4, 4.5, 5);
        }
        if (i === 1) {
          visit(seat(4) + 5, 1.6, arrival, 8.2, 12, 2.77, 9);
          lift = pulse(u, arrival - 0.4, arrival, 6, 7);
          jump = 8 * sin(PI * clamp((u - arrival + 0.75) / 0.75));
        }
        if (i === 6) angle += active * 1.6;
      }
      if (name === "regression") {
        if (i === 5 && u < 12.15) {
          const r = u % 6.12;
          visit(
            seat(0) + 26,
            u - r + 0.04,
            u - r + 2.25,
            u - r + 3.45,
            u - r + 6,
            4.6,
          );
          lift = pulse(r, 2, 2.4, 3.2, 3.6);
        }
        if (i === 0)
          mode =
            u < 2
              ? "code"
              : u < 4
                ? "garble"
                : u < 8
                  ? "done"
                  : u < 11
                    ? "error"
                    : "code";
      }
      if (name === "chairs") {
        if (i === 0 || i === 2) {
          const brake = i ? 6.55 : 5.48,
            back = brake + 0.51;
          const q = pulse(u, 1, brake, back, 10.75);
          X += q * (seat(5) - x + (i ? 32 : -30));
          const pushing = pulse(u, brake - 0.36, brake, back, back + 0.4);
          bend = 0.26 * pushing;
          walk = 0.72 * pushing;
          stand = 0.28 * pushing;
          Y += pulse(u, 0.3, 1.1, 10.75, 11.55) * (aisle - y - 9 * i);
          angle = mix(
            workYaw,
            1.48 + 3.22 * E(u, brake - 0.25, back),
            pulse(u, 0.25, 1, 10.7, 11.5),
          );
        }
        if (i === 6) {
          stand = pulse(u, 5.2, 6.2, 10.6, 11.5);
          angle += stand * 2.15;
        }
      }
      if (name === "offline") {
        if (u > 1.3 && u < 7.7) mode = "black";

        if (i !== 1) {
          const yaw = Math.atan2(opsX - x, 2 * (opsY - y));
          const delta = Math.atan2(sin(yaw - workYaw), cos(yaw - workYaw));
          angle += pulse(u, 1.6 + i * 0.16, 2.5 + i * 0.16, 8, 9) * delta;
        }
        if (i === 1) {
          visit(bar + 15, 3.4, 5.7, 8, 11, 4.6);
          lift = active;
        }
      }
      if (name === "pixel") {
        if (i === 6) {
          visit(seat(0) + 35, 0.6, 3, 9, 12, 4.1);
          lift = active * (0.55 + 0.45 * gesture);
        }
        if (i === 0) bend = active * (0.25 + 0.2 * sin(u * 5));
      }
      if (name === "vacuum") {
        if (i === 3 && pulled && repair < 1) {
          mode = "black";
          angle += 2 * pulse(u, 6.85, 7.4, 9.44, 10.18);
          jump = 9 * sin(PI * clamp((u - 6.85) / 0.6));
        }
        if (i === 1) visit(seat(3) - 26, 7.7, 9, 10, 12, 1.3);
      }
      if (name === "birthday" && i !== lead) {
        const rank =
          i === carrier
            ? 2
            : [0, 1, 3, 4, 5][
                [0, 1, 2, 3, 4, 5, 6]
                  .filter((n) => n !== lead && n !== carrier)
                  .indexOf(i)
              ];
        visit(
          w * 0.5 + (rank - 2.5) * 50,
          0.2 + i * 0.14,
          3.7 + i * 0.1,
          8.1 + i * 0.12,
          11.4 + i * 0.12,
          rank < 3 ? 1.3 : 4.9,
          5 * (rank % 2),
        );
        jump =
          i === carrier ? 0 : 12 * sin(PI * clamp((u - 5 - i * 0.1) / 0.64));
        lift = active * 0.9;
      }
      if (mode === "code")
        mode = ["layout", "ops", "code", "code", "code", "tests", "board"][i];
      // Each seated developer shifts independently, including between tasks.
      const idle = (1 - stand) * (1 - bend);
      angle += 0.095 * idle * sin(t * 1.37 + i * 2.7);
      bend += idle * 0.105 * (0.5 + 0.5 * sin(t * 0.94 + i * 4.1));
      if (name !== "chairs" || (i !== 0 && i !== 2)) chair(x - 5 * stand, y);
      c.globalAlpha = 1 - (chosen ? 0 : late * 0.61);
      desk(
        i,
        mode === "progress" ? (name === "pair" ? (u - 3.28) * 0.55 : u) : t,
        mode,
        name === "pixel" && i === 0 ? round(gesture * 2) : 0,
      );
      c.globalAlpha = 1;
      if (late && chosen) glow(x + 12, y - 27, 34, "#ffb541");
      if (mode === "error") glow(x + 22, y - 42, 25, "#247aff");
      const eating = late && chosen && u > 3.47 && u < 9.19;
      if (eating)
        lift =
          pulse(u, 4.25, 5.14, 5.62, 6.24) + pulse(u, 7.19, 7.94, 8.31, 8.89);
      if (chosen && name === "coffee" && u > 0.7 && u < 12.25) {
        if (u >= 11.62)
          mug(
            x + 9 + 24 * E(u, 11.62, 12.25),
            y - 16,
            t + i,
            i % 2 ? "#f4cf67" : "#ffffdc",
          );
      } else if (!narrow && !eating)
        mug(x + 33, y - 16, t + i, i % 2 ? "#f4cf67" : "#ffffdc");
      const sitting = stand < 0.01;
      const step = sitting
        ? bend > 0.6
          ? 0
          : t * 10 + i * 2
        : 0.28 * (X - x + Y - y);
      const action = eating
        ? "slice"
        : carry
          ? "cup"
          : name === "coffee" && chosen && u > 4.86 && u < 5.29
            ? "reach"
            : "normal";
      const prop =
        (name === "birthday" && i === carrier) ||
        (name === "regression" && i === 5) ||
        (name === "friday" && i === 1);
      const rig = [
        prop ? "carry" : action,
        round(stand * 12),
        round(walk * 8),
        round((jump / 17) * 8),
        prop ? "props" : "",
      ].join(":");
      tasks.push({
        depth: Y,
        paint: () => {
          if (name === "chairs" && (i === 0 || i === 2)) chair(X, Y);
          if (stand > 0) oval(X + 3, Y, 13, 3, "#34263966");
          const sprite = actor(i, angle, step, bend, rig, lift);
          c.drawImage(
            sprite,
            2 * round(X / 2) - 30,
            2 * round((Y - jump) / 2) - 48,
            62,
            62,
          );
          if (prop) {
            const [a, b] = actor.grips.get(sprite).wrist;
            handles[i] = [
              2 * round(X / 2) - 30 + a,
              2 * round((Y - jump) / 2) - 48 + b,
            ];
          }
          if (name === "sleep" && chosen && bend > 0.6)
            for (let j = 0; j < 3; j++) {
              const f = (t * 0.61 + j / 3) % 1,
                a = x - 9 + round(f * 12),
                b = y - 34 - f * 24;
              if (f < 0.9) {
                box(a - 1, b - 1, 8, 7, "#2b2746af");
                box(a, b, 6, 1, "white");
                box(a, b + 4, 6, 1, "white");
                line(a + 5, b, a, b + 4, "white");
              }
            }
        },
      });
    }
    {
      // Permanent status rack. Only its indicators change during an outage.
      box(bar - 14, deskY - 10, 27, 24, "#1b243e");
      for (let j = 0; j < 4; j++) {
        box(bar - 12, deskY - 8 + j * 5, 23, 4, "#495774");
        box(bar - 9, deskY - 7 + j * 5, 7, 1, "#112039");
        box(
          bar + 6,
          deskY - 7 + j * 5,
          3,
          2,
          name === "outage" && u > 1 && u < 6.35 + j * 0.17
            ? "#ff504b"
            : "#49efb4",
        );
      }
    }
    tasks.sort((a, b) => a.depth - b.depth).forEach((item) => item.paint());
    if (variant.previous?.name === "pizza" && u < 5) {
      c.save();
      c.globalAlpha = 1 - E(u, 1, 5);
      box(mid(3), deskY - 15, 25, 8, "#9d573f");
      box(mid(3), deskY - 15, 25, 4, "#e4b782");
      c.restore();
    }
    if (late && u > 3.04 && u < 9.43) {
      c.globalAlpha = pulse(u, 3.04, 3.47, 9.1, 9.43);
      pizza(target + 8, deskY - 15, t);
      c.globalAlpha = 1;
    }
    if (name === "cat") {
      const dir = lead < 2 ? 1 : -1,
        from = dir > 0 ? -26 : w + 26,
        end = dir > 0 ? w + 25 : -25;
      const kx = target + 2;
      const X =
        mix(from, kx - 32 * dir, E(u, 0, 2.61)) +
        32 * dir * E(u, 2.61, 3.24) +
        38 * dir * E(u, 8.11, 8.77) +
        (end - kx - 38 * dir) * E(u, 8.77, 12.25);
      const stage = pulse(u, 2.61, 3.24, 8.11, 8.77);
      const Y = mix(aisle, deskY - 21, stage) - 24 * sin(stage * PI);
      oval(X, aisle, 10, 2, "#301c3855");
      pet(X, Y, t, dir, stage === 1);
      if (u > 4.06 && u < 7.49) {
        const a = X + 4,
          b = Y - 22 + sin(t * 3) * 2;
        box(a - 3, b, 3, 3, "#fb4576");
        box(a + 1, b, 3, 3, "#fb4576");
        box(a - 2, b + 2, 5, 2, "#fb4576");
        box(a, b + 4, 1, 1, "#fb4576");
      }
    }
    c.save();
    c.globalAlpha = active;
    if (name === "merge") {
      const k = E(u, 3, 6.7);
      for (const i of [2, 4]) {
        const x = seat(i) + 22,
          to = mix(x, seat(3) + 22, k),
          b = deskY - 42 - 21 * sin(PI * k);
        line(x, deskY - 42, to, b, i === 2 ? "#ff9859" : "#86bcff", 2);
        oval(to, b, 3, 3, k === 1 ? "#55f2ad" : "#ff735c");
      }
    }
    if (name === "regression") {
      const [a, b] = handles[5];
      for (let j = 0; j < (u < 6 ? 1 : 2); j++) {
        box(a - 7 + j * 8, b - 4, 7, 10, "#fff8cb");
        box(a - 5 + j * 8, b - 2, 4, 3, "#fb504a");
      }
    }
    if (name === "friday") {
      const [a, b] = handles[1],
        button = seat(4) + 15;
      if (u > arrival - 0.4 && u < 7)
        line(a, b, button, deskY - 16, blocked ? "#6debbb" : "#eb7b54", 2);
      box(
        button - 4,
        deskY - 17,
        8,
        4,
        u > press && !blocked ? "#ff584c" : "#79f8be",
      );
    }
    if (name === "vacuum") {
      const b = aisle - 5,
        a = robot;
      const plug = mix(outlet + 46, outlet - 9, repair),
        height = mix(b, deskY - 6, repair);
      const px = pulled ? plug : outlet - 9,
        py = pulled ? height : deskY - 6;
      const hook = caught ? min(outlet + 42, a + 9) : outlet - 9;
      line(outlet + 30, deskY - 2, hook, b, "#201e33", 3);
      line(hook, b, px, py, "#201e33", 3);
      box(px - 4, py - 2, 7, 5, "#fbd575");
      oval(a, b, 17, 8, "#28263b");
      oval(a, b - 4, 16, 6, "#d4e5e0");
      box(a - 4, b - 7, 8, 4, "#289e89");
    }
    if (name === "birthday") {
      box(0, 0, w, h, "rgba(4,8,37," + 0.55 * pulse(u, 2, 3, 4.7, 5.1) + ")");

      const [hx, hy] = handles[carrier],
        table = E(u, 4.1, 4.95);
      const a = mix(hx, mid(3), table),
        b = mix(hy, deskY - 14, table);
      box(a - 19, b, 38, 3, "#ffd494");
      box(a - 15, b - 12, 30, 12, "#bd536c");
      box(a - 15, b - 13, 30, 5, "#fff8d8");
      for (let i = -1; i <= 1; i++) {
        box(a + 9 * i, b - 19, 3, 7, "#73ddff");
        if (u < 7) oval(a + 9 * i, b - 22, 2, 3, "#ffcf53");
      }
    }
    c.restore();
    if (
      name === "deploy" ||
      name === "birthday" ||
      variant.rare ||
      (name === "merge" && variant.ending === 2)
    ) {
      for (let i = 0; i < 114; i++) {
        const f =
          (u - (name === "birthday" ? 5 : 3.34) - (i % 3) * 1.12) / 3.52;
        if (f <= 0 || f > 1) continue;
        const X = mid(i % 4) + sin(i * 13.9) * f * 127 + 7 * sin(f * 14 + i),
          Y = deskY - 24 - 4 * f * (1 - f) * (46 + abs(cos(i)) * 51) + f * 36;
        box(
          X,
          Y,
          2 + round(sin(t * 8 + i)),
          3,
          ["#fd476a", "#ffd044", "#41fff7", "#fbfaf7", "#72f782"][i % 5],
        );
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = (t * 10 + i * 43) % w;
      const y = h * 0.42 + sin(t + i) * 12;
      box(x + 18 * (breeze?.(x / w, y / h) || 0), y, 1, 1, "#fff3b89f");
    }
    c.restore();
  }
  return draw;
}
