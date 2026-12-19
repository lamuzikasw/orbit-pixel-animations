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
    // The dog's stride, wagging tail and ears share the same 3D projection as the gardeners.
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
    D(k, -6, 5, 2.2, 3, 2, fur);
    D(k * 2, -7, 6, 2, 2, 2, cream);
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
      ["ffbf48", "cd5737", "f37445", "385571", "734037"],
      ["fb7864", "fce39b", "38b6af", "38495e", "4c2b32"],
      ["6ec4cb", "f5e1ad", "ffbe44", "52618b", "8a4532"],
    ][id];
    const shoe = "432f38",
      skin = "ffbf91",
      trim = "ffefd0",
      ink = "39263a",
      bob = 0.55 * abs(g) - pose * 0.25;
    for (const side of [-1, 1]) {
      const f = side * g * 2.3,
        lift = max(0, side * k) * 1.6;
      box(side * 1.52, f * 0.4, 3.2 + bob, 2.4, 2.6, 3.8, pants);
      box(
        side * 1.52,
        f,
        1.3 + lift,
        2.15,
        2.1,
        2.5 + bob - lift * 0.45,
        pants,
      );
      box(side * 1.52, f, 1.4 + lift, 2.3, 2.2, 0.75, trim);
      box(side * 1.52, f + 0.55, lift, 2.7, 3.8, 1.5, shoe);
      box(side * 1.52, f + 1.6, lift + 0.45, 2.7, 1.6, 0.8, "9c5940");
    }
    const B = (x, y, z, w, d, h, col) =>
      box(x, y + max(0, z - 8) * pose * 0.047, z + bob, w, d, h, col);
    B(0, 0, 5.6, 6, 4, 5.7, shirt);
    B(0, 0, 5.4, 6.1, 4.2, 1.7, pants);
    B(0, 2.1, 6.5, 4, 0.65, 2.1, pants);
    B(0, 2.51, 6.53, 2.8, 0.22, 1.3, "557798");
    B(0, 2.62, 7.77, 2.95, 0.22, 0.38, "95b3c5");
    for (const side of [-1, 1]) {
      B(side * 1.85, 2.15, 7, 1, 0.6, 4, pants);
      B(side * 1.85, 2.6, 8.2, 0.6, 0.35, 0.7, "ffd773");
      const reach = side === 1 ? raise : 0;
      const a = reach
        ? 2 + reach * 3.6
        : side === 1 && carry
          ? 1.8 + pose * 0.43
          : -g * side * 1.9;
      B(side * 3.86, a * 0.43, 8.1 + reach, 2.1, 2.6, 2.7, shirt);
      B(side * 3.95, a, 7 + reach * 3.5, 1.95, 2, 1.65, trim);
      B(side * 3.95, a + 0.3, 5.95 + reach * 5, 1.9, 1.8, 1.7, skin);
    }
    B(0, -2.5, 6.3, 5.4, 2.7, 4.4, id === 1 ? "d07b37" : "7a5141");
    B(0, -3.3, 8.5, 5.5, 1.9, 1.6, id === 1 ? "ffa641" : "b47748");
    B(0, -4, 8, 1, 1, 1.5, "ffd38f");
    B(0, -4.55, 8.35, 0.67, 0.23, 0.5, "8b5233");
    for (const side of [-1, 1])
      B(side * 2, -3.94, 6.53, 0.39, 0.2, 2.1, "d29a6c");
    B(0, 0, 10.6, 6.5, 4.85, 1.6, id === 0 ? "ce3c2d" : trim);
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
    if (id === 0) {
      // Wide straw brim, woven crown and poppy.
      B(0, 0.1, 17, 12, 7, 0.8, cap);
      B(0, 0.1, 17, 9, 10, 0.8, cap);
      B(0, 0.1, 17, 6, 11, 0.8, "ffce65");
      B(0, 0, 17.8, 8, 7, 1.2, band);
      B(0, 0, 19, 7.6, 6.6, 1.8, cap);
      B(0, 0, 20.8, 5.6, 4.8, 0.65, "ffd57d");
      B(-3.6, 2.65, 18, 2, 1.7, 1.9, "fa503e");
      if (carry) {
        // Turquoise watering can with handle and angled spout.
        const A = pose * 0.43;
        B(5, 3 + A, 3, 3.4, 4.4, 3.2, "498e9b");
        B(5, 3 + A, 5.7, 3.8, 4.8, 0.6, "9eddda");
        B(5, 3 + A, 6.2, 2.8, 3.6, 0.25, "255b68");
        for (let i = 0; i < 4; i++)
          B(
            5,
            5 + A + i,
            3.6 + i * 0.57 - pose * 0.25,
            1.25,
            1.5,
            1.5,
            "77b7bd",
          );
        B(5, 8.6 + A, 5.5 - pose * 0.25, 2.2, 1, 1.8, "cdd9c7");
      }
    } else {
      B(0, 0, 17, 8.7, 7.6, 1.25, band);
      B(0, -0.1, 18, 8.5, 7.2, 2, cap);
      B(0, -0.15, 20, 6.6, 5.5, 0.95, cap);
      B(0, 0, 20.9, 1.8, 1.6, 0.64, band);
      B(0, 4.5, 17, 7, 3, 0.8, cap);
      if (id === 1) {
        for (const side of [-1, 1]) B(side * 3.6, -2.8, 11, 2.45, 2, 3.5, hair);
      } else if (carry) {
        for (let j = 0; j < 5; j++) {
          B(4 + j * 0.42, 3 + j * 0.67, 6, 0.58, 0.55, 4 + j * 0.65, "488e48");
          B(
            4 + j * 0.42,
            3 + j * 0.67,
            10 + j * 0.65,
            2.35,
            2.3,
            2.15,
            ["fc796a", "fff4cf", "ff79a6", "fff6dd", "ff8844"][j],
          );
        }
      }
    }
  }
  // Rim and ambient occlusion using the depth discontinuities.
}
const storyNames = ["garden", "fetch", "kite", "rain"];
export function prepare(canvas, make, night = false) {
  const D = 2;
  const unit = 3 / D;
  const columns = canvas.width,
    rows = canvas.height,
    w = columns * unit,
    h = rows * unit,
    ctx = canvas.getContext("2d"),
    actor = models(make, D, night, costume);
  const rnd = rand(19471),
    choose = (a, b) => (night ? b : a);
  const ground = make(columns, rows),
    gc = ground.getContext("2d"),
    tex = gc.createImageData(columns, rows),
    data = tex.data,
    age = new Float32Array(columns * rows),
    alpha = new Uint8Array(columns * rows);
  const noise = rand(43221);
  const lawn = night
    ? ["#163b40", "#1d4947", "#22564c", "#2b6555", "#39755c", "#438462"]
    : ["#519859", "#69ad5c", "#83bf63", "#97ce6c", "#b2de7b", "#c9e78f"];
  const wave = (x, y) =>
    sin(x * 0.041 + y * 0.08) +
    0.65 * cos(x * 0.068 - y * 0.071) +
    0.7 * cos(x * 0.025 + y * 0.147) +
    0.4 * sin(y * 0.26 + x * 0.14);
  function birth(x, y) {
    const edge = min(x, w - x, y, h - y) / (h * 0.5);
    const a = Math.hypot((x - w * 0.25) / h, (y - h * 0.31) / h),
      b = Math.hypot((x - w * 0.73) / h, (y - h * 0.64) / h);
    return max(
      0.015,
      min(
        0.8,
        0.055 +
          0.6 * min(edge, 0.36 + a, 0.41 + b) +
          wave(x, y) * 0.052 +
          0.05 * sin(0.014 * x),
      ),
    );
  }
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < columns; col++) {
      const i = row * columns + col,
        x = col * unit,
        y = row * unit,
        edge = min(x, w - x, y, h - y);
      const q = clamp(
        0.65 +
          0.064 * wave(x, y) +
          0.084 * sin(x * 0.016 - y * 0.015) -
          0.21 * (y / h) ** 3 -
          0.19 * Math.exp(-edge / 10) +
          0.052 * (noise() - 0.5),
      );
      const j = round(q * 5),
        rgb = parseInt(lawn[j].slice(1), 16);
      data[4 * i] = rgb >> 16;
      data[4 * i + 1] = (rgb >> 8) & 255;
      data[4 * i + 2] = rgb & 255;
      alpha[i] = 238;
      age[i] = birth(x, y) + noise() * 0.085;
    }
  const grass = choose(
    ["#4d8c58", "#73ae60", "#91c25f", "#c5e075", "#e0f093"],
    ["#1b494b", "#2e7356", "#43885d", "#689f64", "#94bf7c"],
  );
  const flora = choose(
    ["#ff7488", "#fffef4", "#fffef4", "#ffca27", "#b187ed", "#ff9168"],
    ["#fa8da2", "#fff3d4", "#cbceff", "#ffd866", "#bd98ff", "#ff9f91"],
  );
  const tufts = [],
    flowers = [],
    motes = [];
  for (let i = 0; i < (w * h) / 152; i++) {
    const x = floor(rnd() * w),
      y = floor(rnd() * h),
      v = wave(x, y),
      dist = min(x, w - x, y, h - y);
    if (dist > 16 && rnd() < (y > h * 0.33 && y < h * 0.82 ? 0.53 : 0.22))
      continue;
    const tall = dist < 15 || v > 1.3;
    tufts.push({
      x,
      y,
      len: (tall ? 5 : 1) + rnd() * (tall ? 9 : 5),
      start: birth(x, y) + rnd() * 0.12,
      r: rnd(),
      angle: rnd() * 6,
    });
  }
  for (let i = 0; i < (w * h) / 4800; i++) {
    const x = rnd() * w,
      y = rnd() * h,
      kind = floor(rnd() * flora.length);
    for (let j = 0; j < 1 + floor(3 * rnd()); j++) {
      const a = round(x + 22 * rnd() - 11),
        b = round(y + 17 * rnd() - 8);
      flowers.push({
        x: a,
        y: b,
        len: 6 + floor(rnd() * 9),
        kind,
        start: birth(a, b) + 0.16 + rnd() * 0.12,
        offset: rnd() * 6,
        large: rnd() > 0.68,
      });
    }
  }
  flowers.sort((a, b) => a.y - b.y);
  for (let i = 0; i < w / 36; i++)
    motes.push([rnd() * w, rnd() * h, rnd() * tau, rnd()]);
  // World positions are independent of pixel density. Only integer cells reach the canvas.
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
    const left = grid(x) - rows[0].length,
      top = grid(y) - rows.length;
    for (let i = 0; i < rows.length; i++)
      for (let j = 0; j < rows[i].length; j++) {
        const ink = colors[rows[i][j]];
        if (ink) rect(left + j * 2, top + i * 2, 2, 2, ink);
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
  // Pixel silhouettes and highlights are evaluated directly on the selected grid.
  function flowerHead(x, y, kind, growth, large) {
    if (growth < 0.08) return;
    const r = max(1, round((large ? 4.45 : 2.9) * D * growth)),
      cx = grid(x),
      cy = grid(y);
    const colors = [
      ["#c2af93", "#ede3c7", "#fffdf1", "#ffffff"],
      ["#a83657", "#e34968", "#ff7581", "#ffb5ab"],
      ["#cc641d", "#ed9026", "#ffd33b", "#fff585"],
    ][kind];
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        const a = j / r,
          b = i / r,
          d = sqrt(a * a + b * b),
          angle = Math.atan2(b, a);
        let color;
        if (kind === 1) {
          if (
            abs(a) > 0.77 + 0.1 * cos(3 * b) - 0.62 * max(0, b) ** 2 ||
            b < -0.88 + 0.24 * cos(a * 12) + 0.14 * a
          )
            continue;
          color =
            colors[
              b > 0.66
                ? 0
                : abs(a) > 0.58 || b > 0.42
                  ? 1
                  : (a < -0.25 && b < 0.22) || (a > 0.32 && b < -0.25)
                    ? 3
                    : 2
            ];
          if (b < 0.06 && abs(a - 0.27 * b) < 0.08) color = colors[1];
        } else {
          const petals = kind === 0 ? 8 : 11;
          const lobe = cos(angle * petals);
          if (d > 0.82 + 0.17 * lobe) continue;
          color =
            colors[
              b > 0.42 && d > 0.76
                ? 0
                : b > 0.2 || lobe < -0.2
                  ? 1
                  : a + b < -0.56
                    ? 3
                    : 2
            ];
          if (d < 0.43)
            color =
              kind === 0
                ? b > 0.14
                  ? "#e68c21"
                  : a + b < -0.13
                    ? "#ffe06b"
                    : "#ffb225"
                : (i + j) % 3 === 0
                  ? "#8b421e"
                  : "#ae5824";
        }
        rect(cx + j, cy + i, 1, 1, color);
      }
  }
  function water(x, y, r, level, t) {
    const R = grid(r),
      cx = grid(x),
      cy = grid(y);
    if (R < 1) return;
    const edge = night ? "#334c77" : "#408495",
      top = night ? "#5987b5" : "#85d5ea",
      lit = night ? "#a4d5ed" : "#dcfcfd";
    const spans = [
      [-0.42, 0.24],
      [-0.65, 0.46],
      [-0.8, 0.89],
      [-1, 0.94],
      [-0.94, 1],
      [-0.79, 0.66],
      [-0.52, 0.46],
      [-0.21, 0.33],
    ];
    const count = round(4 * D * level);
    for (let k = -count; k < count; k++) {
      const f = clamp((k / count + 1) * 0.5) * 7,
        index = min(6, floor(f)),
        z = f - index;
      const l = cx + round(R * mix(spans[index][0], spans[index + 1][0], z));
      const n =
        cx + round(R * mix(spans[index][1], spans[index + 1][1], z)) - l + 1;
      rect(l, cy + k + D, n, 1, edge);
      rect(
        l,
        cy + k,
        n,
        1,
        k + count < D
          ? edge
          : k > count * 0.5
            ? night
              ? "#49749e"
              : "#68bfdc"
            : top,
      );
      if (k === -count + 2) rect(l + 2, cy + k, max(1, n - 5), 1, lit);
    }
    if (level < 0.55) return;
    const sway = round(sin(t * 3 + x) * D);
    for (let j = 0; j < 4; j++)
      rect(
        cx + round(R * [-0.38, 0.3, 0.14, -0.64][j]) + sway,
        cy + [-2, 1, 0, 1][j] * D,
        round(R * [0.46, 0.28, 0.09, 0.13][j]),
        1,
        lit,
      );
    for (let j = 0; j < 2; j++) {
      const u = cx + round((j ? 0.44 : -0.32) * R),
        v = cy + (j ? -D : D),
        q = (t * 1.45 + x * 0.017 + j * 0.53) % 1;
      const rx = round(q * 4 * D),
        ry = round(q * 1.45 * D);
      if (q > 0.85) continue;
      for (let k = -ry; k <= ry; k++) {
        const span = round(rx * sqrt(1 - (k / (ry + 0.14)) ** 2)),
          width = abs(k) === ry ? span + 1 : 1;
        rect(u - span, v + k, width, 1, lit);
        rect(u + span - width + 1, v + k, width, 1, lit);
      }
    }
  }
  function cloud(x, y) {
    const shapes = [
      [-17, 1, 9, 7],
      [-8, -5, 9, 9],
      [1, -7, 11, 11],
      [11, -3, 8, 7],
      [20, 1, 7, 5],
    ];
    for (let j = -19; j <= 10; j++)
      for (let i = -28; i <= 28; i++) {
        let m = 2;
        for (const [a, b, r, s] of shapes)
          m = min(m, ((i - a) / r) ** 2 + ((j - b) / s) ** 2);
        if (m > 1.1) continue;
        rect(
          x + round(i / unit),
          y + round(j / unit),
          1,
          1,
          j > 4 ? "#afcce8" : j > 1 || m > 0.89 ? "#daeafa" : "#fffef3",
        );
      }
  }
  function rainbow(amount) {
    const X = grid(w / 2),
      Y = grid(h * 0.65),
      R = min(grid(w * 0.35), 72 * D),
      H = grid(h * 0.54);
    const palette = [
      "#ff5868",
      "#ff9240",
      "#ffdc43",
      "#77df79",
      "#49bdfa",
      "#9971ef",
    ];
    const step = min(2 * D, max(1, floor(min(R, H) / 11)));
    // Nested integer spans fill the bands without seams or antialiased edges.
    for (let y = 0; y <= H; y++) {
      let previous = Infinity;
      for (let j = 0; j <= palette.length; j++) {
        const a = R - j * step,
          b = H - j * step;
        const span = y > b ? -1 : floor(a * sqrt(1 - (y / (b + 0.26)) ** 2));
        if (j && previous >= 0) {
          for (const dir of [-1, 1]) {
            const start = X + (dir < 0 ? -previous : span + 1),
              end = X + (dir < 0 ? -span - 1 : previous);
            const cut = X - R + round(R * 2 * min(1, amount * 1.45));
            rect(start, Y - y, min(end, cut) - start + 1, 1, palette[j - 1]);
          }
        }
        previous = span;
        if (span < 0) break;
      }
    }
    for (const dir of [-1, 1]) cloud(X + dir * (R - step * 3), Y - D);
  }
  let last = -1;
  function soil(progress) {
    if (progress !== last) {
      for (let i = 0; i < age.length; i++)
        data[4 * i + 3] = progress >= age[i] ? alpha[i] : 0;
      gc.putImageData(tex, 0, 0);
      last = progress;
    }
    ctx.drawImage(ground, 0, 0);
  }
  // All scenes share one meadow and clock. Only actors and props fade between stories.
  const ease = (t, a, b) => smooth((t - a) / (b - a));
  function heart(x, y, ratio) {
    const rows = [
      "0110110",
      "1111111",
      "1111111",
      "0111110",
      "0011100",
      "0001000",
    ];
    const unit = round(3 * smooth(ratio * 6));
    if (!unit) return;
    ctx.save();
    ctx.globalAlpha *= smooth((1 - ratio) * 4);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] === "1")
          dot(
            x + (i - 3) * unit,
            y + j * unit - 18 * ratio,
            unit,
            unit,
            j === 1 && i === 1 ? "#ffb8ae" : j < 4 ? "#f14c60" : "#bf2f50",
          );
    });
    ctx.restore();
  }
  function story(name, t) {
    const E = (a, b) => ease(t, a, b),
      pulse = (a, b, c, d) => E(a, b) * (1 - E(c, d));
    const actors = [],
      under = [],
      over = [];
    const person = (id, x, y, yaw, dist, extras = {}) => {
      const a = {
        id,
        x,
        y,
        yaw,
        step: dist * 0.14,
        lean: 0,
        carry: false,
        lift: 0,
        jump: 0,
        ...extras,
      };
      actors.push(a);
      return a;
    };
    const front = (a, side = 1, reach = 1.5, z = 6) => {
      const yaw = (round((a.yaw * 36) / tau) * tau) / 36;
      return [
        a.x + 2.65 * (cos(yaw) * side * 4 + sin(yaw) * reach),
        a.y +
          1.325 * (cos(yaw) * reach - sin(yaw) * side * 4) -
          2.3 * z -
          a.jump,
      ];
    };
    const on = (fn) => over.push(fn);
    if (name === "garden") {
      const x1 = 0.19 * w,
        x2 = 0.42 * w,
        x3 = 0.66 * w;
      const X =
        mix(-34, x1, E(0, 1.9)) +
        (x2 - x1) * E(3.55, 5.85) +
        (x3 - x2) * E(7.5, 9.85) +
        (w + 40 - x3) * E(11.9, 15.2);
      const lean =
        pulse(1.8, 2.25, 3.26, 3.65) +
        pulse(5.8, 6.25, 7.22, 7.7) +
        pulse(9.8, 10.3, 11.45, 12);
      person(0, X, h * 0.54, 1.12 - 0.13 * lean, X + 34, {
        lean,
        carry: true,
        lift: 0.28 * lean,
      });
      const partner = mix(-55, w + 48, E(0.6, 14.9));
      person(2, partner, h * 0.905, 0.98 + 0.21 * sin(t * 1.1), partner + 45, {
        carry: true,
      });
      under.push(() => {
        for (let j = 0; j < 3; j++) {
          const X = [x1, x2, x3][j] + min(44, w * 0.126),
            Y = h * 0.6,
            amount = E(0.1, 0.8) * (1 - E(13.5, 14.7));
          const radius = min(w * 0.088, 71);
          shadow(X, Y, radius * amount, 9 * amount, "#69452c55");
          for (let l = -3; l <= 3; l++) {
            const x = X + (l * radius) / 3.6,
              y = Y + sin(j + l * 2) * 6;
            const q =
              E(2.2 + 4 * j + abs(l) * 0.16, 3.74 + 4 * j + abs(l) * 0.18) *
              (1 - E(13.48 + abs(l) * 0.1, 14.85));
            if (q < 0.01) continue;
            const length = (28 + 10 * cos(l * 2 + j) + 9 * (l === 0)) * q;
            const top = y - length,
              dx = (3 * sin(t * 2 + l * 0.6) + l * 1.1) * q;
            line(x, y, x + dx, top, "#408652", 3);
            line(x + 1, y, x + dx + 1, top, "#77b342");
            for (const d of [-1, 1]) {
              const yy = y - length * (0.27 + 0.11 * d);
              line(x, yy, x + d * 8 * q, yy - 5 * q, "#3d8446", 3);
              line(x, yy - 1, x + d * 7 * q, yy - 6 * q, "#82be46", 2);
            }
            const flower = smooth((q - 0.38) / 0.62),
              r = (6 + (l === 0 ? 3 : 0)) * flower;
            if (r < 0.1) continue;
            flowerHead(
              x + dx,
              top,
              j,
              flower,
              l === 0 || (abs(l) === 2 && radius > 58),
            );
          }
        }
      });
    } else if (name === "fetch") {
      const base = w * 0.21,
        far = w * 0.82,
        y = h * 0.7,
        gain = E(0, 1.75),
        out = E(11.7, 15);
      const owner = person(
        1,
        mix(-24, base, gain) + (w + 30 - base) * out,
        y,
        0.98,
        mix(-24, base, gain) + (w + 30 - base) * out + 24,
        {
          lift: pulse(1.55, 2.2, 2.52, 3.12) + pulse(9.55, 10.18, 10.75, 11.35),
        },
      );
      const home = base + min(57, w * 0.15),
        run = E(2.64, 5.37),
        back = E(5.98, 9.35),
        turn = E(5.45, 6.07);
      const dx =
        mix(-64, home, E(0, 2.16)) +
        (far - home) * (run - back) +
        (w + 70 - home) * E(11.2, 14.7);
      const dog = person(
        3,
        dx,
        y + 12 * sin(run * PI) - h * 0.15 * sin(back * PI),
        1.31 - 2.61 * turn + 2.61 * E(10.95, 11.6),
        dx + 64 + (far - home) * 2 * back,
        {
          jump:
            10 * pulse(4.7, 5.1, 5.45, 5.79) +
            7 * pulse(9.9, 10.22, 10.4, 10.73),
        },
      );
      const [handX, handY] = front(
        owner,
        1,
        2 + owner.lift * 3.6,
        6 + owner.lift * 5,
      );
      const mouthX = dog.x + sin(dog.yaw) * 24,
        mouthY = dog.y + cos(dog.yaw) * 12 - 14 - dog.jump;
      let bx = handX,
        by = handY;
      if (t >= 2.4 && t < 5.4) {
        const f = clamp((t - 2.4) / 3),
          q = clamp(f / 0.64);
        bx = mix(base + 18, far + 24, 1 - (1 - f) ** 1.55);
        const arc = (a, b) => {
          const u = clamp((f - a) / (b - a));
          return 4 * u * (1 - u);
        };
        by =
          y -
          8 -
          26 * (1 - q) -
          h * 0.39 * arc(0, 0.64) -
          h * 0.15 * arc(0.64, 0.89) -
          h * 0.04 * arc(0.89, 1);
      } else if (t >= 5.4 && t < 10.15) {
        const lift = E(5.4, 5.76),
          give = E(9.46, 10.15);
        bx = mix(mix(far + 24, mouthX, lift), handX, give);
        by = mix(mix(y - 8, mouthY, lift), handY, give) - sin(PI * give) * 12;
      }
      under.push(() => shadow(bx, y, 9, 2, "#3d493842"));
      on(() => {
        const size = 1 + 0.26 * pulse(5.1, 5.7, 9.3, 9.9);
        shadow(bx, by, 8.6 * size, 8.6 * size, "#77263f");
        shadow(bx, by - 1.6, 6.4 * size, 5.8 * size, "#ff513c");
        dot(bx - 4, by - 5, 4, 2, "#fff4c4");
        dot(bx - 5, by + 2, 8, 1, "#ffa63e");
        if (t > 9.6 && t < 11.75) heart(home, y - 52, (t - 9.6) / 2.15);
      });
    } else if (name === "kite") {
      const X = mix(-36, w + min(w * 0.29, 280) + 52, t / 15),
        Y = h * 0.8 + sin(t * 0.82) * h * 0.065;
      const kid = person(2, X, Y, 1.12 + 0.32 * sin(t * 0.71), X + 20, {
        lift: 0.88,
      });
      const friend = X - min(w * 0.29, 280) + 13 * sin(t * 0.9);
      person(1, friend, h * 0.76, 1.2, friend + 180, {
        jump:
          12 * pulse(6.6, 6.92, 7.05, 7.4) + 14 * pulse(8.1, 8.48, 8.52, 8.85),
        lift: pulse(6.3, 6.8, 8.5, 9.1),
      });
      const [hx, hy] = front(kid, 1, 5.2, 10.4);
      const rising = E(0.55, 3.7) * (1 - E(11.4, 14.2)),
        kx =
          X +
          mix(49, -min(0.14 * w, 163), E(1.55, 5.8)) +
          rising * sin(t * 2.25) * 25;
      const ky = mix(
        Y - 23,
        h * 0.22 + sin(2.5 * t) * 7 + cos(1.4 * t) * 4,
        rising,
      );
      under.push(() => shadow(kx + 26, Y + 5, 16, 5, "#29385829"));
      on(() => {
        let ax = hx,
          ay = hy;
        for (let j = 1; j <= 60; j++) {
          const k = j / 60,
            x = mix(hx, kx, k),
            y = mix(hy, ky, k) + sin(k * PI) * (9 + 4 * sin(t * 2));
          line(ax, ay, x, y, "#6b5153a3");
          ax = x;
          ay = y;
        }
        const shift = round(sin(t * 3) * 2);
        ax = kx - shift * 3;
        ay = ky + 21;
        for (let j = 1; j <= 23; j++) {
          const x =
            kx -
            shift * 3 -
            j * 2.35 +
            6 * sin(j * 0.39 - t * 5) -
            6 * sin(-t * 5);
          const y = ky + 21 + j * 0.94 + 4 * sin(j * 0.31 - t * 4);
          line(ax, ay, x, y, "#a43d44");
          if (j % 7 === 0)
            tile(x, y, ["C.C", ".Y.", "C.C"], {
              C: j % 2 ? "#ff6558" : "#ffd733",
              Y: "#fff6bd",
            });
          ax = x;
          ay = y;
        }
        for (let j = -6 * D; j <= 7 * D; j++) {
          const u = j / D;
          const cx = grid(kx) - round((shift * j) / 7),
            cy = grid(ky) + j;
          const r = max(
            0,
            round(5.5 * D * (1 - abs(u + 1) / (u < -1 ? 5 : 8))),
          );
          rect(cx - r, cy, r * 2 + 1, 1, "#a23b42");
          rect(cx - r + 1, cy, r - 1, 1, u < -1 ? "#ff4b3b" : "#ffca28");
          rect(cx + 1, cy, r - 1, 1, u < -1 ? "#ffdf67" : "#df433e");
          if (j === -D) rect(cx - r, cy, r * 2 + 1, 1, "#fff1c8");
          rect(cx, cy, 1, 1, "#fff5b9");
        }
      });
    } else {
      const shower = pulse(0.3, 2.4, 8, 10.3),
        puddles = pulse(1.4, 3.2, 11, 14.65),
        arc = pulse(8.25, 10.45, 13.4, 14.9);
      const puddleX = [0.32, 0.52, 0.7],
        y = h * 0.86;
      const runner = person(
        1,
        w * mix(-0.04, 1.06, t / 15),
        y,
        1.22,
        (w * t) / 15,
      );
      const other = person(
        2,
        w * mix(1.07, -0.09, t / 15),
        h * 0.515,
        -1.16,
        (w * t) / 15,
      );
      under.push(() => {
        ctx.save();
        ctx.globalAlpha *= shower;
        dot(0, 0, w, h, night ? "#32487b44" : "#6479ad49");
        ctx.restore();
        for (const f of puddleX) {
          const x = w * f,
            r = min(w * 0.08, 61) * puddles;
          if (!r) continue;
          water(x, y, r, puddles, t);
          const splash = t - (15 * (f + 0.04)) / 1.1 + 0.05;
          if (splash > -0.64 && splash < 0)
            runner.jump = 24 * sin(((splash + 0.64) / 0.64) * PI);
          if (splash >= 0 && splash < 0.78) {
            for (let j = 0; j < 18; j++) {
              const p = splash / 0.78;
              dot(
                x + (j % 2 ? 1 : -1) * p * (25 + j * 2),
                y - (25 + 13 * cos(j * 2.8)) * 4 * p * (1 - p) + sin(j) * 6,
                3,
                4,
                j % 2 ? "#effcff" : "#49aedd",
              );
            }
          }
        }
        if (arc > 0) {
          ctx.save();
          ctx.globalAlpha *= smooth(arc * 4);
          rainbow(arc);
          ctx.restore();
        }
      });
      on(() => {
        const open = pulse(0.15, 1.15, 9.4, 10.6);
        if (open)
          for (const a of [other, runner]) {
            const [xx, yy] = front(a),
              X = xx + 3,
              Y = yy - 46 * open;
            line(xx, yy, X, Y, "#583747", 2);
            const R = round(9.5 * open * D),
              C = grid(X),
              V = grid(Y);
            const colors =
              a === runner
                ? ["#ac5d2f", "#ee871d", "#ffb02c", "#ffd34d", "#fff18b"]
                : ["#9c2b51", "#cc3157", "#ef5477", "#ff7b96", "#ffb8bd"];
            for (let j = -R; j <= R; j++) {
              const k = R ? abs(j) / R : 0;
              const top = round(7 * D * open * sqrt(1 - k * k)),
                bottom = round(cos(k * PI * 3) * open * D);
              rect(C + j, V - top, 1, top + bottom + 2, colors[0]);
              for (let i = -top + 1; i <= bottom; i++) {
                const v = abs(j) / (R + 0.5 + i * 0.47);
                rect(
                  C + j,
                  V + i,
                  1,
                  1,
                  colors[
                    v > 0.86
                      ? 1
                      : v > 0.52
                        ? 2
                        : v > 0.43
                          ? 1
                          : v > 0.24
                            ? 3
                            : 4
                  ],
                );
              }
            }
            dot(X - 1, Y - 22 * open, 3, 3, "#583747");
          }
        if (shower) {
          ctx.save();
          ctx.globalAlpha *= shower;
          for (let j = 0; j < w * 0.108; j++) {
            const x = (((j * 87.23 - t * 43) % w) + w) % w,
              yy = (j * 31.37 + t * (183 + (j % 5) * 12)) % (h + 15);
            line(x, yy - 11, x - 3, yy, "#ebfaffcb");
          }
          ctx.restore();
        }
      });
    }
    return { actors: actors.sort((a, b) => a.y - b.y), under, over };
  }
  function bloom(f, t, p) {
    const grow = smooth((p - f.start) / 0.165);
    if (grow < 0.02) return;
    const x = f.x,
      y = f.y,
      top = y - round(f.len * grow),
      bend = round(1.7 * sin(x * 0.026 + t * 2 + f.offset * 0.5) + 1);
    const X = x + bend;
    line(x, y, X, top, grass[0]);
    if (f.large) dot(x - 3, y - 3, 3, 3, grass[2]);
    if (grow < 0.63) return;
    const c = flora[f.kind];
    if (f.large)
      tile(X, top, ["..p..", ".ppp.", "ppypp", ".dpd.", "..d.."], {
        p: c,
        y: "#ffbf33",
        d: "#ed9474",
      });
    else dot(X, top, 3, 3, c);
  }
  function draw(
    t,
    progress = 1,
    scene = "all",
    clock = t,
    breeze = null,
    variant,
  ) {
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    if (progress <= 0) return;
    soil(progress);
    const wind = t * 2.35;
    const name = scene === "all" ? storyNames[floor(clock / 15) % 4] : scene;
    const actors = [],
      under = [],
      over = [];
    for (const group of casts(name, clock, variant)) {
      if (!storyNames.includes(group.name)) continue;
      const scene = story(group.name, group.u);
      const visibility =
        smooth((progress - 0.7) / 0.24) *
        smooth(group.u / 0.46) *
        smooth((15 - group.u) / 0.58);
      for (const actor of scene.actors) {
        actor.show = visibility;
        actors.push(actor);
      }
      for (const [items, list] of [
        [scene.under, under],
        [scene.over, over],
      ]) {
        list.push(() => {
          ctx.save();
          ctx.globalAlpha = visibility;
          for (const draw of items) draw();
          ctx.restore();
        });
      }
    }
    actors.sort((a, b) => a.y - b.y);
    function layer(items) {
      for (const draw of items) draw();
    }
    for (const v of tufts) {
      const len =
        v.len * (progress >= 1 ? 1 : smooth((progress - v.start) / 0.154));
      if (len < 0.45) continue;
      const { x, y, r } = v;
      const gust = breeze ? breeze(x / w, y / h) : 0;
      let trample = 0.38 * abs(gust);
      for (const a of actors) {
        const dx = x - a.x,
          dy = y - a.y;
        if (abs(dx) < 24 && abs(dy) < 10)
          trample = max(
            trample,
            (1 - (dx * dx) / 576) * (1 - (dy * dy) / 100) * a.show,
          );
      }
      const l = max(1, round(len * (1 - 0.82 * trample))),
        bend = round(
          len *
            (0.16 +
              0.2 * sin(wind + x * 0.033 + y * 0.023) +
              0.13 * sin(v.angle + wind) +
              trample * 0.55 +
              gust * 1.3),
        );
      const i = r < 0.23 ? 0 : r < 0.66 ? 1 : 2;
      const tall = grid(l);
      if (tall < 1) {
        dot(x, y, 3, 3, grass[i + 1]);
        continue;
      }
      const u = grid(x),
        vv = grid(y),
        a = grid(bend);
      rect(u - D, vv, 3 * D, 1, "#356d412e");
      const half = floor(tall / 2);
      rect(u, vv - half, 1, half + 1, grass[i]);
      rect(u + 1, vv - half, 1, half, grass[i + 1]);
      for (let j = half; j < tall; j++) {
        const lean = round((a * (j - half + 1)) / (tall - half));
        rect(u + lean, vv - j, 1, 1, grass[i + 1]);
      }
      rect(u + a, vv - tall, 1, 1, grass[i + 2]);
      if (tall >= 2) {
        rect(u - 1, vv - 1, 1, 1, grass[i + 1]);
        rect(u - 2, vv - 2, 1, 1, grass[i + 2]);
      }
      if (tall >= 4) {
        rect(u + 2, vv - 2, 1, 2, grass[i + 1]);
        rect(u + 3, vv - 3, 1, 1, grass[i + 2]);
        rect(u - 1, vv - half, 1, half, grass[i]);
        rect(u - 2, vv - half - 1, 1, 2, grass[i + 1]);
      }
    }
    for (const f of flowers) bloom(f, t, progress);
    layer(under);
    for (const a of actors) {
      if (!a.show) continue;

      const x = round(a.x),
        y = round(a.y);
      ctx.globalAlpha = a.show;
      shadow(x + 7, y + 2, 19 - a.jump * 0.13, 5, "#33424342");
      shadow(x + 3, y, 14, 4, "#18323365");
      const idle = a.id !== 3 && a.jump === 0 ? 0.045 * sin(t * 3 + a.id) : 0;
      const sprite = actor(a.id, a.yaw + idle, a.step, a.lean, a.carry, a.lift);
      const height = 31 * D;
      ctx.drawImage(
        sprite,
        grid(x) - 15 * D,
        grid(y - a.jump) - 24 * D,
        height,
        height,
      );
      if (a.lean > 0.08) {
        const theta = (round((a.yaw * 36) / tau) * tau) / 36,
          cs = cos(theta),
          sn = sin(theta);
        for (let j = 0; j < 9; j++) {
          const f = (t * 2.7 + j / 9) % 1,
            reach = 8.6 + 2.15 * a.lean + f * 6,
            side = 5 + sin(7 * j) * f * 2;
          const xx = x + 2.65 * (cs * side + sn * reach),
            yy =
              y +
              1.325 * (cs * reach - sn * side) -
              2.3 * (5.6 - a.lean * 2.5) * (1 - f * f);
          ctx.globalAlpha = a.show * a.lean;
          dot(xx, yy, 2, 2, "#3182be");
          dot(xx, yy - 1, 2, 1, "#eaffff");
        }
      }
      for (let j = -9; j <= 9; j += 6) {
        const l = round(3 + 2 * cos(j + t * 2));
        dot(x + j, y + 3 - l, 2, l, grass[(j % 3) + 2]);
      }
      ctx.globalAlpha = 1;
    }
    layer(over);
    ctx.globalAlpha = smooth((progress - 0.43) / 0.48);
    for (const [x, y, a, r] of motes) {
      const xx = (x + sin(t * 0.88 + a) * 9 + w + t * (7 + r * 10)) % w,
        yy = (y + cos(t * 1.7 + a) * 6 + h + t * 5) % h;
      if (night) {
        const k = sin(t * 3 + a) * 0.5 + 0.5;
        if (k > 0.3) {
          shadow(xx, yy, 7 * k, 6 * k, "#fcee781b");
          dot(xx, yy, 2, 2, "#ffffa8");
        }
      } else if (r < 0.45) {
        dot(xx, yy, 3, 2, "#ffd2cf");
        dot(xx + 1, yy + sin(t * 4 + a), 2, 2, "#ff9ea9");
      } else if (sin(t * 2 + a) > 0.7) dot(xx, yy, 2, 2, "#fffdd4");
    }
    for (let j = 0; j < 3; j++) {
      const x =
          w * (0.5 + 0.37 * sin(t * 0.51 + j * 2.1)) + 15 * sin(t * 2.2 + j),
        y = h * (0.39 + 0.22 * sin(t * 1.34 + j * 2)) + 5 * sin(t * 5);
      const wind = breeze ? breeze(x / w, y / h) : 0;
      const open = sin(t * (16 + abs(wind) * 2) + j) > 0.05;
      ctx.save();
      ctx.translate(grid(24 * wind), -grid(12 * abs(wind)));
      shadow(x + 5, y + 21, 5, 1.3, "#28553944");
      tile(
        x,
        y,
        open
          ? [
              "ac.....ca",
              "ccc.K.ccc",
              "cccCKCccc",
              ".ccCKCcc.",
              ".cc.K.cc.",
              "..c...c..",
            ]
          : [".a.a.", "cc.cc", "ccKcc", ".cKc.", ".cKc."],
        {
          a: "#fff5d0",
          c: ["#f67d44", "#4f83ef", "#ffe062"][j],
          K: "#58365c",
          C: "#fff3ad",
        },
      );
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  return draw;
}
