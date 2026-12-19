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
  const w = canvas.width,
    h = canvas.height,
    mid = round(w / 2),
    back = round(h * 0.387),
    fy = round(h * 0.624),
    lane = h - 12;
  const main = canvas.getContext("2d"),
    actor = models(make, 2, dark, citizen, 12);
  const small = w < 510,
    radius = min(54, round(w * 0.093)),
    lampXs = [w * 0.134, w * 0.866];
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
  function ring(x, y, r, ry, col) {
    for (let i = 0; i < r * 7; i++) {
      const a = (i * 0.9) / r;
      box(x + cos(a) * r, y + sin(a) * ry, 1, 1, col);
    }
  }
  function glow(x, y, r, col) {
    for (let i = 5; i > 0; i--)
      oval(x, y, (r * i) / 5, (r * i) / 5, col + "1d");
  }
  function flowers(x, y, r, seed) {
    const rand = seeded(seed);
    box(x - r, y, r * 2, 5, "#833b35");
    box(x - r, y, r * 2, 2, "#f38158");
    for (let i = 0; i < r * 2; i++) {
      const X = x + (rand() * 2 - 1) * r,
        Y = y - rand() * 5;
      box(X, Y, 2, 4, rand() < 0.52 ? "#37613f" : "#769542");
      box(X, Y - 1, 2, 2, ["#ff4c4a", "#fff8ca", "#fca530", "#e73567"][i % 4]);
    }
  }
  function tree(x, y, s, seed) {
    const rand = seeded(seed);
    oval(x + 6, y, 22 * s, 5 * s, "#60435262");
    box(x - 3 * s, y - 35 * s, 6 * s, 35 * s, "#623f39");
    line(x, y - 12 * s, x + 10 * s, y - 26 * s, "#7c4731", 3);
    for (let j = 0; j < 68; j++) {
      const a = rand() * 6.28,
        k = sqrt(rand());
      const X = x + cos(a) * k * 17 * s,
        Y = y - 36 * s + sin(a) * k * 17 * s;
      const m = floor(
        clamp(0.54 - (Y - y + 36 * s) / 44 + rand() * 0.45 - 0.23) * 4,
      );
      oval(
        X,
        Y,
        (4 + rand() * 5) * s,
        (3 + rand() * 4) * s,
        ["#265448", "#347354", "#639549", "#93b641", "#ccce57"][m],
      );
      box(X - 1, Y - 3, 3, 2, "#e3ea8169");
    }
    flowers(x, y - 3, 10 * s, seed * 43);
  }
  const windows = [];
  function town(night) {
    c = make(w, h).getContext("2d");
    const rnd = seeded(497),
      gap = min(70, w * 0.114);
    const sky = night
      ? ["#1b214c", "#3a407b", "#6663a1", "#d594ad"]
      : ["#65bdeb", "#8ed8ee", "#bfedf4", "#fff0ca"];
    for (let i = 0; i < 4; i++)
      box(0, back * i * 0.25, w, back * 0.25 + 2, sky[i]);
    oval(mid + gap * 0.58, 12, 7, 7, night ? "#fff0c1" : "#fff7b5");
    for (let i = 0; i < 34; i++)
      box(
        mid + (rnd() - 0.5) * gap * 2,
        rnd() * back * 0.47,
        night ? 1 : 3 + rnd() * 15,
        night ? 1 : 2,
        "#fff9e993",
      );
    for (let j = 0; j < 2; j++)
      for (let x = round(mid - gap - 3); x <= mid + gap + 4; x++) {
        const y = back * 0.52 + j * 6 + 5 * sin(x * 0.084 + j * 2) + rnd() * 3;
        box(x, y, 1, back - y + 2, j ? "#629997" : "#90b7af");
      }
    for (let i = -6; i <= 6; i++) {
      const x = mid + i * 11,
        y = back - 6 - rnd() * 12;
      box(x, y, 11, back - y, "#ffd495");
      box(x + 7, y, 4, back - y, "#bd8369");
      for (let j = 0; j < 5; j++)
        box(x + j - 1, y - j, 13 - j * 2, 1, "#b95844");
      box(x + 3, y + 3, 2, 3, "#446881");
    }
    const clock = mid - gap * 0.41;
    box(clock - 7, 14, 14, back - 15, "#efb577");
    box(clock + 3, 14, 5, back - 15, "#b36049");
    for (let j = 0; j < 11; j++)
      box(clock - 9 + j * 0.74, 14 - j, 19 - j * 1.48, 1, "#427779");
    box(clock, 0, 1, 7, "#614033");
    oval(clock, 21, 5, 5, "#834832");
    oval(clock, 21, 4, 4, "#fff1c8");
    line(clock, 21, clock, 18, "#522d31");
    line(clock, 21, clock + 2, 22, "#522d31");
    const wall = [
      "#f6ae66",
      "#f7d88e",
      "#ec906b",
      "#89bfac",
      "#efa283",
      "#f5c382",
    ];
    for (const d of [-1, 1]) {
      let start = gap;
      for (let n = 0; start < w / 2; n++) {
        const span = round(37 + min(n, 4) * 10 + rnd() * 11),
          x = round(mid + d * start - (d < 0 ? span : 0));
        const y = round(18 - n * 9 - 4 * rnd());
        box(x, y, span, back - y, wall[(n + (d > 0 ? 1 : 3)) % wall.length]);
        box(x, y, 7, back - y, "#93474b54");
        box(x, y - 6, span, 7, "#a54d40");
        box(x, y - 6, span, 2, "#d97449");
        for (let j = 0; j < span; j += 4) box(x + j, y - 4, 2, 3, "#853d38");
        box(x, y, span, 2, "#fff2bb");
        box(x, back - 3, span, 3, "#aa6851");
        for (let j = 0; j < floor(span / 14); j++) {
          const X = x + 6 + j * 14,
            Y = back - 15;
          box(X - 1, Y - 1, 10, 14, "#d0845d");
          oval(X + 4, Y, 4, 4, "#66424a");
          box(X, Y, 9, 13, "#523747");
          box(X + 1, Y, 6, 9, night ? "#e59d5a" : "#557884");
          box(X + 4, Y, 1, 10, "#6f4340");
          for (let top = Y - 19; top > y; top -= 19) {
            box(X - 2, top, 12, 12, "#426965");
            box(X, top, 8, 11, "#fff0bb");
            box(X + 1, top + 1, 6, 9, night ? "#faaa51" : "#466372");
            box(X + 3, top, 1, 11, "#ffe7b0");
            box(X - 1, top + 11, 10, 2, "#ffdda0");
            if (!night && top >= 0) windows.push([X + 1, top + 1]);
            if ((j + n) % 3 === 0) flowers(X + 4, top + 10, 5, n * 51 + j + 4);
          }
        }
        const awn = ["#ce4c40", "#2e9684", "#d84f47", "#e79729"][n % 4];
        for (let k = 0; k < span - 5; k += 6) {
          const X = x + 2 + k,
            col = k % 12 ? awn : "#ffefca";
          box(X, back - 22, 6, 8, col);
          oval(X + 2, back - 14, 3, 2, col);
          box(X, back - 22, 6, 2, "#fffdce60");
        }
        start += span;
      }
    }
    // Warm stone blocks get wider towards the foreground.
    box(0, back, w, h, "#bc8b76");
    let y = back;
    while (y < h) {
      const f = (y - back) / (h - back),
        dy = round(3 + 4 * f);
      let x = -round(rnd() * 18);
      while (x < w) {
        const n = round((7 + f * 10) * (0.72 + rnd() * 0.7));
        box(
          x,
          y,
          n - 1,
          dy - 1,
          ["#e0ad87", "#edc393", "#dfa782", "#f4cd9d", "#edbb91"][
            floor(rnd() * 5)
          ],
        );
        box(x + 1, y, rnd() * (n - 2), 1, "#ffefcc96");
        x += n;
      }
      y += dy;
    }
    for (let j = 0; j < 4; j++)
      ring(mid, fy + 2, radius + 14 + j * 3, 18 + j, "#fff0b875");
    for (let x = 0; x < w; x += 9) box(x, back, 8, 3, "#9d7166");
    for (const side of [-1, 1]) {
      const X = (f) => (side === 1 ? w * (1 - f) : w * f);
      tree(X(0.193), back + 12, small ? 0.67 : 0.93, side + 57);
      if (w > 610) tree(X(0.312), back + 5, 0.67, 359 + side);
      const b = X(0.249);
      if (!small) {
        oval(b, back + 20, 26, 4, "#724d545f");
        for (const d of [-1, 1]) box(b + d * 16, back + 4, 3, 16, "#3e3948");
        for (let j = 0; j < 3; j++) {
          box(b - 20, back + 1 + j * 4, 40, 3, "#804431");
          box(b - 20, back + j * 4, 40, 2, "#d88243");
        }
      }
      const x = X(0.065),
        y = back + 21;
      oval(x + 4, y, 25, 5, "#804f505d");
      box(x - 1, y - 36, 3, 36, "#644232");
      oval(x, y - 9, 13, 5, "#97553c");
      oval(x, y - 11, 13, 4, "#ffe2a6");
      box(x + 4, y - 15, 4, 4, "#fcffdf");
      for (let j = -22; j <= 22; j++) {
        const a = abs(j),
          dy = round(a * 0.46);
        box(
          x + j,
          y - 41 + dy,
          1,
          14 - dy,
          floor((j + 22) / 6) % 2
            ? "#fff0c1"
            : side > 0
              ? "#238578"
              : "#e04439",
        );
      }
      box(x - 1, y - 44, 3, 4, "#ffcc6d");
      for (const d of [-1, 1]) {
        box(x + d * 16, y - 14, 3, 14, "#714333");
        box(x + d * 16 - 3, y - 9, 10, 3, "#9e432e");
      }
      tree(X(0.012), h - 10, small ? 0.72 : 1.04, side + 511);
    }
    if (night) box(0, 0, w, h, "#16174593");
    const layer = c.canvas;
    c = main;
    return layer;
  }
  const day = town(false),
    night = town(true);
  function fountain(t, light, wind) {
    const x = mid,
      y = fy,
      r = radius;
    oval(x + 6, y + 5, r + 6, 13, "#623b425c");
    for (const [dy, col] of [
      [6, "#655267"],
      [4, "#a0796e"],
      [1, "#dcac82"],
      [-1, "#fff0b8"],
    ])
      oval(x, y + dy, r, 11, col);
    oval(x, y - 1, r - 4, 9, "#22658d");
    oval(x, y, r - 5, 8, light > 0.52 ? "#266bac" : "#27bdca");
    for (let j = 0; j < 38; j++) {
      const a = t * 1.2 + j * 4.3;
      box(
        x + sin(a * 0.43) * (r - 9),
        y + cos(j * 4) * 5,
        2 + sin(a) * 2,
        1,
        "#aafff4",
      );
    }
    for (let j = 0; j < 22; j++) {
      const a = 4 + 5 * (j / 22) ** 4;
      box(x - a, y - 22 + j, 2 * a, 1, "#f9d199");
      box(x, y - 22 + j, a, 1, "#b97864");
    }
    oval(x, y - 21, 19, 5, "#9b6157");
    oval(x, y - 23, 20, 5, "#fff3c7");
    oval(x, y - 24, 16, 3, "#42d1df");
    const push = wind?.(0.5, fy / h) || 0;
    for (const d of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const sx = d * (j ? 12 : 0),
          end = d * (j ? min(r - 8, 20 + 6 * j) : 12),
          dy = j === 0 ? 0 : 24;
        for (let n = 0; n < 29; n++) {
          const f = n / 29,
            flow = 4 * f * (1 - f);
          const u = mix(sx, end, f) + push * flow * 6;
          const v = y - 24 + dy * f - flow * (j === 0 ? 18 : 8 + j * 4);
          box(
            x + u,
            v,
            2,
            2,
            (n - floor(t * 32) + 87) % 9 < 4 ? "#efffff" : "#72eaf8",
          );
        }
        if (j) ring(x + end, y, 1 + ((t * 12 + j * 4) % 6), 2, "#c0fff3");
      }
    }
    if (light > 0.2) glow(x, y - 14, 21, "#75ffff");
  }
  function lamp(x, y, f) {
    oval(x + 4, y, 9, 2, "#59334c69");
    box(x - 2, y - 35, 4, 35, "#272c43");
    box(x - 4, y - 5, 8, 6, "#473749");
    box(x - 5, y - 45, 11, 13, "#2b273a");
    box(x - 3, y - 43, 7, 9, "#ffe4a0");
    for (let j = 0; j < 6; j++)
      box(x - 6 + j, y - 45 - j, 13 - 2 * j, 1, "#26243b");
    if (f) {
      c.save();
      c.globalAlpha *= f;
      glow(x, y - 39, 19, "#ffb32f");
      box(x - 2, y - 42, 5, 7, "#fffbc4");
      oval(x, y, 17, 5, "#ffdf6443");
      c.restore();
    }
  }
  function pigeon(x, y, t, z) {
    oval(x + 2, y, 6, 2, "#61445451");
    const v = y - z - 4;
    oval(x, v, 5, 3, "#506384");
    oval(x - 3, v - 1, 3, 2, "#a3afbf");
    oval(x + 4, v - 4, 2, 3, "#284957");
    box(x + 6, v - 4, 2, 1, "#e89137");
    box(x + 4, v - 5, 1, 1, "white");
    if (z > 1)
      for (const d of [-1, 1])
        line(x, v, x + d * 7, v + sin(t * 19) * 9, "#d4d8dc", 3);
  }
  function corgi(x, y, t) {
    const f = t * 17,
      b = abs(sin(f)) * 3;
    oval(x + 2, y, 15, 3, "#44273254");
    for (const d of [-1, 1])
      for (const q of [-1, 1]) {
        const u = x + d * 7 + q * 4 * sin(f),
          v = y - 7 - b;
        box(u, v, 4, 6, "#aa4927");
        box(u, v + 5, 4, 3, "#fff8df");
      }
    y -= b;
    line(x - 9, y - 9, x - 13, y - 14 + cos(f) * 3, "#fff9ce", 4);
    oval(x, y - 9, 11, 6, "#a74929");
    oval(x, y - 10, 10, 5, "#f39936");
    oval(x + 7, y - 10, 5, 6, "#fff6d5");
    box(x + 4, y - 21, 12, 11, "#ef852d");
    for (const d of [4, 12]) {
      box(x + d, y - 25, 4, 7, "#b84c29");
      box(x + d + 1, y - 24, 2, 4, "#ffbc89");
    }
    box(x + 12, y - 17, 2, 2, "#291c2e");
    box(x + 12, y - 14, 7, 4, "#fff1c8");
    box(x + 18, y - 15, 2, 2, "#32233a");
    box(x + 4, y - 11, 7, 2, "#e34131");
  }
  function bicycle(x, y, t, who) {
    const f = x / 10;
    oval(x + 1, y, 31, 3, "#63394354");
    const v = y - 10;
    for (const d of [-1, 1]) {
      const a = x + d * 17;
      for (let j = 0; j < 6; j++)
        line(
          a,
          v,
          a + 9 * sin(f + (j * PI) / 3),
          v - 9 * cos(f + (j * PI) / 3),
          "#fff5dc",
        );
      ring(a, v, 10, 10, "#211f35");
      ring(a, v, 9, 9, "#493344");
    }
    for (const [a, b, u, z] of [
      [-17, 0, -4, -12],
      [-4, -12, 1, 0],
      [1, 0, -17, 0],
      [1, 0, 12, -13],
      [-4, -12, 12, -13],
      [12, -13, 17, 0],
    ])
      line(x + a, v + b, x + u, v + z, "#d22628", 2);
    line(x + 13, v - 11, x + 10, v - 20, "#343046", 2);
    c.drawImage(
      actor(who, PI / 2, -f, 0.24, "bike:12:8:0", 0),
      round(x) - 33,
      round(v) - 46,
    );
    line(x + 10, v - 19, x + 15, v - 19, "#402639", 2);
  }
  function draw(
    t,
    p,
    name,
    clock,
    wind,
    variant = { worker: 0, delay: 0, tempo: 1 },
  ) {
    c.clearRect(0, 0, w, h);
    if (!p) return;
    const u =
      variant.age ??
      clamp((((clock % 15) - variant.delay) * variant.tempo) / 12.46) * 12.46;
    let passing = true;
    const lead = variant.worker,
      phase = pulse(u, 0.72, 3.8, 9.3, 12.25);
    const rain = name === "rain" ? phase : 0,
      evening = name === "lamps" ? phase : 0;
    const light = dark ? 1 : max(evening, rain * 0.71);
    c.save();
    c.imageSmoothingEnabled = false;
    if (p < 1) {
      c.beginPath();
      for (let x = 0; x < w; x += 4) {
        const f = clamp(2 * p - abs(x / w - 0.5) * 1.6 - 0.13 * sin(x * 0.047));
        c.rect(x, h, 4, -round(h * f));
      }
      c.clip();
    }
    c.drawImage(day, 0, 0);
    if (light) {
      c.globalAlpha = light;
      c.drawImage(night, 0, 0);
      c.globalAlpha = 1;
    }
    windows.forEach(([x, y], j) => {
      const k = dark ? 1 : clamp((light - ((j * 37) % 13) * 0.045) * 3);
      if (k) {
        c.globalAlpha = k;
        box(x, y, 5, 8, j % 3 ? "#ffbb58" : "#ffdf89");
        box(x + 2, y, 1, 8, "#a86d55");
      }
    });
    c.globalAlpha = 1;
    if (evening) {
      for (const side of [-1, 1]) {
        const span = round(w * 0.38);
        for (let i = 0; i <= span; i++) {
          const x = side < 0 ? i : w - 1 - i,
            y = 4 + sin((i / span) * PI) * 13;
          c.globalAlpha = evening;
          box(x, y, 1, 1, "#29233e");
          if (i % 13 === 5) {
            const glow = clamp(3 * evening - (2 * i) / span);
            c.globalAlpha = glow * 0.23;
            oval(x, y + 3, 6, 6, "#ffbf57");
            c.globalAlpha = glow;
            oval(x, y + 3, 2, 2, i % 2 ? "#ffbb58" : "#ffec93");
            box(x, y + 2, 1, 2, "#ffffed");
          }
        }
      }
      c.globalAlpha = 1;
    }
    const queue = [];
    const add = (y, paint) => queue.push([y, paint]);
    function person(
      id,
      x,
      y,
      dir,
      walk,
      arms = 0,
      mode = "normal",
      prop = null,
      bob = 0,
    ) {
      if (x < -52 || x > w + 52) return;
      const identity = (id + (passing ? 0 : lead)) % 7;
      add(y, () => {
        const scale = y < fy ? 0.73 : 1,
          top = y - bob;
        oval(x + 4, y + 1, 13 * scale, 3 * scale, "#38264057");
        oval(x, y, 7 * scale, 2, "#40263e58");
        const sprite = actor(
          identity,
          dir,
          walk ? x * 0.25 : 0,
          0,
          mode + ":12:" + (walk ? 8 : 0) + ":0",
          arms,
        );
        c.drawImage(
          sprite,
          round(x - 30 * scale),
          round(top - 48 * scale),
          round(62 * scale),
          round(62 * scale),
        );
        if (prop) prop(x, top);
      });
    }
    // The walking lanes continue across cuts between stories.
    for (let j = 0; j < (small ? 2 : 4); j++) {
      const d = j % 2 ? 1 : -1,
        z = ((t * (24 + 5 * j) + w * (0.18 + 0.31 * j)) % (w + 96)) - 48;
      person(j + 2, d > 0 ? z : w - z, back + 14 + (j % 2) * 6, d * 1.3, true);
    }
    passing = false;
    add(fy, () => fountain(t, light, wind));
    lampXs.forEach((x, j) =>
      add(fy + 1, () =>
        lamp(x, fy + 1, dark ? 1 : E(light, 0.32 + j * 0.29, 0.61 + j * 0.3)),
      ),
    );
    const flush = name === "dog" ? pulse(u, 0, 1.6, 10, 12.45) : 0;
    for (let j = 0; j < 3; j++) {
      const x = w * 0.72 + j * 12 + sin(t * 0.72 + j) * 8;
      add(fy + 14, () =>
        pigeon(
          x + flush * w * 0.42,
          fy + 14 + sin(j * 3 + t) * 3,
          t,
          flush * h * 0.7,
        ),
      );
    }
    if (name === "photo") {
      const stand = E(u, 0, 3.42),
        out = E(u, 9.26, 12.43);
      const shot = pulse(u, 3.1, 4, 8.35, 8.94);
      const x = mix(-33, w * 0.324, stand) - (0.324 * w + 48) * out;
      person(
        0,
        x,
        lane - 6,
        1.21 - 2.46 * E(u, 8.81, 9.48),
        stand < 1 || out > 0,
        shot,
        shot ? "photo" : "normal",
        (a, b) => {
          if (shot > 0.12) {
            const X = a + 11,
              Y = b - 21;
            box(X - 5, Y - 4, 12, 9, "#242438");
            box(X - 3, Y - 6, 4, 2, "#4c4660");
            oval(X + 4, Y, 3, 3, "#7896aa");
            for (const at of [5.06, 7.36]) {
              const k = pulse(u, at, at + 0.08, at + 0.12, at + 0.33);
              if (k) {
                glow(X + 3, Y, 17 * k, "#fffcc9");
                box(X + 3, Y - 8 * k, 1, 16 * k, "white");
                box(X - 6 * k, Y, 17 * k, 1, "white");
              }
            }
          }
        },
      );
      for (let j = 0; j < 2; j++) {
        const a = E(u, 0.2 + j * 0.24, 3.5 + j * 0.23),
          b = E(u, 8.91 + j * 0.43, 12.07 + j * 0.36);
        const x = mix(w + 38, w * 0.6 + 27 * j, a) + (w * 0.44 + 35) * b;
        person(
          j + 1,
          x,
          lane - 11 + j * 5,
          -1.34 + 0.85 * shot + 2.55 * b,
          a < 1 || b > 0,
          shot * (0.72 + 0.17 * sin(t * 4 + j)),
        );
      }
    } else if (name === "bike") {
      const x = mix(-55, w + 55, u / 12.46);
      const y = lane - 17 + 22 * pulse(u, 3.1, 5.45, 7.05, 9.33);
      const a = mix(w + 30, -30, u / 12.46);
      person(
        4,
        a,
        max(fy + 15, lane - 19),
        -1.25,
        true,
        0.71 * pulse(u, 4.7, 5.38, 6.7, 7.23),
      );
      add(y, () => bicycle(x, y, t, lead));
    } else if (name === "dog") {
      const x = mix(-45, w + 36, E(u, 1.47, 10.18));
      for (let j = 0; j < 9; j++) {
        const a = w * 0.51 + min(w * 0.159, 90) * sin(j * 11.3),
          b = lane - 8 + cos(j * 8) * 7;
        const f = clamp((x - a + 64) / max(120, w * 0.49));
        add(f ? lane + 38 : b, () =>
          pigeon(
            a + f * (w - a + 55) - (a + 45) * (1 - E(u, 0, 1.92 + j * 0.14)),
            b,
            t + j,
            f * (h * 0.62 + j * 5) + 14 * sin(PI * f),
          ),
        );
      }
      add(lane - 4, () =>
        corgi(x, lane - 4 - 11 * sin(PI * E(u, 5.05, 5.82)), t),
      );
      person(
        0,
        mix(-54, w + 40, E(u, 2.52, 12.4)),
        lane - 14,
        1.21,
        true,
        0.53 * pulse(u, 4.27, 5, 6, 6.68),
      );
    } else if (name === "busker" || name === "juggle") {
      const music = name === "busker",
        a = E(u, 0, 2.58),
        b = E(u, 9.56, 12.42);
      const x = mix(-44, w * 0.359, a) - (0.36 * w + 44) * b;
      const perform = pulse(u, 2.11, 2.8, 9.12, 9.73);
      const beat = 0.5 + 0.5 * sin(u * 6);
      person(
        0,
        x,
        lane - 7,
        mix(1.2, 0.22, perform) - 2.5 * E(u, 9.31, 9.85),
        a < 1 || b > 0,
        music ? beat : 0.43 + 0.15 * sin(u * 7),
        music ? "accordion" : "normal",
        (x, y) => {
          if (music) {
            const r = 8 + round(beat * 4);
            box(x - r, y - 22, r * 2, 13, "#712d38");
            for (let j = -r + 3; j < r - 2; j += 3)
              box(x + j, y - 21, 1, 11, "#e79555");
            box(x - r, y - 21, 4, 10, "#fff9d8");
            for (let j = 0; j < 4; j++)
              box(x - r, y - 21 + j * 3, 2, 1, "#171f3a");
            if (perform > 0.6)
              for (let j = 0; j < 3; j++) {
                const f = (t * 0.64 + j / 3) % 1;
                oval(x + 15 + f * 15, y - 26 - f * 28, 2, 1, "#422d55");
                box(x + 17 + f * 15, y - 33 - f * 28, 1, 7, "#422d55");
                box(x + 18 + f * 15, y - 33 - f * 28, 3, 2, "#422d55");
              }
          } else
            for (let j = 0; j < 3; j++) {
              const phase = (u * 0.64 + j / 3) % 1;
              const f = (phase * 2) % 1,
                side = phase < 0.5 ? 1 : -1;
              const X = x + side * (mix(-8, 14, f) - 6 * E(f, 0.84, 1)),
                Y = y - 17 - 4 * f * (1 - f) * 39 * perform;
              oval(X, Y, 4, 4, "#443050");
              oval(X, Y - 1, 3, 3, ["#fd4735", "#ffbd22", "#43e1d6"][j]);
              box(X - 1, Y - 3, 2, 2, "#fffccf");
            }
        },
      );
      for (let j = 0; j < 3; j++) {
        const f = E(u, 0.54 + j * 0.58, 3.79 + j * 0.68),
          e = E(u, 8.84 - j * 0.21, 12.39 - j * 0.35);
        const X = mix(w + 33, w * 0.56 + j * 29, f) + (w * 0.46 + 34) * e;
        person(
          j + 1,
          X,
          lane - 9 + (j % 2) * 7,
          -1.34 + 2.6 * E(u, 8.44 - j * 0.21, 9.27 - j * 0.21),
          f < 1 || e > 0,
          pulse(u, 5, 5.73, 8, 8.61) * (0.48 + 0.25 * sin(t * 7 + j)),
        );
      }
    } else if (name === "rain") {
      for (let j = 0; j < 4; j++) {
        const x = (0.19 + 0.205 * j) * w,
          y = lane - 4 + sin(j * 7) * 4;
        oval(x, y, 21 * rain, 4 * rain, "#578499bf");
        if (rain > 0.2) ring(x, y, (t * 12 + j) % 15, 2, "#ddf8ff");
      }
      for (const d of [1, -1]) {
        const f = clamp((u - (d < 0 ? 0.38 : 0)) / 11.94);
        const X = mix(-38, w + 38, d > 0 ? f : 1 - f);
        person(
          d > 0 ? 0 : 4,
          X,
          d < 0 ? max(fy + 15, lane - 18) : lane + 4,
          d * 1.29,
          true,
          0.38,
          "hold",
          (x, y) => {
            const k = pulse(u, 1.48, 2.64, 10.35, 11.46);
            if (!k) return;
            const a = x + d * 7,
              b = y - 18 - 27 * k;
            line(a, y - 15, a, b, "#443044", 2);
            for (let j = -22; j <= 22; j++) {
              const q = sqrt(max(0, 1 - (j / 22) ** 2));
              box(
                a + j * k,
                b - 10 * q,
                2,
                11 * q + 2,
                (abs(j) < 9 ? ["#ff794e", "#ffc847"] : ["#d8344b", "#e89227"])[
                  d > 0 ? 0 : 1
                ],
              );
            }
            box(a, b - 13, 2, 4, "#50323f");
          },
        );
      }
    } else if (name === "lamps") {
      const f = pulse(u, 1.17, 4.6, 8.38, 11.46);
      for (const d of [-1, 1]) {
        const x = mix(d < 0 ? -42 : w + 42, mid + d * 15, f);
        person(
          d < 0 ? 0 : 2,
          x,
          lane - 6,
          -1.25 * d + 2.5 * d * E(u, 7.97, 8.88),
          f < 1,
          0.22 * f,
        );
      }
      if (f > 0.9)
        add(lane + 5, () => {
          const y = lane - 49 + sin(t * 3) * 2;
          oval(mid - 3, y, 3, 3, "#ff4864");
          oval(mid + 3, y, 3, 3, "#ff4864");
          for (let j = 0; j < 6; j++)
            box(mid - 5 + j, y + j, 11 - 2 * j, 1, "#ff4864");
        });
    } else if (name==="balloons") {
      const x =
        mix(-47, w * 0.41, E(u, 0, 3.9)) + (w * 0.6 + 55) * E(u, 8.9, 12.43);
      person(0, x, lane - 3, 1.12, true, 0.3, "hold", (x, y) => {
        for (let j = 0; j < 6; j++) {
          const f = j === 4 ? E(u, 5.28, 9.64) : 0;
          const X = x + 7 + cos(j * 2.39) * 16 + sin(t * 3 + j) * 3 + f * 73,
            Y = y - 60 + sin(j * 2.39) * 12 + cos(t * 3 + j) * 2 - f * 80;
          line(mix(x + 8, X, f), y - 17 - f * 98, X, Y + 6, "#fdf2d1");
          oval(
            X,
            Y,
            7,
            9,
            ["#fc4e4b", "#f9bc23", "#5180f7", "#37b995", "#ec578d", "#9654d0"][
              j
            ],
          );
          box(X - 3, Y - 5, 2, 4, "#fff6bf");
        }
      });
      const a = E(u, 1.15, 4.77),
        b = E(u, 7.86, 11.87);
      person(
        2,
        mix(w + 45, w * 0.6, a) + (w * 0.43 + 52) * b,
        lane - 4,
        -1.18 + 2.4 * E(u, 7.62, 8.16),
        a < 1 || b > 0,
        pulse(u, 5.06, 5.53, 7.14, 7.7) * 0.83,
      );
    }
    queue.sort((a, b) => a[0] - b[0]).forEach(([, paint]) => paint());
    if (rain) {
      c.globalAlpha = rain * 0.64;
      for (let i = 0; i < w * 0.37; i++) {
        const x =
            (i * 93.11 + sin(i * 45.4) * w * 0.77 + 2 * w - ((t * 41) % w)) % w,
          y = (i * 27.42 + t * (190 + (i % 57))) % (h + 12);
        line(x, y, x - 2, y + 7, "#d8fbff");
      }
    }
    c.restore();
  }
  return draw;
}
