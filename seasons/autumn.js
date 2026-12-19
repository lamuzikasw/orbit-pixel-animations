import { casts } from "./staging.js";
import { models } from "./models.js";
// Orthographic voxel scene. X runs across the shoulders, Y faces forward, Z points up.
const { sin, cos, abs, min, max, round, floor, sqrt, PI } = Math,
  tau = 2 * PI;
const clamp = (x) => max(0, min(1, x)),
  smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x)),
  mix = (a, b, u) => a + u * (b - a);
function rand(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function costume(box, id, pose, carry, raise, g, k) {
  if (id === 3) {
    // The dog's stride, wagging tail and ears share the same 3D projection as the walkers.
    const fur = "e78739",
      cream = "fff2c9",
      dark = "482c30",
      ginger = "ffab51";
    const hop = abs(g) * 0.9;
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        const shift = side * g * 1.6 * end,
          up = max(0, side * k * end);
        box(side * 1.7, end * 3 + shift, up, 1.8, 2, 3.8, fur);
        box(side * 1.7, end * 3 + shift + 0.4, up, 1.85, 2.4, 1.3, cream);
      }
    const D = (x, y, z, a, b, c, color) => box(x, y, z + hop, a, b, c, color);
    D(0, -0.8, 2.2, 5.1, 9.3, 3.8, cream);
    D(0, -1, 3.5, 5.3, 9, 3.6, fur);
    D(0, -1, 6.6, 4, 8, 1, ginger);
    D(1.7 * k, -6, 5, 2.2, 3, 2, fur);
    D(k * 3, -7, 6.4 + g, 2, 2, 2, cream);
    D(0, 3.3, 4, 5.8, 2.1, 3.4, "d43d42");
    D(0, 5, 5.6, 6.7, 5.3, 5.1, ginger);
    D(0, 7, 5, 5.4, 3.5, 2.8, cream);
    D(0, 7.63, 7.7, 1.6, 0.6, 3, cream);
    D(0, 9, 6.65, 2.1, 1, 1.25, dark);
    for (const i of [-1, 1]) {
      D(i * 2.35, 4, 10.5, 2, 2.3, 2.2, fur);
      D(i * 2.8, 3.8, 12.4, 1.35, 1.7, 1.4 + 0.4 * g, fur);
      D(i * 2.4, 5.2, 10.7, 1.2, 0.3, 1.5, "ffad9a");
      D(i * 1.9, 7.7, 8, 1.1, 0.55, 1.45, dark);
    }
  } else {
    const [cap, band, shirt, pants, hair] = [
      ["c54c36", "ed7143", "2e8e87", "344665", "734037"],
      ["ffb137", "ffd370", "f59c24", "38495e", "4c2b32"],
      ["358684", "8bc9af", "bf3945", "394465", "593335"],
    ][id];
    const shoe = "432f38",
      skin = "ffbf91",
      trim = "ffefd0",
      ink = "39263a",
      bob = 0.55 * abs(g) - pose * 0.25;
    for (const side of [-1, 1]) {
      const f = carry ? 0 : side * g * 2.35,
        lift = carry ? 0 : max(0, k * side) * 1.6;
      box(side * 1.52, f * 0.4, 3.2 + bob, 2.4, 2.6, 3.8, pants);
      box(
        side * 1.52,
        f,
        1.3 + lift,
        2.25,
        2.35,
        2.6 + bob - lift * 0.45,
        pants,
      );
      box(side * 1.52, f, 1.3 + lift, 2.46, 2.48, 1, "74402b");
      box(side * 1.52, f + 0.55, lift, 2.7, 3.8, 1.55, shoe);
      box(side * 1.52, f + 1.55, lift + 0.55, 2.7, 1.8, 0.85, "ac5e38");
    }
    const B = (x, y, z, w, d, h, col) =>
      box(x, y + max(0, z - 8) * pose * 0.047, z + bob, w, d, h, col);
    B(0, 0, 5.25, 6.35, 4.4, 6.7, shirt);
    B(0, 0, 5.2, 6.55, 4.6, 0.6, band);
    B(0, 2.23, 5.8, 0.4, 0.35, 5, "643946");
    for (const z of [6.8, 8.35, 9.9])
      B(0.4, 2.47, z, 0.5, 0.38, 0.55, "ffe5ac");
    for (const side of [-1, 1]) {
      const swing = carry ? 0 : -side * g * 1.8;
      const reach = raise * 4.4 + swing;
      const up = raise * 3.1;
      B(3.85 * side, reach * 0.32, 8, 2.35, 2.7, 2.9, shirt);
      for (let l = 0; l <= 4; l++) {
        const q = l / 4;
        B(
          3.94 * side,
          q * reach,
          9.6 - 3.8 * q + up * q,
          2.06,
          2.21,
          1.9,
          l < 3 ? shirt : l === 3 ? band : skin,
        );
      }
    }
    const wool = id === 0 ? "ffc34b" : id === 1 ? "ae3740" : "ffeaca";
    B(0, 0, 10.7, 7, 5.5, 1.8, wool);
    B(-1.6, 2.8, 8.5, 1.9, 0.75, 3, wool);
    B(-1.6, 2.9, 8.55, 1.91, 0.85, 0.55, trim);
    B(0, -2.61, 6.45, 5.2, 2.6, 4.75, "8d4a2d");
    B(0, -3.3, 9.2, 5.24, 2.1, 1.75, "ce7745");
    B(0, -4.32, 8.54, 1.22, 0.55, 1.5, "ffd68a");
    B(0, 0.15, 12, 6.6, 5.8, 5.6, skin);
    B(0, -1.7, 12.5, 7.3, 3.8, 5.8, hair);
    B(0, 0, 16.3, 7.5, 6.6, 2, hair);
    B(-1.6, 3.16, 15.8, 2.5, 0.75, 1.5, hair);
    for (const side of [-1, 1]) {
      B(side * 3.33, 1.05, 14.4, 1.1, 2.1, 2.8, hair);
      B(side * 3.41, 0.7, 13.1, 1.22, 1.6, 1.6, skin);
      B(side * 1.83, 3.14, 13.8, 0.93, 0.6, 1.54, ink);
      B(side * 1.83, 3.54, 14.9, 0.45, 0.15, 0.46, "fffbea");
      B(side * 2.24, 3.13, 13, 1.18, 0.5, 0.75, "fb896d");
    }
    B(0.1, 3.15, 12.58, 1.23, 0.29, 0.35, "a55741");
    B(0, 3.25, 13.5, 0.88, 0.86, 0.75, "ffa577");
    B(0, 0, 17, 8.7, 7.65, 1.6, band);
    B(0, -0.2, 18.55, 8, 7.05, 1.9, cap);
    B(-0.3, -0.48, 20.36, 6.5, 5.8, 1.24, cap);
    B(-0.6, -0.6, 21.5, 4.4, 3.6, 0.8, cap);
    if (id === 1) {
      B(0, 3.95, 17.1, 7, 3, 0.6, band);
      for (const side of [-1, 1])
        B(side * 3.6, -2.8, 10.4, 2.4, 2.1, 4.7, hair);
    } else {
      B(-0.7, -0.9, 22.2, 2.75, 2.66, 2.3, wool);
      for (let i = -3; i < 4; i += 2) B(i, 3.8, 17.1, 0.55, 0.3, 1.3, cap);
    }
  }
  // Rim and ambient occlusion using the depth discontinuities.
}
const storyNames = ["pile", "boats", "acorn", "pumpkins"];
export function prepare(canvas, make, night = false) {
  const D = 2;
  const unit = 3 / D;
  const columns = canvas.width,
    rows = canvas.height,
    w = columns * unit,
    h = rows * unit,
    main = canvas.getContext("2d"),
    actor = models(make, D, night, costume);
  let ctx = main;
  const rnd = rand(19471),
    choose = (a, b) => (night ? b : a);
  const grid = (n) => round(n / unit);
  function rect(x, y, width, height, color) {
    if (width < 1 || height < 1) return;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }
  function dot(x, y, a, b, color) {
    if (a <= 0 || b <= 0) return;
    rect(grid(x), grid(y), max(1, grid(a)), max(1, grid(b)), color);
  }
  function tile(x, y, rows, colors) {
    const left = grid(x) - floor(rows[0].length / 2),
      top = grid(y) - floor(rows.length / 2);
    for (let i = 0; i < rows.length; i++)
      for (let j = 0; j < rows[i].length; j++) {
        const ink = colors[rows[i][j]];
        if (ink) rect(left + j, top + i, 1, 1, ink);
      }
  }
  function shadow(x, y, rx, ry, col) {
    if (rx <= 0 || ry <= 0) return;
    const r = grid(ry),
      cx = grid(x),
      cy = grid(y);
    for (let j = -r; j <= r; j++) {
      const a = round((rx / unit) * sqrt(1 - (j / (r + 0.32)) ** 2));
      rect(cx - a, cy + j, 2 * a + 1, 1, col);
    }
  }
  function line(x, y, x2, y2, c, r = 1) {
    r = Math.max(r, 2 * unit);
    let u = grid(x),
      v = grid(y);
    const X = grid(x2),
      Y = grid(y2);
    const dx = abs(X - u),
      dy = -abs(Y - v),
      sx = u < X ? 1 : -1,
      sy = v < Y ? 1 : -1;
    let err = dx + dy;
    const n = max(1, grid(r));
    if (!Number.isFinite(err)) return;
    while (true) {
      rect(u, v, n, n, c);
      if (u === X && v === Y) break;
      const e = 2 * err;
      if (e >= dy) {
        err += dy;
        u += sx;
      }
      if (e <= dx) {
        err += dx;
        v += sy;
      }
    }
  }
  const backdrop = make(columns, rows),
    paint = backdrop.getContext("2d", { willReadFrequently: true });
  const C = (a, b) => (night ? b : a);
  const scale = (value, start, end) => smooth((value - start) / (end - start));
  const hue = night
    ? ["#992e4b", "#e95c49", "#fca54e", "#bb6544", "#fdcf69", "#bf4140"]
    : ["#b13229", "#f05326", "#ff9c23", "#d25818", "#ffcf3d", "#e83b20"];
  const shade = C("#63284252", "#140f3685");
  const bank = (x) =>
    h * (0.384 + 0.019 * sin(x * 0.023) + 0.038 * cos((x / w) * tau * 1.4));
  const path = (x) => h * (0.715 + 0.045 * sin(x * 0.013 + 0.45));
  const lampX = w - min(103, w * 0.122),
    lampY = h * 0.58;
  const r = rand(9042);
  function leaf(x, y, color, length = 5, angle = 0.6, tilt = 1) {
    const X = grid(x),
      Y = grid(y),
      len = max(1, grid(length)),
      cs = cos(angle),
      sn = sin(angle);
    const wide = max(0.2, tilt);
    for (let i = -len; i <= len; i++)
      for (let j = -len; j <= len; j++) {
        const u = (i * cs + j * sn) / len,
          v = (-i * sn + j * cs) / len / wide;
        const radius = 0.68 * (1 - abs(u) ** 1.4);
        if (abs(v) > radius || abs(u) > 0.96) continue;
        rect(
          X + i,
          Y + j,
          1,
          1,
          abs(v) < 0.124 && u < 0.39 && len >= 4
            ? "#ac491e"
            : v < -0.24 && len >= 4
              ? "#ffb934"
              : color,
        );
      }
    if (len >= 4)
      line(
        x - 1.2 * length * cs,
        y - 1.2 * length * sn,
        x - 0.7 * length * cs,
        y - 0.7 * length * sn,
        "#90391e",
      );
  }
  function trunk(x, y, dir, seed) {
    const random = rand(seed);
    const bark = C(
      ["#48273a", "#6f3731", "#934731", "#bc6435"],
      ["#241c38", "#382339", "#693148", "#934046"],
    );
    const tones =
      dir === 1
        ? C(
            ["#932c27", "#bb3623", "#e84a20", "#ff731e", "#ffad2a", "#ffd357"],
            ["#582044", "#7c2545", "#ac364e", "#cb4a43", "#fd783e", "#ff9d50"],
          )
        : C(
            ["#a04320", "#da5c16", "#f38416", "#ffa119", "#ffcc39", "#ffe476"],
            ["#632542", "#983142", "#bc4539", "#dc6440", "#ff8c43", "#ffb65c"],
          );
    shadow(x + 20, y + 4, 62, 8, shade);
    for (let i = 0; i < 8; i++) {
      const X = x + (random() - 0.5) * 68,
        Y = y + random() * 11;
      line(x - 4, y - 15, X, Y, bark[0], 6);
      line(x - 4, y - 15, X, Y - 1, bark[2], 3);
    }
    for (let j = 0; j < h * 0.73; j += unit) {
      const X = x + dir * (5 * sin(j * 0.074) - j * 0.085),
        Y = y - j,
        W = 9 + 11 * Math.exp(-j * 0.07);
      dot(X - W, Y, W * 2, unit, bark[0]);
      dot(X - W + 3, Y, W * 1.18, unit, bark[1]);
      dot(X - W + 4, Y, 4, unit, bark[2]);
      dot(X + 3 * sin(0.2 * j), Y, 3, unit, bark[2]);
    }
    for (const [a, b, c, d] of [
      [-2, -48, 42, -92],
      [30, -80, 70, -98],
      [36, -86, 42, -124],
      [-5, -58, -40, -105],
      [-2, -73, -12, -138],
      [55, -93, 83, -136],
    ]) {
      const x0 = x + dir * a,
        x1 = x + dir * c;
      line(x0 - 4, y + b, x1 - 4, y + d, bark[0], 8);
      line(x0 - 4, y + b, x1 - 4, y + d, bark[2], 4);
    }
    for (const [sx, sy, R] of [
      [-48, 6, 49],
      [51, 9, 47],
      [93, -4, 40],
      [1, 1, 55],
      [28, 24, 32],
      [-32, 44, 37],
      [61, 35, 25],
    ]) {
      const X = x + sx * dir,
        Y = sy;
      shadow(X, Y, R, R * 0.63, tones[0]);
      for (let j = 0; j < 93; j++) {
        const a = random() * tau,
          g = sqrt(random()),
          dx = g * cos(a),
          dy = g * sin(a),
          S = 5 + random() * 9;
        const i = max(
          0,
          min(4, floor(1.7 + random() * 1.7 - dy * 1.65 - dx * dir * 0.51)),
        );
        const A = X + R * dx,
          B = Y + R * 0.65 * dy;
        shadow(A, B, S, S * 0.62, tones[i]);
        for (let l = 0; l < 6; l++)
          dot(
            A + (random() - 0.5) * S * 2,
            B + (random() - 0.7) * S,
            2 + random() * 5,
            2 + random() * 2,
            tones[i + 1],
          );
      }
    }
  }
  function bench(x, y) {
    shadow(x + 7, y + 6, 53, 6, shade);
    for (const side of [-1, 1]) {
      dot(x + side * 32, y - 34, 4, 38, "#453346");
      dot(x + side * 32 + 4, y - 9, 4, 17, "#443042");
    }
    for (let j = 0; j < 5; j++) {
      const Y = y + [-34, -26, -18, -10, -6][j];
      dot(x - 43, Y, 88, 7, C("#813834", "#422338"));
      dot(x - 43, Y, 88, 4, C("#cc6534", "#95423a"));
      dot(x - 43, Y, 88, 1, C("#ffac53", "#ce7047"));
      for (const side of [-1, 1])
        dot(x + side * 32 + 1, Y + 2, 2, 2, "#573032");
    }
  }
  function light(x, y, t, k) {
    const iron = C("#4a3035", "#1b1732");
    shadow(x + 6, y, 16, 5, shade);
    dot(x - 3, y - 66, 6, 67, iron);
    dot(x - 1, y - 58, 1.5, 49, "#956449");
    dot(x - 6, y - 13, 12, 14, iron);
    dot(x - 9, y - 3, 18, 5, iron);
    const top = y - 81;
    const f = 0.95 + 0.05 * sin(t * 4);
    if (k > 0)
      for (let l = 7; l > 0; l--)
        shadow(x, top, 7 * l * f, 7 * l * f, "#ffaf3d14");
    for (let j = 0; j < 23; j++) {
      const a = 12 - j * 0.21;
      dot(x - a, top - 12 + j, a * 2, 1.5, iron);
      dot(
        x - a + 3,
        top - 12 + j,
        2 * a - 6,
        1.5,
        k > 0.35 ? "#ffdb6f" : "#ffe6ac",
      );
      dot(x - 2, top - 12 + j, 4, 1.5, "#fff9c9");
    }
    for (let j = 0; j < 10; j++)
      dot(x - j - 4, top - 22 + j, 2 * j + 8, 2, iron);
    dot(x - 2, top - 27, 4, 6, iron);
    dot(x - 10, top + 10, 20, 4, iron);
  }
  // Draw the park once. An irregular wind front uncovers it as the leaves land.
  ctx = paint;
  dot(0, 0, w, h, C("#f7bc64", "#393249"));
  const grove = C(
    ["#ad3f29", "#df6924", "#e88d24", "#fdac31", "#ffcd4e"],
    ["#1e213e", "#382343", "#632f4e", "#863949", "#ad5245"],
  );
  const pond = C(
    ["#65858b", "#82acaa", "#a6c8b7", "#bed5b4", "#d8dba9"],
    ["#202440", "#253154", "#32395a", "#464364", "#62526c"],
  );
  const land = C(
    [
      "#ac5129",
      "#c96526",
      "#db7d2c",
      "#ec963c",
      "#f2aa50",
      "#f7ba6a",
      "#ffcd82",
      "#ffda98",
    ],
    [
      "#47233d",
      "#572a43",
      "#6e3646",
      "#813d49",
      "#925050",
      "#a05e58",
      "#ad6d5f",
      "#bd806b",
    ],
  );
  dot(0, 0, w, h * 0.15, grove[1]);
  for (let i = 0; i < w; i += 19) {
    const Y = r() * 6 - 3;
    shadow(i, Y, 21, 18, grove[0]);
    for (let l = 0; l < 25; l++) {
      let x = i + r() * 35 - 17,
        y = Y + r() * 18 - 8;
      shadow(x, y, 3 + r() * 7, 2 + r() * 4, grove[floor(r() * 4)]);
      dot(x - 2, y - 2, 3, 2, grove[4]);
    }
    if (r() < 0.48) {
      dot(i, 0, 3, 17, C("#803d30", "#2e2031"));
      line(i, 12, i - 7, 1, C("#803d30", "#2e2031"), 2);
    }
  }
  // Group path pixels by colour so the painter switches state only eight times.
  const pathPixels = land.map(() => []);
  for (let col = 0; col < columns; col++) {
    const X = col * unit,
      b = bank(X),
      P = path(X),
      top = h * 0.085 + 2 * sin(X * 0.054) + r() * 2;
    dot(X, top, unit, b - top + 3, pond[1]);
    dot(X, top, unit, (b - top) * 0.34, pond[0]);
    dot(X, b - 10, unit, 10, pond[2]);
    dot(X, b, unit, 7, land[0]);
    dot(X, b + 4, unit, 6, land[3]);
    for (let row = grid(b + 8); row < rows; row++) {
      const y = row * unit,
        q = abs(y - P) / h;
      const n =
        sin(X * 0.024 + y * 0.062) * 0.51 +
        sin(X * 0.075 - y * 0.21) * 0.4 +
        r() * 0.62;
      let c =
        q < 0.147 + n * 0.019
          ? floor(6 + n)
          : floor(3 + n - 2 * max(0, (y / h - 0.9) * 8));
      pathPixels[min(7, max(0, c))].push(col, row);
    }
  }
  pathPixels.forEach((v, i) => {
    ctx.fillStyle = land[i];
    for (let j = 0; j < v.length; j += 2) ctx.fillRect(v[j], v[j + 1], 1, 1);
    v.length = 0;
  });
  for (let j = 0; j < w * 1.1; j++) {
    const X = r() * w,
      top = h * 0.095 + 2 * sin(X * 0.054),
      q = r() ** 1.45,
      Y = top + (bank(X) - top - 2) * q;
    dot(
      X,
      Y,
      2 + r() * 14,
      unit,
      q < 0.43 && r() < 0.32
        ? grove[2 + floor(r() * 3)] + "66"
        : pond[floor(r() * 5)] + "96",
    );
  }
  for (let i = 0; i < w * 0.85; i++) {
    const X = r() * w,
      Y = r() * h;
    if (Y < bank(X) + 6) continue;
    if (abs(Y - path(X)) < h * 0.113) {
      dot(X, Y, 1 + r() * 6, 1.5, r() > 0.5 ? land[4] : land[7]);
      continue;
    }
    shadow(X, Y, 4 + r() * 8, 1 + r() * 3, land[floor(r() * 5)]);
  }
  for (let i = 0; i < w * 0.56; i++) {
    const X = r() * w,
      Y = r() * h;
    if (Y < bank(X) + 1 || (abs(Y - path(X)) < h * 0.118 && r() > 0.21))
      continue;
    leaf(X, Y, hue[floor(r() * 6)], 2 + r() * 5, r() * tau, 0.46 + r() * 0.55);
  }
  if (w > 650) bench(w * 0.2, h * 0.573);
  const left = min(58, w * 0.08),
    right = w - min(38, w * 0.06);
  trunk(left, h * 0.76, 1, 111);
  if (w > 455) trunk(right, h * 0.69, -1, 881);
  for (let j = 0; j < w * 0.2; j++) {
    const X = r() * w,
      Y = h - 15 * r() ** 2;
    leaf(X, Y, hue[floor(r() * 6)], 3 + r() * 7, r() * tau, 0.57 + r() * 0.5);
  }
  ctx = main;
  const texture = paint.getImageData(0, 0, columns, rows),
    mask = new Float32Array(columns * rows),
    pollen = rand(46273);
  for (let i = 0; i < mask.length; i++) {
    const x = (i % columns) * unit,
      y = floor(i / columns) * unit;
    mask[i] = max(
      0.01,
      min(
        0.98,
        0.1 +
          (0.45 * y) / h +
          (0.27 * x) / w +
          0.07 * sin(x * 0.029 + y * 0.042) +
          0.05 * sin(x * 0.071 - y * 0.032) +
          0.12 * pollen(),
      ),
    );
  }
  const drift = Array.from({ length: round(w / 19) }, () => [
    r() * w,
    r(),
    r() * tau,
    floor(r() * 6),
  ]);
  const glints = Array.from({ length: round(w / 8) }, () => [
    r() * w,
    r(),
    r() * tau,
  ]);
  const E = (t, a, b) => smooth((t - a) / (b - a)),
    mod = (t, n) => ((t % n) + n) % n;
  function fall(t, p, front, breeze) {
    for (const [x, v, a, c] of drift) {
      if (v < 0.35 !== front) continue;
      const phase = mod(t * (0.13 + v * 0.11) + a, 1);
      const X =
        mod(
          x +
            t * (21 + v * 16) +
            18 * sin(t * 1.83 + a) +
            9 * sin(a + t * 4) +
            48 * p,
          w + 40,
        ) - 20;
      const Y = phase * (h + 20) - 10 + sin(phase * tau + a) * 7;
      const push = breeze ? breeze(X / w, Y / h) : 0;
      const angle = a + t * 2 + sin(t * 3 + a) + push * 3;
      leaf(
        X + 32 * push,
        Y - 19 * abs(push),
        hue[c],
        (front ? 7.2 : 4.7) * min(1, p * 9),
        angle,
        0.14 + 0.86 * abs(cos(t * 3.5 + a)),
      );
    }
  }
  function person(
    id,
    x,
    y,
    angle,
    distance,
    { still = false, jump = 0, lean = 0, lift = 0, hide = 0 } = {},
  ) {
    const sprite = actor(id, angle, distance * 0.15, lean, still, lift),
      n = 31 * D;
    if (hide >= 1) return;
    const height = round(n - hide * D * 23);
    shadow(x + 7, y + 2, 19 - jump * 0.13, 5, shade);
    shadow(x, y, 11, 3, "#40293754");
    ctx.drawImage(
      sprite,
      0,
      0,
      n,
      height,
      grid(x) - 15 * D,
      grid(y - jump + hide * 54) - 24 * D,
      n,
      height,
    );
  }
  function windBurst(x, y, t, count = 48) {
    if (t < 0 || t > 2.8) return;
    const g = rand(8453);
    for (let i = 0; i < count; i++) {
      const p = clamp(t / (0.93 + g() * 1.83)),
        dx = (g() - 0.5) * min(360, w * 0.5),
        H = 32 + g() * 90;
      const X = x + dx * p + sin(p * 9 + i) * 11,
        Y = y - 4 * H * p * (1 - p) + cos(i) * 8;
      if (p >= 1) continue;
      leaf(
        X,
        Y,
        hue[i % 6],
        (4 + g() * 6) * min(1, (1 - p) * 9),
        p * 10 + i,
        abs(cos(i + p * 9)) * 0.8 + 0.17,
      );
    }
  }
  function heap(t) {
    const x = w * 0.522,
      y = h * 0.765,
      grow = E(t, 0.08, 4.77),
      impact = E(t, 6.8, 7.08);
    const wind = E(t, 8.52, 10.05);
    const X =
      mix(-42, x - min(w * 0.19, 83), E(t, 0, 4.6)) -
      37 * E(t, 5.6, 6.77) +
      E(t, 10.65, 15) * w * 0.86;
    const sweep = t < 5.2 ? 0.5 + 0.5 * cos(t * 5.2) : 0;
    const bounce = clamp((t - 6.49) / 0.58);
    person(0, X, y - 10, 1.14, X, {
      still: t > 4.5 && t < 10.65,
      lift: 0.48 + 0.44 * sweep,
      lean: 0.1 + 0.64 * sweep,
      jump: 14 * 4 * bounce * (1 - bounce),
    });
    if (t < 6.45) {
      const p = 1 - E(t, 5.15, 6.45),
        rx = X + 24 + 36 * sweep * p,
        ry = y - 3;
      line(X + 4, y - 52, rx, ry, "#582e29", 4);
      line(X + 4, y - 52, rx, ry, "#f8bc6a", 2);
      line(rx - 9, ry - 3, rx + 10, ry + 3, "#502b31", 3);
      for (let j = -2; j <= 2; j++)
        line(rx + j * 4, ry + j, rx + j * 4 - 2, ry + 6 + j, "#663233", 2);
      for (let j = 0; j < 15; j++)
        leaf(
          rx + sin(j * 3.1) * 12 + j,
          ry + cos(j * 3) * 6,
          hue[j % 6],
          5,
          j + t,
          0.65,
        );
    }
    const leap = clamp((t - 5.77) / 1.07),
      jump = 4 * leap * (1 - leap);
    const DX =
      mix(w + 38, x + 114, E(t, 2.4, 5.77)) -
      114 * leap +
      wind * 56 +
      E(t, 9.84, 14.69) * (w * 0.53);
    const turn = E(t, 8.18, 8.88);
    const hide = E(t, 6.76, 7.02) * (1 - E(t, 7.94, 8.6));
    const dog = () =>
      person(3, DX, y + 4, mix(-1.26, 1.22, turn), DX + t * 1.6, {
        jump: 62 * jump + 14 * sin(PI * E(t, 8.06, 8.91)),
        hide,
      });
    const random = rand(711);
    const pileSize = 18 + grow * min(w * 0.12, 49);
    for (let z = 0; z < 6; z++)
      shadow(
        x,
        y - z * (1 + grow * 5) * (1 - impact * 0.69),
        pileSize * (1 - z * 0.132),
        9,
        hue[(z + 3) % 6],
      );
    shadow(x, y + 3, pileSize, 10, shade);
    for (let i = 0; i < 230; i++) {
      const u = 2 * random() - 1,
        k = random(),
        spread = impact * (random() - 0.5) * 95;
      const sx = x + u * pileSize + spread,
        sy =
          y +
          random() * 12 -
          (1 - u * u) * k * (10 + grow * 36) * (1 - impact * 0.76);
      if (i === 170 && t < 8.38) dog();
      leaf(
        sx,
        sy,
        hue[floor(random() * 6)],
        4 + random() * 7,
        random() * tau,
        0.46 + random() * 0.42,
      );
    }
    if (t >= 8.38) dog();
    windBurst(x, y, t - 6.82, 79);
    windBurst(x + 16, y - 16, t - 8.28, 27);
    if (t > 8.48 && t < 11.63)
      leaf(
        DX + 9,
        y - 31 + sin(t * 5) * 2 - 14 * sin(PI * E(t, 8.06, 8.91)),
        hue[0],
        8,
        0.5,
        0.75,
      );
  }
  function umbrella(x, y, a, t, red) {
    if (a < 0.03) return;
    const top = y - 40 * a - 20;
    line(x, y - 20, x, top, "#553444", 2);
    const colors = red
      ? ["#70273c", "#bd2d49", "#e84656", "#ff8681"]
      : ["#2b3651", "#23567c", "#2486ac", "#79cfdb"];
    const radius = grid(32 * a);
    for (let j = -radius; j <= radius; j++) {
      const k = abs(j) / max(1, radius),
        rise = round(grid(22 * a) * sqrt(1 - k * k)),
        bottom = round(2 * cos(k * 8) * a);
      const u = grid(x) + j,
        v = grid(top);
      rect(u, v - rise, 1, rise + bottom + 2, colors[0]);
      for (let l = -rise + 1; l <= bottom; l++) {
        const q = abs(j) / max(1, radius + l * 0.62);
        rect(
          u,
          v + l,
          1,
          1,
          colors[q > 0.84 ? 1 : q > 0.5 ? 2 : q > 0.45 ? 1 : q > 0.24 ? 3 : 2],
        );
      }
      if (j % 7 === 0) rect(u, v - rise, 1, 1, "#fff0cf");
    }
    dot(x - 1, top - 23 * a, 3, 4, "#5a3037");
  }
  function paper(x, y, t, C1, C2) {
    shadow(x, y + 4, 18, 3, "#313d5d69");
    for (let j = 0; j < 12; j++) {
      const ww = 21 - j;
      dot(x - ww, y - 11 + j, ww * 2, 1.7, j > 8 ? C2 : C1);
      dot(x - ww, y - 11 + j, ww - j * 0.61, 1.7, C2);
    }
    for (let i = -12; i <= 12; i++) {
      const length = 16 - abs(i) * 1.25;
      dot(x + i, y - 11 - length, 1.4, length + 1, i < 0 ? "#fff6d5" : C1);
    }
    dot(x - 15, y, 30, 1, "#fffeef");
    for (let j = 0; j < 5; j++)
      dot(x - 25 - j * 6, y + sin(t * 3 + j) * 2 - j * 0.6, 5, 1, "#ffefd199");
  }
  function boats(t) {
    const wet = E(t, 0, 1.9) * (1 - E(t, 11, 14)),
      open = E(t, 0.4, 1.46) * (1 - E(t, 11.86, 13));
    ctx.save();
    ctx.globalAlpha *= wet;
    dot(0, 0, w, h, "#3e496941");
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const x = w * [0.303, 0.615, 0.783][i],
        y = h * (0.856 + 0.042 * sin(i * 3.6));
      const R = wet * min(w * 0.087, 66);
      shadow(x, y + 1, R, 9 * wet, "#866164");
      shadow(x, y, R * 0.96, 8 * wet, C("#98b3ba", "#504c72"));
      if (wet > 0.45)
        for (let q = 0; q < 3; q++) {
          const f = mod(t * 1.72 + i * 0.65 + q * 0.4, 1),
            X = x + cos(9 * q) * R * 0.6,
            Y = y + sin(q * 2) * 4;
          dot(X - 9 * f, Y - 2 * f, 18 * f, 1, "#fff9e6bd");
          dot(X - 6 * f, Y + 2 * f, 12 * f, 1, "#fff9e6cd");
        }
    }
    for (const i of [1, 0]) {
      const u = E(t, 0.56 + i * 0.46, 14 - i * 0.48),
        X = mix(-38 - i * 60, w + 118 - i * 72, u) + sin(t * 1.4 + i * 3) * 9;
      const Y = h * (i ? 0.309 : 0.252) + sin(t * 3 + i * 2) * 2;
      paper(X, Y, t, i ? "#f78875" : "#fbf4d0", i ? "#b43f49" : "#dfaf67");
    }
    for (const i of [0, 1]) {
      const landing = 6.86 + i * 2.85,
        puddle = w * (i ? 0.615 : 0.783);
      const X =
        mix(-42 - i * 52, puddle, E(t, 0, landing)) +
        (w + 44 - puddle) * E(t, landing + 0.25, 13.55 + i * 1.42);
      const y = h * (i ? 0.897 : 0.836),
        u = clamp((t - 6.1 - i * 2.85) / 0.76),
        jump = 4 * u * (1 - u) * 12;
      person(i ? 2 : 1, X, y, 1.15, X, { jump, lift: 0.7 });
      umbrella(X + 9, y - jump, open, t, i);
      const elapsed = t - 6.86 - i * 2.85;
      if (elapsed > 0 && elapsed < 0.62)
        for (let j = 0; j < 14; j++) {
          const f = elapsed / 0.62;
          dot(
            puddle + cos(j * 3.4) * 38 * f,
            y - 4 * f * (1 - f) * (11 + 11 * sin(j * 2.4)),
            3,
            3,
            "#e9faff",
          );
        }
    }
    ctx.save();
    ctx.globalAlpha *= wet;
    for (let j = 0; j < w * 0.19; j++) {
      const x = mod(j * 113.17 - t * 43, w),
        y = mod(j * 32.1 + t * (179 + (j % 5) * 11), h + 12);
      line(x, y, x - 3, y + 10, "#f3fcffbf");
    }
    ctx.restore();
  }
  function nut(x, y) {
    shadow(x, y, 5, 6, "#773932");
    shadow(x - 1, y - 1, 4, 5, "#db7842");
    shadow(x, y - 4, 6, 3, "#66362c");
    dot(x + 1, y - 9, 2, 5, "#773731");
    dot(x - 3, y, 2, 2, "#ffeab1");
  }
  function squirrel(t) {
    const nest = w * 0.23,
      spot = w * 0.54,
      y = h * 0.755;
    const X =
      mix(w + 44, spot + 34, E(t, 0, 2.62)) + w * 0.51 * E(t, 11.4, 15.46);
    const bend = E(t, 1.94, 2.54) * (1 - E(t, 3.54, 4.34));
    person(1, X, y, -1.2 + 2.35 * E(t, 10.75, 11.94), X, {
      still: t > 2.62 && t < 11.4,
      lift: bend,
      lean: bend,
    });
    const run = E(t, 0.12, 5.84),
      back = E(t, 7.03, 10.79),
      exit = E(t, 12.41, 15.25);
    const sx =
      mix(-34, spot - 18, run) + (nest - spot + 18) * back - (nest + 44) * exit;
    const sy = y + 6 * sin(PI * run) - 16 * sin(PI * back);
    const f = 1 - 2 * E(t, 6.36, 6.96);
    const digging = E(t, 10.57, 11.1) * (1 - E(t, 11.96, 12.35));
    const bounce = abs(sin(sx * 0.094)) * 7 * (1 - digging);
    shadow(sx, sy, 19, 3, shade);
    const Y = sy - bounce;
    for (let j = 0; j < 19; j++) {
      const k = j / 18,
        A = sx - f * (11 + 13 * sin(PI * k) + k * 6),
        B = Y - 8 - k * (33 + 3 * sin(t * 4));
      const radius = 4 + sin(PI * k) * 6;
      shadow(A, B, radius + 1.6, radius * 0.86 + 1, "#562338");
      shadow(A, B, radius, radius * 0.81, "#943023");
      shadow(A - f, B - 1, radius * 0.86, radius * 0.64, "#c14e18");
      dot(A - f * radius * 0.68, B - 4, 3, 4, "#ffdd87");
    }
    shadow(sx, Y - 10, 14, 11, "#562338");
    shadow(sx, Y - 12, 12, 9, "#d7621b");
    shadow(sx + 6 * f, Y - 9, 6, 7, "#ffdc9b");
    const H = Y - 22 + digging * (8 + 5 * sin(t * 19));
    shadow(sx + 9 * f, H, 11.5, 10.5, "#602338");
    shadow(sx + 9 * f, H, 10, 9, "#ce521b");
    shadow(sx + 15 * f, H + 3, 6, 4, "#ffdd9c");
    dot(sx + 20 * f, H + 1, 3, 3, "#381f32");
    dot(sx + 12 * f, H - 3, 4, 5, "#3b1b20");
    dot(sx + 12 * f, H - 3, 2, 2, "white");
    for (const i of [-1, 1]) {
      dot(sx + 6 * f + i * 5, H - 14, 4, 9, "#b1431b");
      dot(sx + 7 * f + i * 5, H - 12, 2, 5, "#ff9361");
      dot(sx - 3 + i * (8 + sin(t * 21) * 3), Y - 3, 8, 4, "#733222");
    }
    const drop = E(t, 2.36, 3.36),
      grab = E(t, 5.68, 6.25);
    const nx = mix(mix(X - 13, spot, drop), sx + 21 * f, grab),
      ny = mix(y - 20 + 14 * drop - 8 * sin(PI * drop), H + 7, grab);
    if (t < 11.58) nut(nx, ny);
    for (let i = 0; i < 18; i++)
      leaf(
        nest - 20 + sin(i * 2.2) * 24,
        y + cos(i * 3) * 5,
        hue[i % 6],
        6,
        i + t * 0.1,
        0.6,
      );
    windBurst(nest - 20, y, t - 11.29, 18);
  }
  function pumpkin(x, y, r, glow, t) {
    if (r < 1) return;
    const flash = 0.89 + 0.11 * sin(t * 8 + x);
    if (glow > 0.02)
      for (let j = 5; j > 0; j--)
        shadow(
          x,
          y - r * 0.6,
          r * (1 + j * 0.35) * glow,
          r * (0.9 + j * 0.18) * glow,
          "#ffae321d",
        );
    shadow(x + 4, y, r + 5, r * 0.31, shade);
    dot(x - 2, y - r * 1.78, 5, r * 0.52, "#68492a");
    for (const i of [-2, 2, -1, 1, 0]) {
      const X = x + i * r * 0.34,
        Y = y - r * 0.71;
      shadow(X, Y, r * 0.44, r * (0.81 - 0.053 * abs(i)), "#a8331d");
      shadow(
        X,
        Y - 1,
        r * 0.39,
        r * (0.76 - 0.053 * abs(i)),
        i === 0 ? "#ff8b23" : "#e9641a",
      );
      dot(X - r * 0.18, Y - r * 0.51, r * 0.23, r * 0.22, "#ffb643");
    }
    if (r < 14) return;
    const ink = glow * flash > 0.5 ? "#fff57c" : "#57232a";
    for (const d of [-1, 1])
      for (let j = 0; j < 5; j++)
        dot(x + d * r * 0.42 - j * 0.8, y - r + j * 1.45, 1.6 * j + 1, 2, ink);
    for (let i = -6; i <= 6; i++)
      dot(
        x + i * r * 0.106,
        y - r * 0.44 - abs(i) ** 2 * 0.14,
        r * 0.12,
        abs(i) % 4 ? 4 : 2,
        ink,
      );
  }
  function pumpkins(t) {
    const y = h * 0.803,
      x = w * 0.5,
      step = min(67, w * 0.126),
      dusk = E(t, 4.3, 8.8) * (1 - E(t, 13.36, 15));
    ctx.save();
    ctx.globalAlpha *= dusk;
    dot(0, 0, w, h, night ? "#130e3544" : "#3f164588");
    ctx.restore();
    light(lampX, lampY, t, night ? 1 : dusk);
    for (const d of [-1, 1]) {
      const X =
        x +
        d * mix(w * 0.5 + 39, min(w * 0.32, step + 47), E(t, 0, 3.85)) +
        d * E(t, 11.4, 15) * w * 0.54;
      const turn = E(t, 10.99, 11.9),
        down = E(t, 3.01, 3.91) * (1 - E(t, 4.46, 5.25));
      person(d < 0 ? 2 : 0, X, y, d * (2 * turn - 1) * 1.12, X, {
        still: t > 3.86 && t < 11.4,
        lift: 0.75,
        lean: down,
      });
      const place = E(t, 3.4, 4.29);
      const PX = mix(X - 18 * d, x + step * d, place);
      pumpkin(
        PX,
        y - 13 * (1 - place),
        18,
        E(t, d < 0 ? 6.2 : 8.1, d < 0 ? 6.84 : 8.84),
        t,
      );
    }
    pumpkin(x, y + 6, 27, E(t, 7, 7.6), t);
    for (let j = 0; j < 28; j++) {
      const a = mod(t * 0.32 + j * 0.276, 1),
        X = x + sin(j * 3.53) * step * 1.7 + sin(t * 1.8 + j) * 12,
        Y = y - 22 - a * 95;
      if (dusk * sin(PI * a) > 0.42) {
        shadow(X, Y, 5, 4, "#ffda4a44");
        dot(X, Y, 2, 2, "#fff4a8");
      }
    }
  }
  let previous = -1;
  const gust = Array.from({ length: round(w * 0.15) }, () => [
    r() * w,
    r(),
    r(),
    floor(r() * 6),
  ]);
  function draw(t, p = 1, scene = "all", clock = t, breeze = null, variant) {
    ctx.imageSmoothingEnabled = false;
    const name = scene === "all" ? storyNames[floor(clock / 15) % 4] : scene,
      groups = casts(name, clock, variant);
    ctx.clearRect(0, 0, columns, rows);
    if (p <= 0) return;
    if (p < 1) {
      if (previous !== p)
        for (let i = 0; i < mask.length; i++)
          texture.data[i * 4 + 3] = 255 * smooth((p - mask[i] + 0.07) / 0.085);
      ctx.putImageData(texture, 0, 0);
    } else ctx.drawImage(backdrop, 0, 0);
    previous = p;
    ctx.save();
    ctx.globalAlpha = smooth((p - 0.67) / 0.33);
    for (const [x, z, a] of glints) {
      const y = bank(x) * (0.39 + 0.46 * z),
        k = sin(a + t * 1.9);
      if (k > 0)
        dot(
          x + 4 * sin(t + a),
          y,
          1 + 12 * z * k,
          1,
          C("#ffeda9ad", "#c0c7ec91"),
        );
    }
    light(lampX, lampY, t, night ? 1 : 0);
    ctx.restore();
    if (p < 1) {
      for (const [x, v, a, c] of gust) {
        const f = (p - (0.27 * x) / w - 0.2 * a) / 0.59;
        if (f <= 0 || f >= 1) continue;
        const u = f * (2 - f);
        leaf(
          x - 65 + u * 115 + 13 * sin(8 * f + a * 8),
          h * (-0.07 + u * (0.5 + 0.66 * v)) + 14 * cos(8 * f + a * 4),
          hue[c],
          (5 + 7 * v) * min(1, (1 - f) * 7),
          f * 9 + a * 6,
          0.37 + 0.54 * abs(sin(f * 9)),
        );
      }
    }
    for (const { name, u } of groups)
      if (name === "acorn") {
        ctx.save();
        ctx.globalAlpha *= E(u, 0, 1.8) * (1 - E(u, 13, 15)) * p;
        for (let i = 0; i < 6; i++)
          shadow(
            w * 0.51,
            h * 0.75,
            w * (0.43 - 0.034 * i),
            h * (0.21 - 0.026 * i),
            C("#759fad0d", "#9b90d60f"),
          );
        ctx.restore();
      }
    fall(t, p, false, breeze);
    for (const { name, u } of groups) {
      ctx.save();
      ctx.globalAlpha = E(p, 0.7, 1) * E(u, 0, 0.84) * (1 - E(u, 13.86, 15));
      if (name === "pile") heap(u);
      if (name === "boats") boats(u);
      if (name === "acorn") squirrel(u);
      if (name === "pumpkins") pumpkins(u);
      ctx.restore();
    }
    fall(t, p, true, breeze);
  }
  return draw;
}
