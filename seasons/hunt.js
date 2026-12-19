import { models } from "./models.js";
const { sin, cos, abs, min, max, round, floor, sqrt, PI } = Math;
const clamp = (x) => max(0, min(1, x)),
  mix = (a, b, k) => a + (b - a) * k;
function ease(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
const E = (t, a, b) => ease((t - a) / (b - a)),
  arc = (f) => 4 * clamp(f) * (1 - clamp(f));
function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Local +Y is the gaze direction. Knees, elbows and coat follow the walk cycle.
function costume(box, id, pose, gear, raise, g, k) {
  const hunter = id === 0,
    vampire = id === 1,
    wolf = id === 2,
    stone = id === 3;
  const crouch = pose / 5,
    low = crouch * (hunter ? 5 : 3),
    bob = abs(g) * 0.72 - low;
  const body = (x, y, z, w, d, h, c) =>
    box(x, y + crouch * max(0, z - 6) * 0.27, z + bob, w, d, h, c);
  const boot = hunter
    ? "39202c"
    : vampire
      ? "2d1f48"
      : wolf
        ? "29223e"
        : "41405b";
  const coat = hunter
    ? "754030"
    : vampire
      ? "3a234f"
      : wolf
        ? "50354e"
        : "76708a";
  const bright = hunter
    ? "c38154"
    : vampire
      ? "b35183"
      : wolf
        ? "9a91aa"
        : "b1acc0";
  const limb = wolf || stone;
  for (const d of [-1, 1]) {
    const stride =
        g * d * (limb ? 3.2 : 2.45) * (1 - crouch * 0.68) +
        (hunter ? crouch * (d === 1 ? 4.3 : -2.7) : 0),
      rise = max(0, d * k) * abs(g) * 2;
    box(d * 1.72, stride + 0.55, rise, 2.7, 3.8, 1.9, boot);
    box(d * 1.72, stride, 1 + rise, 2.6, 2.65, 3, coat);
    box(
      d * 1.72,
      stride * 0.55 + crouch,
      3.25 - low * 0.37,
      2.6,
      2.8,
      3.9 - low * 0.27,
      boot,
    );
    if (limb)
      for (let j = -1; j < 2; j++)
        box(d * 1.72 + j * 0.83, stride + 2.55, rise, 0.55, 1, 0.85, "fee6c1");
    if (hunter || vampire) {
      for (let i = 0; i < 5; i++) {
        const y = -2.3 - i * (vampire ? 1.26 : 0.87) + d * g * 0.73;
        body(
          d * (1.9 + i * 0.42),
          y,
          9.5 - i * 1.58,
          4.2 + i * 0.55,
          2.2,
          2.6,
          vampire
            ? i === 4
              ? "ff435e"
              : "912343"
            : i === 4
              ? "b85b30"
              : "552d30",
        );
      }
    }
  }
  body(0, 0, 5.4, 6.1, 4.8, 6.4, coat);
  body(0, 0.15, 9, limb ? 9 : 7, 5.4, 4, coat);
  if (hunter || vampire) {
    body(0, 0, 6.7, 7, 5.5, 1.15, boot);
    body(0, 2.94, 6.7, 2, 0.6, 1.3, "ffca59");
    body(
      0,
      2.87,
      8.1,
      vampire ? 3.4 : 1.55,
      0.65,
      4.8,
      vampire ? "fff7da" : "e7ae6b",
    );
    body(0, -0.3, 11.4, 8.3, 6.45, 1.78, vampire ? "ee304d" : "b12d35");
  } else {
    body(0, 2.6, 8.5, 4.7, 1.5, 4.5, bright);
    body(0, 3.6, 10.5, 2.2, 1.2, 1.9, stone ? "ff7327" : "ffd18b");
    for (const d of [-1, 1]) body(d * 4, 0, 11.4, 3.1, 4, 3.2, bright);
  }
  for (const d of [-1, 1]) {
    const lift = raise * (d > 0 || limb ? 1 : 0.7);
    const elbow = 1.2 - d * g * (1 - raise) * 1.8 + lift * 2;
    body(d * 3.94, elbow * 0.48, 8.15 + lift * 1.2, 2.65, 3.2, 4.2, coat);
    body(d * 3.94, elbow, 6.1 + lift * 3.2, 2.5, 3.2, 3.1, bright);
    body(d * 3.91, elbow + 1.6, 5.78 + lift * 3.7, 2.6, 2.4, 2.25, boot);
    if (limb)
      for (let i = -1; i <= 1; i++)
        body(
          d * 4 + i * 0.9,
          elbow + 2.84,
          5 + lift * 3.7,
          0.58,
          1.3,
          2.1,
          "fff1c8",
        );
  }
  if (wolf) {
    for (const d of [-1, 1]) {
      body(d * 4, -1, 12, 4, 5, 4, "514660");
      body(d * 4.5, -1, 15, 2.4, 3.8, 2, "aaa4bb");
      body(d * 5.5, 1.3, 10.2, 2, 2, 4, "77708b");
    }
  }
  const face = hunter
    ? "e69961"
    : vampire
      ? "e7daef"
      : wolf
        ? "756484"
        : "8d88ad";
  body(0, 0.7, 13, 7.2, 6.6, 5.95, face);
  body(0, -1.7, 13.3, 7.7, 4.3, 6.1, boot);
  for (const d of [-1, 1]) {
    body(d * 1.89, 4.1, 15.2, 1.64, 0.75, 1.61, "251930");
    body(
      d * 1.85,
      4.52,
      15.52,
      1.06,
      0.48,
      0.96,
      hunter ? "fff4c2" : vampire ? "fc1450" : "ffcb39",
    );
    body(d * 2.35, 4.18, 16.79, 2.32, 0.68, 0.67, boot);
    if (limb) {
      for (let i = 0; i < 4; i++)
        body(
          d * (2.5 + i * 0.38),
          0,
          17 + i * 1.32,
          2.65 - i * 0.6,
          3 - i * 0.53,
          1.63,
          i === 3 ? "ffe89b" : boot,
        );
      body(d * 3.28, 1.35, 13.2, 2.3, 4, 3.2, bright);
    } else if (vampire) {
      body(d * 3.41, 1.35, 15, 1.1, 2.8, 4, "241632");
      body(d * 1.1, 4.25, 12.85, 0.75, 0.9, 1.47, "fffde1");
      body(d * 4, -2, 12.65, 2.26, 3.4, 3.6, "ae1845");
    }
  }
  if (hunter) {
    body(0, 3.8, 12, 6.6, 1, 1.66, "45232b");
    body(0, -0.55, 17.92, 12.9, 9.12, 1.1, "362037");
    body(0, -0.55, 18.96, 12.96, 9.13, 0.37, "de8a58");
    body(0, 4.37, 14.4, 1.22, 1.15, 1.51, "ffca89");
    body(0, 0.2, 19.12, 8.8, 7.1, 1.4, "a6452e");
    body(0, -0.05, 19.7, 7.85, 6.65, 2.8, "543142");
    body(0, 0.1, 22.35, 6.94, 5.83, 0.58, "e09365");
    body(3.96, 2.5, 18.7, 1.7, 1.7, 1.4, "ffda74");
    for (let j = 0; j < 5; j++)
      body(
        2,
        -3.6 - j * 1.85,
        11.4 + sin(g * 2 + j) * 1.12,
        2.3,
        2.5,
        1.1,
        j === 4 ? "ff7753" : "d62f3f",
      );
  } else if (vampire) {
    body(0, 0.35, 18.1, 8.18, 7.5, 2.58, "281b40");
    body(0, 4.1, 17.3, 2.1, 0.92, 1.6, "362344");
    body(0, 4.5, 13.68, 3.6, 0.65, 0.64, "aa2453");
  } else {
    body(
      0,
      4.6,
      12.3,
      4.62,
      wolf ? 5.8 : 2.6,
      2.61,
      wolf ? "d6d1de" : "696183",
    );
    if (wolf)
      for (const d of [-1, 1])
        body(d * 1.6, 6.6, 10.8, 0.85, 1.4, 2.6, "fff6ce");
    body(0, wolf ? 7.53 : 5.5, 14, 2.55, 1.7, 1.43, "2b1d36");
    if (wolf)
      for (let i = 0; i < 5; i++)
        body(
          sin(i + g),
          -3.1 - i * 1.95,
          6 + i * 0.92 + g,
          2.74,
          2.65,
          2.6,
          i === 4 ? "ebbf91" : "655273",
        );
  }
}

const palettes = {
  vampire: [
    "#201640",
    "#794283",
    "#ff9c99",
    "#46254f",
    "#271737",
    "#aa6585",
    "#ffcb7a",
  ],
  wolf: [
    "#101b42",
    "#32689c",
    "#92e5e8",
    "#29435f",
    "#101c36",
    "#668aa6",
    "#ffbc75",
  ],
  ghost: [
    "#14193e",
    "#326175",
    "#8bf3cc",
    "#29505f",
    "#171e37",
    "#638c86",
    "#9affea",
  ],
  gargoyle: [
    "#2c1633",
    "#9b405d",
    "#fdac68",
    "#582c44",
    "#2b162d",
    "#a76765",
    "#ffae52",
  ],
};
export function prepare(canvas, make, dark) {
  const w = canvas.width,
    h = canvas.height,
    ground = round(h * 0.825),
    horizon = round(h * 0.56);
  const main = canvas.getContext("2d"),
    actor = models(make, 2, true, costume);
  let c = main,
    worldTime = 0;
  const rect = (x, y, b, d, color) => {
    c.fillStyle = color;
    c.fillRect(round(x), round(y), round(b), round(d));
  };
  function oval(x, y, rx, ry, col) {
    if (rx <= 0 || ry <= 0) return;
    for (let j = -floor(ry); j <= ry; j++) {
      const v = round(rx * sqrt(1 - (j * j) / (ry + 0.24) ** 2));
      rect(x - v, y + j, 2 * v + 1, 1, col);
    }
  }
  function line(x, y, a, b, col, r = 1) {
    r = Math.max(r, 2);
    const n = max(1, round(max(abs(x - a), abs(y - b))));
    for (let i = 0; i <= n; i++)
      rect(mix(x, a, i / n), mix(y, b, i / n), r, r, col);
  }
  function glow(x, y, r, col) {
    for (let i = 5; i >= 1; i--)
      oval(x, y, (r * i) / 5, (r * i) / 5, col + (i === 1 ? "43" : "19"));
  }
  function spire(x, y, r, height, wall, roof, window) {
    rect(x - r, y - height, 2 * r, height, wall);
    rect(x - r, y - height, r * 0.6, height, roof);
    rect(x - r - 1, y - height, 2 * r + 2, 2, roof);
    for (let j = 0; j < r * 2.6; j++) {
      const l = round((r + 2) * (1 - j / (r * 2.6)));
      rect(x - l, y - height - j, 2 * l + 1, 1, roof);
      if (l > 2) rect(x + l - 2, y - height - j, 1, 1, "#e895983d");
    }
    rect(x, y - height - r * 2.6 - 5, 1, 7, roof);
    for (let j = 5; j < height - 2; j += 9)
      for (let d = -1; d <= 1; d += 2) {
        const u = x + d * round(r * 0.42);
        rect(u - 1, y - height + j, 2, 4, roof);
        if (sin(j * x + d) > -0.17) rect(u, y - height + j, 1, 3, window);
      }
  }
  const moonX = round(w * 0.545),
    moonY = round(h * 0.238);
  const locationFor = (name) =>
    ({
      necromancer: "ghost",
      spider: "wolf",
      horseman: "gargoyle",
      witch: "vampire",
      swamp: "ghost",
      golem: "gargoyle",
      pack: "wolf",
      king: "vampire",
    })[name] || name;
  function background(name) {
    name = locationFor(name);
    const layer = make(w, h);
    c = layer.getContext("2d");
    const [sky, dusk, base, wall, ink, light, lit] = palettes[name];
    const rand = random(981 + name.length * 13 + name.charCodeAt(0));
    const ramp = (a, b, f) =>
      "#" +
      [1, 3, 5]
        .map((i) =>
          round(
            mix(
              parseInt(a.slice(i, i + 2), 16),
              parseInt(b.slice(i, i + 2), 16),
              clamp(f),
            ),
          )
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    for (let y = 0; y <= horizon + 4; y++) {
      const f = y / horizon;
      rect(
        0,
        y,
        w,
        1,
        f < 0.46
          ? ramp(sky, dusk, f / 0.46)
          : ramp(dusk, base, (f - 0.46) / 0.54),
      );
    }
    for (let i = 0; i < w * 0.3; i++) {
      const x = rand() * w,
        y = rand() * h * 0.39;
      rect(x, y, 1, 1, "#ffeac4b2");
      if (i % 18 === 0) {
        rect(x - 1, y, 3, 1, "#ffe1cf90");
        rect(x, y - 1, 1, 3, "#ffe1cf90");
      }
    }
    const r = round(h * 0.156);
    glow(moonX, moonY, r * 2.34, base);
    oval(
      moonX,
      moonY,
      r,
      r,
      name === "gargoyle" ? "#ffe09b" : name === "wolf" ? "#e2ffff" : "#fff0c9",
    );
    if (name === "gargoyle")
      oval(moonX - 2, moonY - 1, r - 2, r - 2, "#702942");
    else
      for (let j = 0; j < 12; j++)
        oval(
          moonX + sin(j * 3.61) * r * 0.65,
          moonY + sin(j * 1.8) * r * 0.53,
          rand() * 3 + 1,
          rand() * 2 + 1,
          "#b68bb132",
        );
    for (let i = 0; i < w / 3; i++) {
      const x = rand() * w,
        y = rand() * h * 0.51;
      rect(
        x,
        y,
        rand() * 37 + 3,
        1 + rand() * 2,
        i % 4 ? "#f3d9d522" : "#2a244429",
      );
    }
    for (let l = 0; l < 3; l++)
      for (let x = 0; x < w; x++) {
        const y =
          horizon -
          (0.5 +
            0.2 * cos(x * 0.053 + l) +
            0.18 * sin(x * 0.014 + l * 3) +
            0.12 * sin(x * 0.118) +
            0.04 * rand()) *
            h *
            (0.34 - l * 0.09);
        rect(x, y, 1, horizon - y + 3, [wall + "6c", wall + "aa", wall][l]);
      }
    if (name === "vampire" || name === "gargoyle") {
      const x = w * (name === "vampire" ? 0.77 : 0.26);
      for (const [offset, width, height] of [
        [-50, 6, 16],
        [32, 9, 24],
        [13, 12, 29],
        [-14, 9, 39],
        [-34, 7, 26],
        [0, 6, 21],
        [49, 5, 14],
      ]) {
        spire(x + offset, horizon, width, height, wall, ink, lit);
      }
      for (let j = 0; j < w / 17; j++) {
        const a = rand() * w;
        if (abs(a - x) > 55)
          spire(
            a,
            horizon + 2,
            3 + floor(rand() * 5),
            6 + rand() * 11,
            wall,
            ink + "a8",
            lit,
          );
      }
    }
    function fir(x, y, s, color) {
      rect(x - 1, y - s, 2, s, color);
      for (let i = 0; i < s - 4; i++) {
        const a = (i * 0.185 + 1) * (1 - (i % 10) * 0.044);
        rect(x - a, y - s + i, a * 2, 1, color);
      }
    }
    for (let i = 0; i < w * 0.25; i++) {
      const x = rand() * w;
      if (name === "wolf" || name === "ghost" || x < w * 0.12 || x > w * 0.88)
        fir(x, horizon + 5, (0.08 + rand() ** 2 * 0.25) * h, ink + "b5");
    }
    // The seams converge toward the horizon. Patches of moonlight break up the road.
    const forest = name === "wolf" || name === "ghost";
    rect(0, horizon, w, h - horizon, ramp(ink, light, 0.29));
    let y = horizon + 2;
    while (y < h) {
      const f = (y - horizon) / (h - horizon),
        dy = round(2 + 5 * f),
        len = 9 + floor(f * 23);
      let x = -rand() * len;
      while (x < w) {
        const bw = round(len * (0.78 + rand() * 0.65)),
          center = 1 - min(1, abs((x - moonX) / w) * 2.8);
        const tone =
          0.31 +
          0.15 * center +
          0.2 * rand() +
          0.085 * cos(x * 0.054 + y * 0.22) -
          0.085 * f;
        rect(x, y, bw - 1, dy - 1, ramp(ink, light, tone));
        rect(x + 1, y, min(bw - 3, rand() * bw), 1, light + "85");
        if (forest) {
          for (let j = 0; j < 4; j++)
            rect(
              x + rand() * bw,
              y + rand() * dy,
              2 + rand() * 12,
              1,
              wall + "86",
            );
        } else if (rand() > 0.74)
          rect(x + 3, y + 1, rand() * 6, 1, "#ffe6e53c");
        x += bw;
      }
      y += dy;
    }
    for (let i = 0; i < w * 0.3; i++) {
      const y = horizon + rand() * (h - horizon);
      const x = moonX + (rand() - 0.5) * (y - horizon + 24) * 2.3;
      rect(x, y, rand() * 11, 1, i % 4 ? "#f6fff51f" : "#ecd6c945");
    }
    for (let i = 0; i < w * 0.51; i++) {
      const x = rand() * w,
        y = rand() > 0.42 ? h - rand() ** 2 * 13 : horizon + rand() * 5;
      const blade = 1 + rand() * (forest ? 9 : 4);
      rect(x, y, rand() * 8, 2, ink + "99");
      if (forest || rand() > 0.57)
        line(x, y, x + rand() * 4 - 2, y - blade, ink);
      if (i % 3 === 0) rect(x, y - blade, 2, 1, lit + "ac");
    }
    if (name === "ghost") {
      for (let x = 0; x < w; x += 16 + rand() * 12) {
        const y = horizon + rand() * 4,
          s = rand() * 11 + 6;
        if (rand() > 0.52) {
          rect(x, y - s, 3, s, ink);
          rect(x - 4, y - s + 4, 11, 3, ink);
        } else {
          oval(x, y - s + 5, 5, 5, ink);
          rect(x - 5, y - s + 5, 11, s - 4, ink);
          rect(x - 3, y - s + 4, 6, 1, light);
        }
      }
    } else {
      for (let x = 0; x < w; x += 9) {
        rect(x, horizon - 8, 1, 10, ink);
        rect(x - 1, horizon - 8, 3, 2, ink);
        rect(x, horizon - 10, 1, 2, ink);
      }
      rect(0, horizon - 5, w, 1, ink);
      rect(0, horizon, w, 2, ink);
    }
    for (const side of [-1, 1]) {
      const x = side < 0 ? 0 : w - 1,
        d = -side;
      if (name === "wolf" || name === "ghost") {
        for (let j = 0; j < 5; j++)
          fir(x + d * rand() * w * 0.18, horizon + 12, 42 + rand() * 57, ink);
        for (let i = 0; i < 22; i++) {
          const a = x + d * (rand() ** 2 * w * 0.115),
            b = horizon + rand() * 25;
          rect(a - 3, b - 6, 7, 7, ink);
          rect(a - 2, b - 6, 6, 1, light);
        }
      } else {
        const edge = min(59, w * 0.085);
        for (let y = 0; y < horizon + 16; y += 6) {
          const len = edge * (0.55 + 0.47 * (1 - clamp(y / 32)) ** 2);
          rect(x + (side > 0 ? -len : 0), y, len + 2, 6, ink);
          rect(x + d * (len - 5), y, 5, 5, wall);
          rect(x + d * len, y, 1, 5, light);
        }
        for (let i = 0; i < edge; i++) {
          const length = round(41 * (1 - i / edge) ** 1.5);
          rect(x + d * (edge * 0.6 + i), 0, 1, length, ink);
          if (length > 2) rect(x + d * (edge * 0.6 + i), length, 1, 2, wall);
        }
        rect(x + d * edge - 5, 13, 11, 28, "#961f47");
        rect(x + d * edge + 2, 13, 2, 27, "#ed6e5f");
        rect(x + d * edge, 20, 1, 12, "#ffd67d");
        rect(x + d * edge - 3, 24, 7, 1, "#ffd67d");
      }
    }
    if (dark) rect(0, 0, w, h, "#08072235");
    c = main;
    return layer;
  }
  function flame(x, y, t, col) {
    const f = sin(t * 12 + x) * 2 + sin(t * 17) * 1.3;
    glow(x, y, 16 + f, col);
    oval(x, y, 3, 4, col);
    rect(x - 1, y - 6 - f, 3, 6 + f, col);
    rect(x + 1, y - 9 - f, 1, 7, col);
    rect(x - 1, y - 2, 2, 6, "#fff9c9");
  }
  function bat(x, y, t, s, col) {
    const wave = sin(t * 15 + x * 0.012);
    for (const d of [-1, 1]) {
      for (let j = 1; j <= s; j++) {
        const q = j / s,
          v = y + s * (0.54 * q * wave - 0.27 * sin(PI * q));
        rect(
          x + d * j,
          v,
          1,
          1 + (1 - q) * s * (0.22 + 0.26 * abs(sin(q * 6))),
          col,
        );
      }
    }
    rect(x - 1, y - 1, 3, 4, col);
  }
  function atmosphere(t, name, breeze) {
    name = locationFor(name);
    const col = palettes[name][6],
      ink = palettes[name][4];
    for (let j = 0; j < 40; j++) {
      const x = ((j * 153.6 + t * (8 + (j % 5))) % (w + 120)) - 62,
        y = h * (0.47 + 0.15 * sin(j * 3.1)) + sin(t + j) * 2;
      const drift = breeze ? breeze(x / w, y / h) : 0;
      oval(
        x + drift * 28,
        y - abs(drift) * 9,
        20 + (j % 8) * 5,
        1 + (j % 4),
        "#efdafe13",
      );
    }
    for (let i = 0; i < 5; i++) {
      const x = ((t * 23 + i * 23) % (w + 224)) - 152;
      bat(
        x,
        h * (0.18 + 0.08 * sin(i * 8)) + sin(t * 2 + i) * 4,
        t + i,
        4 + (i % 3),
        ink,
      );
    }
    for (const d of [-1, 1]) {
      const x = d < 0 ? w * 0.089 : w * 0.911,
        y = h * 0.69;
      oval(x + 3, y, 13, 3, "#17112788");
      rect(x - 6, y - 5, 13, 6, ink);
      rect(x - 4, y - 27, 9, 24, ink);
      rect(x - 3, y - 24, 2, 16, "#855669");
      rect(x - 7, y - 29, 15, 4, ink);
      rect(x - 5, y - 26, 11, 1, col);
      flame(x, y - 34, t + d, col);
      for (let k = 0; k < 8; k++) {
        const v = (t * 0.63 + k * 0.127) % 1;
        rect(x + sin(v * 9 + k * 2) * 6, y - 36 - v * 26, 1, 1, col);
        rect(x + sin(k * 24 + t * 0.8) * 7, y + 6 + k * 2, 4, 1, col + "5b");
      }
    }
  }
  function shadow(x, y, z = 0, r = 17) {
    oval(x + 5, y + 2, r + 4, 4, "#130c2a55");
    oval(x, y, r * (1 - clamp(z / 112) * 0.6), 3, "#110b24aa");
  }
  // Feet share a common ground plane. The weapons pivot around the leading hand.
  function hunter(x, y, d, t, walk, aim, duck = 0, weapon = "bow", jump = 0) {
    // Keep the hunter in the shot between fights. His patrol and stride
    // are sampled in world time, even while the next backdrop rolls in.
    const patrol = 1 - E(t, 0, 1.32) + E(t, 12.58, 15);
    if (patrol > 0) {
      const road = w * (0.215 + 0.056 * sin(worldTime * 0.85));
      x = mix(x, road, patrol);
      y = mix(y, ground, patrol);
      d = mix(d, 1, patrol);
      walk = worldTime * 9.5;
      if (patrol > 0.78) weapon = "blade";
    }
    c.save();
    c.globalAlpha = heroAlpha;
    shadow(x, y, jump);
    const v = y - jump,
      handY = v - 15 - aim * 4 + duck * 7,
      handX = x + d * (9 + duck * 3);
    c.drawImage(
      actor(0, d * 0.88, walk, duck, weapon, aim),
      round(x) - 30,
      round(v) - 48,
    );
    if (weapon === "bow") {
      line(handX - d * 8, handY + 2, handX + d * 12, handY - 2, "#35192a", 3);
      line(handX - d * 6, handY + 1, handX + d * 11, handY - 3, "#ffbd61");
      for (const i of [-1, 1]) {
        line(
          handX + d * 4,
          handY - 2,
          handX + d * 8,
          handY + i * 7 - 1,
          "#eeeeff",
          2,
        );
        line(handX - d * 3, handY, handX + d * 8, handY + i * 7, "#c77855");
      }
      rect(handX + d * 12, handY - 3, 3, 3, "#abfcff");
    } else if (weapon === "lantern") {
      const a = handX + d * 5;
      line(handX, handY, a, handY - 3, "#fbcd7e", 2);
      rect(a - 4, handY - 3, 9, 12, "#42263a");
      rect(a - 3, handY - 1, 7, 8, "#ffc35c");
      rect(a - 1, handY, 3, 6, "#fffce2");
      glow(a, handY + 3, 11 + 2 * sin(t * 9), "#ffb04e");
    } else {
      const angle = mix(0.38 + duck * 1.21, 2.48, aim),
        endX = handX + sin(angle) * 24 * d,
        endY = handY - cos(angle) * 24;
      line(handX, handY, endX, endY, "#6e94d6", 3);
      line(handX, handY, endX, endY, "#fffde1", 2);
      line(
        handX - 4 * cos(angle),
        handY - d * 4 * sin(angle),
        handX + 4 * cos(angle),
        handY + d * 4 * sin(angle),
        "#ffa43e",
        2,
      );
    }
    c.restore();
    return [
      handX + d * (weapon === "bow" ? 12 : 5),
      handY + (weapon === "bow" ? -2 : 3),
    ];
  }
  function burst(x, y, f, color, r = 34, stone = false) {
    if (f <= 0 || f >= 1) return;
    c.save();
    c.globalAlpha *= 1 - E(f, 0.47, 1);
    const spread = 1 - (1 - f) ** 2;
    for (let j = 0; j < 32; j++) {
      const a = j * 2.39,
        l = r * spread * (0.43 + 0.56 * abs(sin(j * 11)));
      const X = x + cos(a) * l,
        Y = min(
          ground + sin(j) * 6,
          y + sin(a) * l * 0.88 + (stone ? 47 : 14) * f * f,
        );
      const size = stone ? 2 + (j % 5) : 1 + (j % 2);
      rect(X, Y, size, size, j % 3 ? color : "#fffedb");
      if (stone) rect(X, Y + 1, size, size, "#544363");
    }
    glow(x, y, max(1, 21 * (1 - f) ** 4), color);
    c.restore();
  }
  function seal(x, y, f, color, t, ry = 7) {
    if (f <= 0) return;
    const r = 28 * f;
    for (let i = 0; i < 84; i++) {
      const a = (i / 42) * PI + t * 0.7;
      const X = x + cos(a) * r,
        Y = y + sin(a) * ry * f;
      rect(X, Y, 2, 1, color);
      if (i % 7 === 0) line(X, Y, X + cos(a) * 4, Y + sin(a) * 2, color);
    }
  }
  function wings(x, y, t, scale, rock = false) {
    const phase = sin(t * 7.7),
      L = round(scale * (rock ? 38 : 29)),
      col = rock ? "#524263" : "#801639";
    for (const d of [-1, 1]) {
      for (let i = 0; i < L; i++) {
        const f = i / L,
          X = x + d * (i + 4),
          Y = y + scale * (f * phase * 13 - 14 * sin(f * PI) - 5 * f);
        const depth = scale * (1 - f) * (0.63 + 0.37 * abs(sin(f * 9.42))) * 24;
        rect(X, Y, 1, 1 + depth, "#241635");
        rect(X, Y + 2, 1, max(0, depth - 3), col);
        rect(X, Y, 1, 2, rock ? "#bdabaf" : "#ff4353");
        if (i % 10 === 4)
          rect(X, Y + 1, 1, depth * 0.9, rock ? "#9e7a89" : "#cd2747");
      }
    }
  }
  // Combat uses fixed world coordinates for the contact points. A moving target
  // can't drag a bolt around after it has left the bow.
  const unit = (t, a, b) => clamp((t - a) / (b - a));
  function path(t, ...keys) {
    for (let i = 2; i < keys.length; i += 2) {
      if (t <= keys[i])
        return mix(keys[i - 1], keys[i + 1], E(t, keys[i - 2], keys[i]));
    }
    return keys.at(-1);
  }
  const pulse = (t, a, b, d, e) => E(t, a, b) * (1 - E(t, d, e));
  // Steal a few frames from recovery, preserving the timing of the next strike.
  function beat(t, hits) {
    for (const hit of hits) {
      const f = t - hit;
      if (f >= 0 && f < 0.32) {
        const hold = 0.084;
        return hit + (f < hold ? 0 : ((f - hold) * 0.32) / (0.32 - hold));
      }
    }
    return t;
  }
  function contact(x, y, age, col, scale = 1) {
    if (age < 0 || age > 0.43) return;
    const a = age / 0.43;
    c.save();
    c.globalAlpha *= 1 - E(a, 0.32, 1);
    if (a < 0.29) {
      glow(x, y, 18 * scale, col);
      for (const d of [-1, 1]) {
        line(
          x - 10 * scale,
          y - 13 * d * scale,
          x + 10 * scale,
          y + 13 * d * scale,
          col,
          2,
        );
        line(
          x - 6 * scale,
          y - 8 * d * scale,
          x + 6 * scale,
          y + 8 * d * scale,
          "#fffde8",
          2,
        );
      }
      oval(x, y, 4, 4, "#fffbea");
    }
    for (let j = 0; j < 16; j++) {
      const angle = j * 2.39,
        r = scale * (18 + 22 * abs(sin(j * 2.21)));
      const dx = cos(angle) * r,
        dy = sin(angle) * r * 0.69;
      const l = 0.12 + 0.88 * (1 - (1 - a) ** 2),
        q = l - 0.23 * (1 - a);
      line(
        x + dx * q,
        y + dy * q + 10 * a * a,
        x + dx * l,
        y + dy * l + 10 * a * a,
        j % 3 ? col : "#fffde5",
        j % 5 === 0 ? 2 : 1,
      );
    }
    c.restore();
  }
  function dust(x, t, d, col = "#ffdda5") {
    if (t < 0 || t > 0.46) return;
    const f = t / 0.46;
    c.save();
    c.globalAlpha *= 0.78 * (1 - f);
    for (let j = 0; j < 11; j++) {
      const X = x + d * (j * 2 + f * (12 + 23 * cos(j * 0.42))),
        y = ground + sin(j * 3) * 4 - arc(f) * (3 + j * 0.9);
      rect(X, y, 3 + (j % 4), (j % 3) + 1, col);
    }
    c.restore();
  }
  function skid(x, d, k, color) {
    if (k <= 0) return;
    c.save();
    c.globalAlpha *= k;
    for (let i = 0; i < 6; i++) {
      const a = x - d * (8 + i * 3),
        y = ground - (i % 3) * 7 - 3 + (i % 2) * 2;
      line(
        a,
        y,
        a - d * (12 + 19 * k + 7 * sin(i)),
        y + 1,
        i === 0 ? "#fff1c7" : color,
      );
    }
    c.restore();
  }
  function ball(x, y, r, col) {
    glow(x, y, 3 * r, col);
    oval(x, y, r, r, col);
    oval(x, y, r * 0.54, r * 0.54, "#fffadc");
  }
  function projectile(t, a, b, x0, y0, x1, y1, color, bolt = false, curve = 0) {
    if (t < a || t > b) return;
    const progress = unit(t, a, b),
      d = Math.sign(x1 - x0);
    for (let i = 6; i >= 0; i--) {
      const f = max(0, progress - (i * 0.016) / (b - a));
      const x = mix(x0, x1, f),
        y = mix(y0, y1, f) - arc(f) * curve;
      if (i) {
        c.save();
        c.globalAlpha *= (7 - i) / 8;
        rect(
          x,
          y - 1,
          d * (2 + (abs(x1 - x0) * 0.019) / (b - a)),
          bolt ? 2 : 3,
          color,
        );
        c.restore();
      } else if (bolt) {
        line(x - d * 15, y + 1, x, y, "#ffeaaa", 2);
        for (const v of [-1, 1]) line(x - 4 * d, y + v * 3, x, y, "#fffff0");
        glow(x, y, 8, color);
      } else ball(x, y, 4.5, color);
    }
  }
  // Projectiles ease onto the chosen attack height before reaching the player.
  // The head and the tail follow the same path even after the caster moves.
  function magic(t, start, hit, x0, y0, x1, y1, color, stop = false) {
    if (t < start || (stop && t > hit)) return;
    const dx = x1 - x0,
      duration = hit - start,
      f = (t - start) / duration,
      head = x0 + dx * f;
    if (head < -w * 0.17 || head > w * 1.17) return;
    for (let i = 8; i >= 0; i--) {
      const u = max(0, f - (i * 0.014) / duration);
      const x = x0 + dx * u,
        y = mix(y0, y1, E(u, 0, 0.76));
      if (i) {
        c.save();
        c.globalAlpha *= (9 - i) / 10;
        rect(
          x,
          y - 1,
          Math.sign(dx) * (2 + (abs(dx) * 0.014) / duration),
          3,
          color,
        );
        c.restore();
      } else ball(x, y, 4.5, color);
    }
  }
  // Claws and sword trails are sampled from a swinging arc, not a screen flash.
  function slash(x, y, d, f, color, claw = false, reverse = false) {
    if (f < 0 || f > 1) return;
    c.save();
    c.globalAlpha *= 1 - E(f, 0.58, 1);
    for (let j = 0; j < (claw ? 3 : 1); j++) {
      const head = min(1, f * 1.72),
        tail = max(0, (f - 0.2) * 1.25);
      for (let i = 0; i < 34; i++) {
        const a =
          mix(-1.28, 1.22, mix(tail, head, i / 34)) * (reverse ? -1 : 1);
        const r = claw ? 23 - j * 4 : 32,
          xx = x + d * cos(a) * r,
          yy = y + sin(a) * r * 0.83;
        rect(xx, yy, claw ? 2 : 3, 2, color);
        if (i > 10) rect(xx + d, yy, 1, 1, "#fffde2");
      }
    }
    c.restore();
  }
  function swing(t, start, span = 0.36) {
    const u = (t - start) / span;
    return E(u, 0, 0.54) * (1 - E(u, 0.68, 1.52));
  }
  function jump(t, a, b, z) {
    return arc(unit(t, a, b)) * z;
  }
  function flock(x, y, d, t, spread) {
    for (let i = 0; i < 14; i++) {
      const bx =
        x + spread * (w * d * (0.4 + i * 0.027) + sin(i * 4 + t * 4) * 38);
      const by = y + spread * (sin(i * 13.47 + t * 2) * 28 - 17);
      bat(bx, by, t + i, 5 + (i % 5), i % 4 ? "#271333" : "#ae1940");
    }
  }
  function vampire(t) {
    t = beat(t, [7.64, 11.38]);
    const y = ground - 1;
    const x = path(
      t,
      0,
      -28,
      1.31,
      w * 0.286,
      1.65,
      w * 0.286,
      1.78,
      w * 0.286 - 6,
      2.4,
      w * 0.3,
      3.48,
      w * 0.32,
      4.1,
      w * 0.425,
      4.68,
      w * 0.404,
      5.63,
      w * 0.335,
      6.42,
      w * 0.646,
      6.9,
      w * 0.665,
      7.23,
      w * 0.665,
      7.37,
      w * 0.665 + 6,
      8.17,
      w * 0.593,
      9.12,
      w * 0.54,
      9.85,
      w * 0.679,
      10.77,
      w * 0.595,
      11.22,
      w * 0.6,
      11.85,
      w * 0.627,
      12.58,
      w * 0.68,
      14.88,
      w * 0.68,
    );
    const position = (at) =>
      path(
        at,
        0,
        w * 0.726,
        1.94,
        w * 0.726,
        2.9,
        w * 0.606,
        3.8,
        w * 0.748,
        5.41,
        w * 0.765,
        5.67,
        w * 0.802,
        6.5,
        w * 0.187,
        7.15,
        w * 0.244,
        7.64,
        w * 0.281,
        7.92,
        w * 0.163,
        8.74,
        w * 0.222,
        9.62,
        w * 0.316,
        10.32,
        w * 0.19,
        11.38,
        w * 0.264,
        11.7,
        w * 0.217,
      );
    const X = position(t),
      dive = unit(t, 5.67, 6.5);
    const altitude = (at) =>
      14 +
      sin(at * 3) * 5 +
      arc(unit(at, 5.67, 6.5)) * min(38, h * 0.46 - 18) +
      jump(at, 7.64, 8.42, 19);
    const height = altitude(t);
    const Y = y - height;
    const dir = 1 - 2 * E(t, 6.1, 6.55) + 2 * E(t, 12.04, 12.4);
    const duck = max(
      pulse(t, 3.31, 3.56, 4.14, 4.41),
      pulse(t, 5.66, 5.89, 6.33, 6.52),
    );
    const push = jump(t, 4.47, 5.34, 26) + jump(t, 10.29, 11.32, 34);
    const aim = max(
      pulse(t, 1.08, 1.48, 1.67, 2.01),
      pulse(t, 6.56, 7.05, 7.23, 7.53),
      pulse(t, 10.29, 10.63, 10.79, 11.16),
    );
    skid(x, 1, duck, "#ff9752");
    hunter(x, y, dir, t, x * 0.22, aim, duck, "bow", push);
    dust(0.32 * w, t - 3.46, -1);
    dust(0.335 * w, t - 5.73, -1);
    dust(0.6 * w, t - 11.31, 1);
    // The first bolt passes through the swarm. It reforms on the other side.
    const split = pulse(t, 1.93, 2.2, 2.44, 2.91);
    if (t > 1.12 && t < 11.47 && split < 0.78) {
      c.save();
      c.globalAlpha *=
        E(t, 1.12, 1.34) * (1 - split) * (1 - E(t, 11.38, 11.47));
      shadow(X, y, height);
      wings(X, Y - 20, t, 0.9 + 0.14 * sin(t * 4.4));
      c.drawImage(
        actor(1, -dir * 1.03, t * 2, 0.13 + 0.74 * arc(dive), false, 0.8),
        round(X) - 30,
        round(Y) - 48,
      );
      c.restore();
    }
    if (t < 1.38) flock(X, Y - 19, 1, t, 1 - E(t, 0, 1.4));
    if (split > 0)
      for (let i = 0; i < 13; i++) {
        const a = i * 2.39 + t * 4;
        bat(
          X + cos(a) * split * min(78, w * 0.14),
          Y - 18 + sin(a) * split * 25,
          t + i,
          6 + (i % 4),
          "#270e36",
        );
      }
    if (t > 11.38) flock(X, Y - 18, -1, t, E(t, 11.38, 13.43));
    projectile(
      t,
      1.65,
      2.52,
      w * 0.286 + 21,
      y - 21,
      w + 24,
      y - 36,
      "#ffdc62",
      true,
      4,
    );
    for (const [launch, hit, level, to] of [
      [3, 3.84, 36, 0.388],
      [4.15, 4.9, 10, 0.39],
      [8.93, 9.64, 23, 0.54],
      [10.13, 10.8, 9, 0.595],
    ]) {
      const d = launch < 6 ? -1 : 1;
      if (t > launch - 0.36 && t < launch)
        ball(
          X + d * 11,
          Y - 18,
          1 + 5 * E(t, launch - 0.36, launch),
          "#ff326c",
        );
      magic(
        t,
        launch,
        hit,
        position(launch) + d * 11,
        y - altitude(launch) - 18,
        to * w,
        y - level,
        "#ff356d",
        launch === 8.93,
      );
      if (launch === 8.93) contact(to * w, y - level, t - hit, "#ff6384", 0.9);
    }
    projectile(
      t,
      7.23,
      7.64,
      w * 0.665 - 21,
      y - 21,
      w * 0.281,
      y - 28,
      "#fff4aa",
      true,
    );
    contact(w * 0.281, y - 28, t - 7.64, "#ffb041", 0.77);
    projectile(
      t,
      10.77,
      11.38,
      w * 0.595 - 21,
      y - 55,
      w * 0.264,
      y - 34,
      "#ffbf35",
      true,
      4,
    );
    contact(0.264 * w, y - 34, t - 11.38, "#ff445b", 1.3);
    burst(0.264 * w, y - 34, (t - 11.38) / 0.88, "#ff7848", 40);
  }
  function werewolf(t) {
    t = beat(t, [2.16, 3.54, 6.69, 9.17, 10.06, 10.86]);
    const y = ground,
      trap = 0.46 * w,
      clash = w * 0.34,
      second = 0.26 * w,
      third = 0.633 * w;
    const x = path(
      t,
      0,
      -34,
      1.52,
      clash,
      2.16,
      clash,
      2.44,
      clash - 16,
      3.1,
      second + 4,
      3.54,
      second,
      3.79,
      second - 11,
      4.1,
      second,
      5.23,
      w * 0.621,
      5.84,
      w * 0.686,
      6.69,
      third,
      7.01,
      third + 19,
      7.61,
      0.71 * w,
      8.52,
      0.724 * w,
      9.28,
      0.67 * w,
      9.53,
      0.65 * w,
      10.02,
      trap + 37,
      10.23,
      trap + 37,
      10.51,
      trap + 53,
      10.86,
      trap + 31,
      11.45,
      trap + 17,
      12.02,
      trap + 22,
      14.95,
      -48,
    );
    const leap = unit(t, 4.17, 5.17),
      catchLeap = unit(t, 8.48, 9.17);
    const X =
      path(
        t,
        0,
        w + 42,
        1.35,
        0.692 * w,
        1.56,
        0.723 * w,
        2.16,
        clash + 40,
        2.5,
        clash + 73,
        2.92,
        clash + 87,
        3.54,
        second + 41,
        3.91,
        0.54 * w,
        4.17,
        0.54 * w,
      ) -
      (w * 0.54 - w * 0.16) * leap +
      path(
        t,
        5.17,
        0,
        5.79,
        w * 0.025,
        6.69,
        third - 40 - w * 0.16,
        7.21,
        0.145 * w,
        8.04,
        0.102 * w,
        8.48,
        0.076 * w,
      ) +
      (trap - 0.236 * w) * catchLeap +
      path(
        t,
        9.17,
        0,
        9.37,
        5,
        9.68,
        0,
        10.06,
        0,
        10.19,
        -9,
        10.51,
        0,
        10.86,
        0,
        11.35,
        -w * 0.16,
        11.72,
        -w * 0.189,
        13.47,
        -trap - 50,
      );
    const leapHeight =
      0.414 * h * arc(leap) +
      0.223 * h * arc(catchLeap) +
      jump(t, 10.86, 11.45, 19);
    const turn = E(t, 4.93, 5.34);
    const claw1 = unit(t, 1.85, 2.51),
      claw2 = unit(t, 3.23, 3.87),
      claw3 = unit(t, 6.38, 7.02);
    const strike1 = swing(t, 9.9),
      strike2 = swing(t, 10.68, 0.4);
    const duck = pulse(t, 4.02, 4.3, 4.96, 5.32);
    const dir = -1 + 2 * E(t, 5.17, 5.57) - 2 * E(t, 11.39, 11.81);
    const ward = pulse(t, 8.07, 8.41, 10.9, 11.39);
    seal(trap, y, ward, "#96edff", t * 1.82);
    projectile(
      t,
      7.66,
      8.19,
      w * 0.71 - 16,
      y - 16,
      trap,
      y - 1,
      "#69deff",
      false,
      20,
    );
    const guards = max(
      ...[2.16, 3.54, 6.69].map((hit) =>
        pulse(t, hit - 0.24, hit - 0.06, hit + 0.05, hit + 0.23),
      ),
    );
    skid(x, 1, duck, "#ffca99");
    skid(x, -1, arc(unit(t, 9.55, 10.03)), "#98ddff");
    hunter(
      x,
      y,
      1 - 2 * turn,
      t,
      x * 0.24,
      max(guards * 0.35, strike1, strike2, swing(t, 7.5)),
      duck,
      "blade",
      jump(t, 10.34, 11.11, 18),
    );
    shadow(X, y, leapHeight, 22);
    const crouch = max(
      0.8 * arc(unit(t, 3.9, 4.17)),
      0.58 * arc(unit(t, 5.17, 5.5)),
      0.55 * arc(unit(t, 8.05, 8.48)),
      0.7 * arc(unit(t, 10.06, 10.45)),
    );
    const effort = max(
      ...[2.16, 3.54, 6.69].map((hit) =>
        pulse(t, hit - 0.42, hit - 0.19, hit - 0.05, hit + 0.16),
      ),
    );
    const pose = actor(
      2,
      dir * 1.18,
      X * 0.23 + t,
      0.29 + crouch,
      false,
      max(0.28 + 0.55 * arc(leap), effort),
    );
    c.drawImage(pose, round(X) - 35, round(y - leapHeight) - 56, 72, 72);
    for (const [f, d] of [
      [claw1, -1],
      [claw2, -1],
      [claw3, 1],
    ])
      slash(X, y - 19, d, f, "#ff8454", true);
    for (const [at, start, sign] of [
      [2.16, clash, 1],
      [3.54, second, 1],
      [6.69, third, -1],
    ]) {
      contact(start + sign * 21, y - 20, t - at, "#ffd770", 0.88);
      dust(start, t - at, -sign, "#dffbff");
    }
    for (const [at, x0] of [
      [4.17, 0.54 * w],
      [5.17, 0.16 * w],
      [8.48, 0.236 * w],
      [9.17, trap],
      [11.45, 0.29 * w],
    ])
      dust(x0, t - at, -1, "#c4ebfe");
    if (t >= 9.17 && t < 11.17)
      for (let i = 0; i < 10; i++) {
        const u = t - 9.17 + i * 0.13,
          f = u % 1,
          a = (i * PI) / 5 + u * 3.4,
          xx = trap + cos(a) * 24;
        line(xx, y - 48 * f, xx - 3 * sin(a), y - 48 * f + 8, "#a4faff", 2);
      }
    contact(trap, y - 6, t - 9.17, "#9affff");
    slash(x - 8, y - 18, -1, (t - 9.87) / 0.54, "#a5e6ff");
    slash(x - 8, y - 32, -1, (t - 10.67) / 0.55, "#ffd272", false, true);
    contact(trap + 4, y - 19, t - 10.06, "#eaffff", 0.85);
    contact(trap, y - 24, t - 10.86, "#ffc867", 1.14);
    burst(trap, y - 10, (t - 10.86) / 0.73, "#98e6ff", 48);
  }
  function specter(X, Y, s, t, opacity = 1) {
    if (s <= 0.03 || opacity <= 0) return;
    c.save();
    c.globalAlpha *= opacity * (0.79 + 0.06 * sin(t * 4));
    glow(X, Y, 27 * s, "#65fcd9");
    for (let j = -12; j <= 29; j++) {
      const r = (j < 0 ? sqrt(144 - j * j) : 12 + 0.14 * j) * s;
      const xx = X + sin(j * 0.17 + t * 5) * max(0, j) * 0.19 * s;
      if (j < 21)
        rect(xx - r, Y + j * s, 2 * r, 2, j < 1 ? "#c9ffed" : "#75dccc");
      if (j > 0)
        for (let k = -2; k < 3; k++) {
          if (j < 24 + 5 * cos(k * 8 + t * 4))
            rect(
              xx + k * r * 0.41 - 3 * s,
              Y + j * s,
              6 * s,
              2,
              k % 2 ? "#96ebd4" : "#5cc8c5",
            );
        }
    }
    oval(X - 2 * s, Y, 9 * s, 7 * s, "#203b56");
    for (const k of [-1, 1]) {
      rect(X + (k * 4 - 3) * s, Y - 2 * s, 2, 4 * s, "#cffff0");
      oval(
        X + k * 18 * s,
        Y + 9 * s + 4 * sin(t * 5 + k),
        3 * s,
        5 * s,
        "#b2ffdd",
      );
    }
    c.restore();
  }
  function spirit(t) {
    t = beat(t, [4.09, 7.26, 11.61]);
    const y = ground,
      turn = E(t, 4.5, 4.99) - E(t, 12.25, 12.68);
    const x = path(
      t,
      0,
      -33,
      1.48,
      w * 0.283,
      2.42,
      w * 0.31,
      3.37,
      w * 0.455,
      4.09,
      w * 0.495,
      4.36,
      w * 0.447,
      5.34,
      w * 0.63,
      6.18,
      w * 0.697,
      7.26,
      w * 0.607,
      7.55,
      w * 0.667,
      8.19,
      w * 0.596,
      8.86,
      w * 0.478,
      9.68,
      w * 0.638,
      10.29,
      w * 0.576,
      11.34,
      w * 0.733,
      11.61,
      w * 0.706,
      11.88,
      w * 0.746,
      12.37,
      w * 0.69,
      14.9,
      w * 0.69,
    );
    const leap = jump(t, 2.29, 3.13, 30) + jump(t, 5.39, 6.22, 28);
    const raise = max(
      pulse(t, 3.49, 3.91, 4.2, 4.56),
      pulse(t, 6.64, 7.18, 7.61, 8.21),
      pulse(t, 8.23, 9.04, 11.81, 12.37),
    );
    const [hx, hy] = hunter(
      x,
      y,
      1 - 2 * turn,
      t,
      x * 0.22,
      raise,
      0.55 * arc(unit(t, 8.21, 9.06)),
      "lantern",
      leap,
    );
    const pull = path(
      t,
      7.32,
      0,
      8.16,
      0.54,
      8.93,
      0.085,
      9.68,
      0.68,
      10.23,
      0.29,
      11.61,
      1,
    );
    const appear = E(t, 0.32, 1.38) * (1 - E(t, 3.98, 4.48)) + E(t, 4.54, 5.15);
    const position = (at) =>
      path(
        at,
        0,
        0.725 * w,
        2,
        0.646 * w,
        3.38,
        0.766 * w,
        4.09,
        0.56 * w,
        4.46,
        0.63 * w,
        4.5,
        0.205 * w,
        5.6,
        0.295 * w,
        6.18,
        0.213 * w,
        7.26,
        0.375 * w,
        8.92,
        0.17 * w,
        10.24,
        0.26 * w,
      );
    const X = mix(position(t), hx, pull);
    const Y =
      mix(y - 43 + sin(t * 3.72) * 11 + (1 - appear) * 34, hy, pull) -
      arc(pull) * 21;
    const s = appear * (1 - pull * 0.89) * (1 - E(t, 11.47, 11.61));
    for (const [a, b, target, level, side] of [
      [2.01, 2.74, 0.347 * w, 11, -1],
      [3.42, 4.09, 0.495 * w + 14, 16, -1],
      [5.26, 5.83, 0.68 * w, 10, 1],
    ]) {
      const handY = (at) =>
        y - 34 + sin(at * 3.72) * 11 + 4 * sin(at * 5 + side);
      if (t >= a - 0.29 && t < a)
        ball(X + side * 18, handY(t), E(t, a - 0.29, a) * 6, "#6dfbe8");
      magic(
        t,
        a,
        b,
        position(a) + side * 18,
        handY(a),
        target,
        y - level,
        "#65ffe8",
        a === 3.42,
      );
    }
    if (t > 3.74 && t < 4.42) {
      const radius = arc(unit(t, 3.74, 4.42));
      seal(hx, hy, radius, "#ffd968", t, 19);
      glow(hx, hy, 16 * radius, "#ffd97e");
    }
    contact(w * 0.495 + 13, y - 19, t - 4.09, "#ffcf6a", 0.78);
    burst(0.61 * w, y - 34, (t - 4.2) / 0.54, "#b9fff4", 29);
    burst(0.207 * w, y - 21, (t - 4.54) / 0.49, "#b9fff4", 27);
    // Two decoys flank the real ghost, then break apart in a lamp pulse.
    for (const sign of [-1, 1]) {
      const f = pulse(t, 5.97, 6.6, 7.27, 7.64);
      if (!f) continue;
      const xx = X + sign * min(0.146 * w, 92) * f,
        yy = Y + sign * 14 * f;
      specter(xx, yy, s * 0.76, t + sign, f * 0.65);
      if (t > 7.26)
        burst(
          0.375 * w + sign * min(0.146 * w, 92),
          y - 34 + sign * 14,
          (t - 7.26) / 0.42,
          "#adf5ed",
          22,
        );
    }
    if (t > 6.54 && t < 7.45) {
      const f = unit(t, 6.54, 7.26);
      c.save();
      c.globalAlpha *= 0.92 * (1 - E(t, 7.26, 7.45));
      for (let i = 0; i < 29; i++) {
        const d = (i - 14) * 0.033;
        const len = (hx - X + min(0.146 * w, 92)) * f;
        line(
          hx,
          hy,
          hx - len,
          hy + (Y - hy) * f + d * min(79, len),
          "#fff5b234",
        );
      }
      c.restore();
    }
    contact(
      0.375 * w,
      y - 43 + sin(7.26 * 3.72) * 11,
      t - 7.26,
      "#ffed97",
      0.84,
    );
    if (t >= 7.08 && t < 11.64) {
      const lift = sin(t * 7) * 12 * (1 - pull);
      for (let j = 0; j < 68; j++) {
        const f = (j / 68 + t * (0.9 + 0.3 * pull)) % 1;
        const px = mix(X, hx, f),
          py =
            mix(Y, hy, f) +
            sin(PI * f) * (lift + sin(t * 11 + f * 10 + (j % 3)) * 10);
        rect(px, py, 2, 2, j % 4 ? "#8affe3" : "#ffe9a8");
      }
      glow(hx, hy, 12 + 12 * pull, "#94fcdc");
    }
    specter(X, Y, s, t);
    dust(0.455 * w, t - 3.13, -1);
    dust(0.63 * w, t - 6.22, 1);
    dust(0.495 * w, t - 4.1, 1);
    dust(0.48 * w, t - 8.74, 1);
    contact(hx, hy, t - 11.61, "#a6fff7");
    if (t > 11.61) {
      glow(hx, hy, 17 + sin(t * 7) * 4, "#75ffef");
      seal(hx, hy, 1 - E(t, 11.61, 12.26), "#9bfaf0", t, 17);
    }
  }
  // Each lifted stone has its own takeoff time, but the leading edge and
  // the warning crack advance at the same speed as the shock front.
  function tremor(center, d, age, duration, reach) {
    if (age < 0 || age > duration + 0.55) return;
    const count = max(8, round(reach / 11));
    for (let i = 0; i < count; i++) {
      const dt = age - (duration * i) / count,
        x = center + (d * i * reach) / count;
      if (dt < -0.13 || dt > 0.54) continue;
      const j = sin(i * 18.77),
        v = unit(dt, 0, 0.49);
      const floorY = ground + 3 + j * 3,
        yy = floorY - arc(v) * (12 + 6 * cos(i * 4.4));
      c.save();
      c.globalAlpha *= 1 - E(dt, 0.32, 0.54);
      line(
        x,
        floorY,
        x + 11 * d,
        ground + 3 + sin((i + 1) * 18.77) * 3,
        dt > 0 ? "#ff944b" : "#ffd290",
        2,
      );
      if (dt > 0) {
        glow(x, yy, 7, "#ff7339");
        rect(x - 3, yy - 3, 9, 6, "#291f38");
        rect(x - 2, yy - 3, 7, 3, "#a36c6b");
        rect(x - 2, yy - 4, 6, 1, "#ffda80");
        rect(x + 4, yy - 7 - abs(j) * 9, 2, 2, "#ffec9e");
      }
      c.restore();
    }
  }
  function gargoyle(t) {
    t = beat(t, [2.13, 5.94, 8.42, 11.1]);
    const y = ground,
      first = 0.694 * w,
      second = 0.229 * w;
    const X = path(
      t,
      0,
      w + 42,
      1.24,
      first,
      3.55,
      first,
      3.9,
      0.762 * w,
      5.21,
      second,
      8.42,
      second,
      8.68,
      0.189 * w,
      9.23,
      second,
      9.87,
      0.318 * w,
      11.1,
      0.318 * w,
    );
    const x = path(
      t,
      0,
      -29,
      1.33,
      0.272 * w,
      2.1,
      0.302 * w,
      2.61,
      0.32 * w,
      3.41,
      0.4 * w,
      4.14,
      0.337 * w,
      5.19,
      0.641 * w,
      5.86,
      0.691 * w,
      6.42,
      0.651 * w,
      7.4,
      0.527 * w,
      7.82,
      0.546 * w,
      8.38,
      second + 38,
      8.42,
      second + 38,
      8.89,
      0.576 * w,
      9.39,
      0.616 * w,
      10.06,
      0.661 * w,
      11.08,
      0.318 * w + 29,
      11.1,
      0.318 * w + 29,
      11.49,
      0.318 * w - 31,
      12.33,
      0.277 * w,
      14.95,
      -40,
    );
    const z = round(
      h *
        (0.375 + 0.025 * sin(t * 4.5)) *
        (1 - E(t, 1.74, 2.13) + E(t, 3.38, 3.9) - E(t, 5.61, 5.94)) +
        jump(t, 1.32, 1.85, 7) +
        jump(t, 9.28, 9.95, 21),
    );
    const turn = E(t, 4.76, 5.13);
    const leap =
      jump(t, 2.39, 3.45, 35) +
      jump(t, 6.29, 7.35, 36) +
      jump(t, 9.95, 11.16, 43);
    const duck = max(
      0.8 * arc(unit(t, 3.41, 3.83)),
      pulse(t, 4.13, 4.36, 4.87, 5.13),
      0.71 * arc(unit(t, 8.63, 9.35)),
    );
    const block = E(t, 7.79, 8.18) * (1 - E(t, 8.5, 8.93));
    if (t <= 11.1) {
      shadow(X, y, z, 24);
      const flight = clamp(z / 42);
      wings(X, y - z - 20, t, 0.48 + 0.58 * flight + 0.36 * block, true);
      const slam = max(
        arc(unit(t, 2.02, 2.57)),
        arc(unit(t, 5.79, 6.39)),
        arc(unit(t, 9.8, 10.25)),
      );
      c.drawImage(
        actor(
          3,
          1.08 * (2 * E(t, 4.98, 5.39) - 1),
          t * 3,
          0.13 + 0.78 * slam,
          false,
          0.26 + 0.72 * max(block, flight),
        ),
        round(X) - 30,
        y - z - 48,
      );
      if (block > 0)
        for (let i = 0; i < 4; i++) {
          const xx = X + 11 + i * 3;
          line(
            xx,
            y - 8 - i * 2,
            xx + 4,
            y - 8 - i * 2 - block * 21,
            "#48384e",
            4,
          );
          line(
            xx,
            y - 8 - i * 2,
            xx + 4,
            y - 8 - i * 2 - block * 21,
            "#cfa89f",
            1,
          );
        }
      if (t > 9.76) ball(X, y - 19, 2 + 1.6 * E(t, 9.76, 10.96), "#ff9437");
    }
    for (const [at, x0, d, len] of [
      [2.13, first, -1, 0.69],
      [5.94, second, 1, 0.764],
      [9.95, 0.318 * w, 1, 0.675],
    ]) {
      const f = unit(t, at - 0.48, at);
      if (f > 0 && f < 1) seal(x0, y, f, "#ffb363", t);
      contact(x0, y - 3, t - at, "#ff9142", 1);
      burst(x0, y, (t - at) / 0.69, "#ef9862", 35, true);
      tremor(x0, d, t - at, 1.48, len * w);
    }
    skid(x, 1, duck, "#ffcc7b");
    skid(x, -1, arc(unit(t, 7.83, 8.38)), "#9fddff");
    hunter(
      x,
      y,
      1 - 2 * turn,
      t,
      x * 0.24,
      max(swing(t, 8.22, 0.39), swing(t, 10.89, 0.41)),
      duck,
      "blade",
      leap,
    );
    for (const [at, foot] of [
      [3.45, 0.4 * w],
      [5.13, 0.641 * w],
      [7.35, 0.527 * w],
      [8.65, 0.53 * w],
      [11.16, 0.318 * w + 12],
    ])
      dust(foot, t - at, 1);
    slash(x - 8, y - 18, -1, (t - 8.21) / 0.52, "#9aefff");
    contact(second + 16, y - 20, t - 8.42, "#ffdd8a", 0.95);
    slash(x - 9, y - leap - 16, -1, (t - 10.87) / 0.54, "#ffd063");
    if (t >= 11.1) {
      const dr = t - 11.1;
      contact(X, y - 19, dr, "#ffca65", 1.3);
      burst(X, y - 19, dr / 1.26, "#ffa55a", 57, true);
      for (let j = 0; j < 20; j++) {
        const f = unit(dr, 0, 0.58 + 0.42 * abs(sin(j))),
          bx = X + sin(j * 3.48) * (19 + 43 * abs(cos(j))) * (1 - (1 - f) ** 2);
        const bounce = clamp((dr - 0.58 - 0.42 * abs(sin(j))) / 0.34);
        const by =
          y -
          20 * (1 - f) -
          arc(f) * (13 + 36 * abs(cos(j * 5))) +
          sin(j * 4) * 6 -
          arc(bounce) * 7;
        c.save();
        c.globalAlpha *= 1 - E(t, 13.07, 14.94);
        rect(bx, by, 4 + (j % 6), 4 + (j % 5), "#483354");
        rect(bx, by, 4 + (j % 6), 2 + (j % 2), j % 2 ? "#aa8294" : "#dd9664");
        c.restore();
      }
    }
  }
  function battle(name, t, variant) {
    const y = ground,
      amber = "#ffce71",
      cyan = "#74f6ff",
      red = "#ff5371",
      violet = "#bd8aff";
    const k = variant.ending ?? 0;
    const rise = (a, b) => arc(unit(t, a, b));
    const hit = name === "witch" ? 11.6 : 11.6 + k * 0.24;
    let x = w * (0.24 + 0.085 * sin(t * 1.5)),
      d = 1,
      z = 0,
      weapon = "blade",
      duck = 0;
    let bx = w * 0.74,
      by = y - 24,
      shade = violet;
    function model(id, X, Y, dir, size = 1, pose = 0.23) {
      const sprite = actor(id, dir * 1.12, t * 7, pose, false, 0.7);
      c.drawImage(
        sprite,
        round(X - 30 * size),
        round(Y - 48 * size),
        round(62 * size),
        round(62 * size),
      );
    }
    function enemy(draw) {
      c.save();
      c.globalAlpha *= 1 - E(t, hit, hit + 0.6);
      draw();
      c.restore();
    }
    if (name === "necromancer") {
      const a = bx - 18;
      enemy(() => {
        model(1, bx, y, -1);
        const split = E(t, hit, hit + 0.49);
        line(a, y, a, y - 34, "#cb924c", 4);
        line(a, y - 34, a + 21 * split, y - 55 + 25 * split, "#cb924c", 4);
        if (split < 1)
          ball(a + 21 * split, y - 57 + 25 * split, 6 * (1 - split), violet);
        for (let j = 0; j < 4; j++) {
          const start = j === 3 ? hit - 1.6 : 1.5 + j * 1.9,
            f = unit(t, start, start + 2.6);
          if (f <= 0 || f >= 1) continue;
          const q = mix(bx - 25, x + 20, E(f, 0, 0.79)),
            b = y + 22 * (1 - E(f, 0, 0.22)) + 35 * E(t, hit, hit + 0.51);
          c.save();
          c.beginPath();
          c.rect(0, 0, w, y);
          c.clip();
          rect(q - 6, b - 31, 13, 11, "#e3cfb5");
          for (let s of [-1, 1]) {
            rect(q + 3 * s - 1, b - 27, 3, 4, "#352343");
            line(q, b - 9, q + s * 6 * sin(t * 12), b, "#e3cfb5", 3);
            line(q, b - 17, q - 13, b - 16 + s * 4, "#e3cfb5", 2);
          }
          line(q, b - 22, q, b - 8, "#e3cfb5", 3);
          for (let i = 0; i < 3; i++)
            rect(q - 5, b - 19 + 4 * i, 11, 2, "#e3cfb5");
          c.restore();
          slash(x, y - 16, 1, swing(t, start + 1.86), amber);
          burst(q, b - 19, (f - 0.8) * 5, amber, 21, true);
        }
      });
      bx = a;
      by = y - 57;
      weapon = t > 10 ? "bow" : "blade";
      projectile(t, hit - 0.72, hit, x + 13, y - 17, bx, by, violet, true);
    } else if (name === "spider") {
      bx = w * (0.63 + 0.13 * sin(t));
      by = 15 + E(t, 0, 2) * 46 + 11 * sin(t * 3);
      enemy(() => {
        line(bx, 0, bx, by, "#d1d9ff");
        for (let s of [-1, 1])
          for (let i = 0; i < 4; i++) {
            const a = bx + s * (19 + 5 * i),
              b = by - 19 + 8 * i + 6 * sin(8 * t + i);
            line(bx, by, a, b, "#402445", 5);
            line(a, b, a + s * 8, b + 18, "#a6658c", 3);
          }
        oval(bx, by, 18, 14, "#170e29");
        oval(bx - 5, by - 5, 10, 7, "#502352");
        for (let j = -1; j < 2; j++) ball(bx + j * 6, by + 4, 2, red);

        for (let j = 0; j < 8; j++) {
          const cut = 7.15 + 0.055 * j,
            tip = E(t, 3, 4 + j * 0.17),
            snap = E(t, cut, cut + 0.47);
          if (tip <= 0 || snap >= 1) continue;
          const armY =
            y - 4 - j * 4 - 26 * rise(7, 8.5) + 5 * pulse(t, 4, 5, 7, 8);
          const ax = x + 11 * sin(j),
            ay = armY;
          line(
            bx,
            by,
            mix(bx, ax, tip * (1 - snap)),
            mix(by, ay, tip * (1 - snap)) - 17 * arc(snap),
            "#d0efff",
          );
          if (snap > 0) line(ax, ay, ax - 14 * snap, ay + 10 * snap, cyan);
        }
      });
      duck = pulse(t, 4, 5, 7, 8);
      z = 26 * rise(7, 8.5);
      slash(x, y - z - 17, 1, swing(t, 7.15, 0.85), cyan);
      weapon = t > 9 ? "bow" : "blade";
      projectile(t, hit - 0.58, hit, x + 13, y - 17, bx, by, cyan, true);
    } else if (name === "horseman") {
      const side = t >= 4 && t < 8 ? 1 : -1;
      const f = clamp((t % 4) / 4);
      const brake = clamp((t - 9.75) / 1.32);
      const from = w + 70 - ((w + 140) * 1.75) / 4;
      bx =
        t < 9.75
          ? mix(side < 0 ? w + 70 : -70, side < 0 ? -70 : w + 70, f)
          : from - (w + 140) * 0.33 * (brake - 0.5 * brake * brake);
      const reel = E(t, 9.25, 9.75),
        fall = E(t, 10.05, 11.02);
      const ride = 1 - brake;
      const b = y - 19 + 3 * sin(t * 15) * ride;
      const riderX = bx - 51 * fall,
        riderY = b - 12 - 24 * arc(fall) + 28 * fall;
      const leap = max(0, 1 - abs(bx - x) / max(80, w * 0.15));
      z = 60 * leap * (1 - reel);
      d = bx > x ? 1 : -1;
      enemy(() => {
        shadow(bx, y, 0, 27);
        oval(bx, b, 24, 10, "#563346");
        line(bx + side * 14, b, bx + side * 25, b - 20, "#784352", 11);
        rect(bx + side * 26 - 9, b - 21, 23, 10, "#291833");
        for (let j of [-16, -11, 11, 16])
          line(
            bx + j,
            b,
            bx + j + 10 * ride * sin(t * 15 + j),
            y,
            "#20142d",
            4,
          );
        c.save();
        c.translate(riderX, riderY);
        c.rotate(-1.5 * fall);
        rect(-9, -16, 19, 24, "#242036");
        rect(-11, -12, 23, 5, red);
        line(0, 0, side * 29, -26, amber, 3);
        c.restore();
        if (t > 9.25 && t < 11.55) {
          const ex = mix(x + 9, riderX, reel),
            ey = mix(y - 17, riderY, reel) - 26 * arc(reel);
          for (let j = 0; j <= 32; j++)
            oval(
              mix(x + 9, ex, j / 32),
              mix(y - 17, ey, j / 32) + 9 * arc(j / 32) * (1 - brake),
              2,
              1.6,
              j % 2 ? cyan : amber,
            );
        }
        dust(bx, t - 10.5, 1, amber);
      });
      bx = riderX;
      by = riderY;
    } else if (name === "witch") {
      bx = w * (0.7 + 0.17 * sin(t * 1.6));
      by = 39 + 13 * sin(3 * t);
      enemy(() => {
        model(1, bx, by + 21, -1, 0.86);
        line(bx - 30, by + 14, bx + 28, by + 14, amber, 3);
        for (let j = -2; j <= 2; j++)
          line(bx + 14, by + 14, bx + 33, by + 14 + j * 3, "#ae6245", 3);
        for (let j = 0; j < 9; j++)
          rect(bx - j, by - 26 + j, 2 * j + 2, 2, "#22143d");
        rect(bx - 14, by - 17, 28, 4, violet);
      });
      for (let j = 0; j < 4; j++) {
        const a = 1 + j * 2.7,
          b = a + 1.3;
        projectile(
          t,
          a,
          b,
          w * (0.7 + 0.17 * sin(a * 1.6)),
          39 + 13 * sin(a * 3),
          w * (0.24 + 0.085 * sin(b * 1.5)) + 16,
          y - 20,
          red,
        );
        projectile(
          t,
          b,
          b + 1.2,
          w * (0.24 + 0.085 * sin(b * 1.5)) + 16,
          y - 20,
          w * (0.7 + 0.17 * sin((b + 1.2) * 1.6)),
          39 + 13 * sin((b + 1.2) * 3),
          cyan,
        );
        const shield = pulse(t, b - 0.53, b - 0.08, b + 0.12, b + 0.56);
        if (shield > 0) {
          const kick = rise(b, b + 0.28);
          duck = 0.33 * kick;
          line(x + 6, y - 16, x + 16 - 6 * kick, y - 20, amber, 3);
          c.save();
          c.globalAlpha *= shield;
          oval(x + 16 - 6 * kick, y - 20, 5, 20 * shield, cyan);
          c.restore();
        }
        contact(x + 16, y - 20, t - b, cyan);
      }
    } else if (name === "swamp") {
      x = w * (0.22 + 0.48 * E(t, 1, 11));
      bx = w * 0.83;
      shade = "#5efca6";
      enemy(() => {
        oval(bx, y - 8, 32, 24, "#234947");
        for (let s of [-10, 10]) ball(bx + s, y - 14, 4, shade);
        for (let j = 0; j < 5; j++) {
          const a = [1, 2.7, 5.1, 6.65, 8.93][j],
            k = rise(a, a + (j % 2 ? 1.55 : 2.05)),
            X = w * (0.22 + 0.48 * E(a + 1, 1, 11));
          const ripple = unit(t, a - 0.57, a);
          if (ripple > 0 && ripple < 1)
            for (let i = 0; i < 18; i++)
              oval(
                X + 22 * ripple * cos(i * 0.35),
                y + 5 * ripple * sin(i * 0.35),
                2,
                1,
                cyan,
              );
          z = max(
            z,
            (j % 2 ? 37 : 52) * rise(a + 0.06, a + (j % 2 ? 1.51 : 1.97)),
          );
          for (let i = 0; i < (j % 2 ? 9 : 13) * k; i++)
            oval(
              X + sin(t * 5 + i * 0.3) * i,
              y - i * 3,
              11 - i * 0.55,
              5,
              i % 2 ? "#238874" : "#51b08e",
            );
          burst(X, y, (t - a) * 1.8, shade, 27);
        }
      });
      seal(bx, y, pulse(t, 10.4, 11.25, hit, hit + 0.4), shade, t);
      by = y - 10;
      slash(bx - 25, by, 1, swing(t, hit - 0.25, 0.52), shade);
    } else if (name === "golem") {
      shade = amber;
      by = y - 39;
      for (let a of [2, 5, 8]) {
        const f = unit(t, a, a + 1.5);
        tremor(bx, -1, t - a, 1.5, bx - x);
        z = max(z, 38 * rise(a + 0.48, a + 1.65));
        if (f > 0 && f < 1) burst(bx, y, f, amber, 46, true);
      }
      enemy(() => {
        model(3, bx, y, -1, 1.72, 0.24 + 0.52 * abs(sin((t * PI) / 3)));
        ball(bx, by, 7, amber);
      });

      const step = pulse(t, 9.05, 10.17, hit, hit + 0.5),
        cling = pulse(t, 10.22, 10.93, hit, hit + 0.42);
      x = mix(x, bx - 43, step) + cling * 24;
      z +=
        step * 19 +
        cling * 31 +
        12 * rise(9.42, 10.16) +
        6 * rise(10.24, 10.95);
      if (step > 0) line(bx - 12, y - 30, bx - 46, y - 17, "#82798e", 7 * step);
      if (cling > 0) line(x + 6, y - z - 15, bx - 9, y - 56, "#d69d63", 3);
      if (t > hit - 0.34 && t < hit + 0.2)
        line(x + 9, y - z - 18, bx, by, amber, 4);
      slash(bx - 17, by, 1, swing(t, hit - 0.23, 0.5), amber);
    } else if (name === "pack") {
      shade = cyan;
      for (let j = 0; j < 3; j++) {
        const start = [1, 2.86, 5.1][j],
          strike = [3.9, 6.48, hit][j],
          side = j === 1 ? -1 : 1;
        if (t < start || t > strike + 0.55) continue;
        const approach = E(t, start, strike - 1.2),
          leap = rise(strike - 1.2, strike);
        const q =
          mix(side === 1 ? w + 50 : -50, x + side * 70, approach) -
          side * 41 * E(t, strike - 1.2, strike);
        const base = y - (j === 1 ? 10 : 0);
        if (t > strike - 1.5) d = side;
        seal(
          q,
          base,
          pulse(t, strike - 1, strike - 0.24, strike, strike + 0.45),
          cyan,
          t,
          6,
        );
        c.save();
        c.globalAlpha *= 1 - E(t, strike, strike + 0.55);
        model(2, q, base - 29 * leap, -side, 1.12, 0.52);
        c.restore();
        slash(x, y - 19, side, swing(t, strike - 0.24, 0.51), amber);
        if (j < 2) burst(q, base - 14, (t - strike) * 1.6, cyan, 36);
        else {
          bx = q;
          by = base - 17;
        }
      }
    } else {
      const flip = pulse(t, 3, 3.3, 6, 6.3);
      x += flip * w * 0.12;
      bx = mix(w * 0.7, w * 0.13, flip);
      d = 1 - 2 * pulse(t, 3.2, 3.6, 6.2, 6.6);
      by = y - 25 - 28 * pulse(t, 6.2, 7.6, 10, 11);
      enemy(() => {
        const mist = max(
          pulse(t, 2.7, 3, 3.3, 3.75),
          pulse(t, 5.7, 6, 6.3, 6.75),
        );
        c.save();
        c.globalAlpha *= 1 - mist;
        const scale = 1 + 1.05 * pulse(t, 6.3, 7, 10, 11);
        wings(bx, by, t, scale);
        model(1, bx, by + 23, -d, 1.16);
        for (let j = -1; j <= 1; j++) rect(bx + j * 6, by - 32, 4, 9, amber);
        c.restore();
        for (let i = 0; i < 12; i++)
          bat(
            bx + 55 * sin(t * 4 + i),
            by + 27 * cos(t * 5 + i * 3),
            t + i,
            0.78,
            "#171127",
          );
      });
      c.save();
      c.globalAlpha *= E(t, hit - 0.36, hit + 1.15) * 0.54;
      rect(0, 0, w, h, "#ffd28d");
      c.restore();
      weapon = "lantern";
      shade = amber;
    }
    hunter(x, y, d, t, t * 9, 0.7, duck, weapon, z);
    if (name === "king" && t > hit - 0.6) {
      const light = pulse(t, hit - 0.6, hit, hit + 0.23, hit + 0.85);
      c.save();
      c.globalAlpha *= light;
      line(x + 14, y - 20, bx, by, "#ffeda1", 5);
      glow(bx, by, 40, amber);
      c.restore();
    }
    burst(bx, by, (t - hit) / 1.2, shade, variant.rare ? 92 : 55);
    if (variant.rare) flock(bx, by, -1, t, 1);
  }
  const scenes = { vampire, wolf: werewolf, ghost: spirit, gargoyle };
  let scene,
    layer,
    previous,
    changed,
    oldName,
    heroAlpha = 1;
  return function draw(t, p, name, clock, breeze, variant) {
    worldTime = t;
    const u = variant?.age ?? clock % 15;
    main.clearRect(0, 0, w, h);
    if (p <= 0) return;
    if (scene !== name) {
      oldName = scene;
      previous = layer;
      layer = background(name);
      changed = t;
      scene = name;
    }
    c.save();
    c.imageSmoothingEnabled = false;
    // Twilight opens from the moon as a stepped curtain of fog.
    if (p < 1) {
      c.beginPath();
      for (let x = 0; x < w; x += 4) {
        const f = clamp(
          p * 2.01 -
            abs(x / w - 0.545) * 1.4 -
            0.11 * sin(x * 0.045) -
            0.05 * cos(x * 0.21),
        );
        c.rect(x, 0, 4, round(h * f));
      }
      c.clip();
    }
    if (previous && t - changed < 2.46) {
      c.drawImage(previous, 0, 0);
      c.save();
      c.globalAlpha = E(t - changed, 0, 2.46);
      c.drawImage(layer, 0, 0);
      c.restore();
    } else {
      previous = null;
      c.drawImage(layer, 0, 0);
    }
    if (previous) {
      c.save();
      c.globalAlpha = 1 - E(t - changed, 0, 2.46);
      atmosphere(t, oldName, breeze);
      c.globalAlpha = E(t - changed, 0, 2.46);
      atmosphere(t, name, breeze);
      c.restore();
    } else atmosphere(t, name, breeze);
    c.save();
    c.globalAlpha *= E(p, 0.6, 0.91);
    heroAlpha = c.globalAlpha;
    c.globalAlpha *= E(u, 0, 0.82) * (1 - E(u, 13.13, 15));
    if (scenes[name]) scenes[name](u);
    else battle(name, u, variant);
    c.restore();
    for (let j = 0; j < w / 17; j++) {
      const x = ((j * 103 + 17 * t) % (w + 90)) - 45;
      oval(x, h * (0.948 + 0.037 * sin(j * 14.5 + t)), 29, 4, "#cecaff13");
    }
    c.restore();
  };
}
