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
    // The dog's stride, wagging tail and ears share the same 3D projection as the surfers.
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
      const f = side * (carry === "surf" ? 2.8 : g * 2.3),
        lift =
          carry === "surf" || (carry === "hit" && raise > 0.2)
            ? 0
            : max(0, side * k) * 1.6;
      box(side * 1.52, f * 0.4, 3.2 + bob, 2.4, 2.6, 3.8, pants);
      box(side * 1.52, f, 1.3 + lift, 2.15, 2.1, 2.5 + bob - lift * 0.45, skin);
      box(side * 1.52, f, 1.4 + lift, 2.3, 2.2, 0.75, skin);
      box(side * 1.52, f + 0.55, lift, 2.7, 3.8, 1.5, shoe);
      box(side * 1.52, f + 1.6, lift + 0.45, 2.7, 1.6, 0.8, skin);
    }
    const B = (x, y, z, w, d, h, col) =>
      box(x, y + max(0, z - 8) * pose * 0.047, z + bob, w, d, h, col);
    B(0, 0, 5.6, 6, 4, 5.7, shirt);
    B(0, 0, 5.4, 6.1, 4.2, 1.8, pants);
    B(0, 0, 7.23, 6.1, 4.15, 0.68, trim);
    B(0, 0, 9.3, 6.1, 4.15, 0.68, trim);
    for (const side of [-1, 1]) {
      const spread = carry === "surf" ? 2.9 : 0;
      const reach =
        carry === "paddle"
          ? 3
          : carry === "hit"
            ? raise * 5.7
            : carry === "bucket"
              ? raise * 4
              : 0;
      const high =
        carry === "surf"
          ? 2.9 + side * (raise - 0.5) * 5
          : carry === "paddle"
            ? 1
            : carry === "hit"
              ? raise * 6.8
              : 0;
      if (carry === "paddle") continue;
      for (let l = 0; l <= 4; l++) {
        const q = l / 4;
        B(
          side * (3.74 + spread * q),
          reach * q,
          9.7 - 3.6 * q + high * q,
          1.95,
          2,
          1.85,
          l < 2 ? shirt : skin,
        );
      }
    }
    if (carry === "paddle") {
      for (const side of [-1, 1]) B(side * 1.6, 0, 7, 2.4, 5.1, 4.3, "ff7533");
      B(0, 0, 8.35, 6.35, 5.35, 0.8, "66394a");
    }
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
    } else {
      B(0, 0, 17, 8.7, 7.6, 1.25, band);
      B(0, -0.1, 18, 8.5, 7.2, 2, cap);
      B(0, -0.15, 20, 6.6, 5.5, 0.95, cap);
      B(0, 0, 20.9, 1.8, 1.6, 0.64, band);
      B(0, 4.5, 17, 7, 3, 0.8, cap);
      if (id === 1) {
        for (const side of [-1, 1]) B(side * 3.6, -2.8, 11, 2.45, 2, 3.5, hair);
      }
    }
    if (id === 2) {
      B(0, 3.54, 14.4, 6.9, 0.45, 0.5, "342d42");
      for (const side of [-1, 1]) {
        B(side * 1.8, 3.6, 13.85, 2.55, 0.47, 1.85, "292947");
        B(side * 1.8 - 0.48, 3.93, 14.74, 0.65, 0.3, 0.64, "6cdef3");
      }
    }
  }
  // Rim and ambient occlusion using the depth discontinuities.
}
const storyNames = ["surf", "volley", "kayak", "castle"];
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
  // Pixel silhouettes and highlights are evaluated directly on the selected grid.
  // Render the sand and shallows with integer colour bands and a moving foam front.
  const sea = choose(
    [
      "#1164ac",
      "#097dbe",
      "#068ec9",
      "#0da5d3",
      "#16b6d6",
      "#21c9d6",
      "#47d8d6",
      "#74e4d7",
      "#a2eddc",
      "#caf5df",
      "#e4fff2",
      "#fffef4",
    ],
    [
      "#142553",
      "#142f62",
      "#143871",
      "#174980",
      "#1d548c",
      "#1e6796",
      "#227eaa",
      "#2a95b2",
      "#44b4bf",
      "#75d3d9",
      "#a4ebf3",
      "#e4ffff",
    ],
  );
  const sand = choose(
    [
      "#bd794f",
      "#d6955e",
      "#e8ab6e",
      "#efbf80",
      "#f7cd8b",
      "#ffda9d",
      "#ffe3ae",
      "#ffecbe",
      "#fff4d9",
    ],
    [
      "#55455c",
      "#70516a",
      "#845d73",
      "#966879",
      "#a47780",
      "#b78989",
      "#c89590",
      "#e4af99",
      "#ffd1a5",
    ],
  );
  const shoreX = (x) =>
    h *
    (0.52 +
      0.063 * sin((x / w) * tau * 1.25 + 0.8) +
      0.052 * cos((x / w) * tau * 2.35) +
      0.021 * sin(x * 0.047));
  const bases = Array.from({ length: columns }, (_, i) => shoreX(i * unit));
  const grain = new Float32Array(columns * rows),
    sandColor = new Uint8Array(columns * rows);
  const frame = ctx.createImageData(columns, rows),
    pixels = new Uint32Array(frame.data.buffer);
  const rgb = (color) =>
    0xff000000 |
    (parseInt(color.slice(5, 7), 16) << 16) |
    (parseInt(color.slice(3, 5), 16) << 8) |
    parseInt(color.slice(1, 3), 16);
  const wet = sea.map(rgb),
    dry = sand.map(rgb);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x++) {
      const i = y * columns + x,
        m = rnd();
      grain[i] = m;
      sandColor[i] =
        round(
          5.6 +
            0.47 * sin(x * unit * 0.029 + y * unit * 0.095) +
            0.31 * cos(x * unit * 0.073 - y * unit * 0.22) +
            0.38 * (m - 0.5),
        ) + (m < 0.019 ? -2 : m > 0.982 ? 1 : 0);
    }
  const ripples = Array.from({ length: round(w * 0.38) }, () => [
    rnd() * w,
    rnd() * 0.51 * h,
    rnd() * tau,
    rnd(),
  ]);
  const shells = Array.from({ length: round(w * 0.053) }, () => [
    rnd() * w,
    h * (0.665 + rnd() * 0.33),
    rnd(),
  ]);
  const waterline = new Float32Array(columns),
    ynoise = new Float32Array(rows);
  function tide(t, p, surge, volley, breeze) {
    const first = smooth((p - 0.06) / 0.52),
      retreat = smooth((p - 0.54) / 0.46);

    for (let i = 0; i < rows; i++) ynoise[i] = sin(i * unit * 0.27 - t * 2.5);
    for (let i = 0; i < columns; i++) {
      const x = i * unit,
        base = bases[i],
        q = x / w;
      const a = sin(t * 1.78 - x * 0.012 + sin(x * 0.034)),
        b = sin(x * 0.071 + t * 1.23);
      const lapping =
        base +
        10 * a +
        3 * b +
        sin(x * 0.18 - t * 2) * 2 +
        sin(x * 0.41 + t) * 1.25 +
        (breeze ? 10 * breeze(q, base / h) : 0);
      const incoming =
        h * (first * 1.31 - 0.16) + 13 * b + sin(x * 0.023 + t) * 12;
      const coast =
        mix(incoming, max(lapping, h * 0.41 + 4), retreat) +
        surge * h * 0.49 * Math.exp(-((q - 0.5) ** 2) / 0.078);
      waterline[i] = coast;
      const lag =
        base +
        14 +
        3 * sin(x * 0.07 + t * 0.5) +
        surge * h * 0.49 * Math.exp(-((q - 0.5) ** 2) / 0.078);
      const eddy =
        sin(x * 0.064 + t * 1.47) * 0.45 + cos(x * 0.028 - t * 0.72) * 0.32;
      const crest = 8 + 4 * b + 4 * sin(x * 0.112 + t * 1.7);
      for (let j = 0; j < rows; j++) {
        const n = j * columns + i,
          y = j * unit,
          dist = coast - y,
          z = grain[n];
        if (dist < 0) {
          if (p < 0.54) {
            pixels[n] = 0;
            continue;
          }
          const level =
            y < lag ? (y < lag - 3 ? 2 : 3) : y < lag + 4 ? 4 : sandColor[n];
          pixels[n] = dry[level];
          continue;
        }
        const band =
          clamp(y / max(h * 0.54, coast)) * (7.5 + eddy * 0.5) +
          0.58 +
          eddy +
          ynoise[j] * 0.35 +
          (z - 0.5) * 0.35;
        let color = wet[min(9, max(0, floor(band)))];
        if (dist < 1.6 + z * 2.3) color = wet[11];
        else if (dist < crest + 4) {
          if (dist < crest && z > 0.25 + dist * 0.035) color = wet[10];
          else if (dist > crest && dist < crest + 1.6) color = wet[9];
          else if (z > 0.89) color = wet[11];
        } else if (dist < 28 && z > 0.969) color = wet[10];
        if (
          volley &&
          abs(x - w / 2) < min(80, w * 0.14) * volley &&
          dist > 2 &&
          color === wet[11]
        )
          color = wet[9];
        pixels[n] = color;
      }
    }
    ctx.putImageData(frame, 0, 0);
    for (const [x, y, a, z] of ripples) {
      const X = x + 7 * sin(a + t * 1.28),
        Y = y + sin(t * 0.93 + a) * 3;
      if (Y > waterline[grid(X)] - 6 || X <= 0 || X >= w - unit) continue;
      if (volley && abs(X - w / 2) < 56 * volley) continue;
      const shine = sin(a + t * (1.55 + z) + X * 0.03);
      if (shine < -0.42) continue;
      const len = 2 + z * 13 * (0.7 + shine * 0.3);
      dot(
        X,
        Y,
        len,
        1,
        shine > 0.87 ? sea[10] : z > 0.35 ? "#dbffff83" : "#06488033",
      );
      if (z > 0.77) dot(X - 4, Y + 2, len * 0.46, 1, "#e1fffba8");
      if (shine > 0.987 && z > 0.66) dot(X + len * 0.45, Y - 3, 1, 7, sea[11]);
    }
    if (night)
      for (let j = 0; j < 62; j++) {
        const u = j / 62,
          X =
            w * 0.65 + (0.4 + u) * 45 * sin(j * 34.8 + sin(t + j * 0.6) * 0.33),
          Y = h * 0.46 * u + 1.6 * cos(j + t * 1.68);
        if (Y > waterline[grid(X)] - 6) continue;
        const glint = 0.5 + 0.5 * sin(t * 2.35 + 6 * j);
        dot(
          X,
          Y,
          6 + glint * 13,
          1.7,
          glint > 0.85 ? "#ffeac7dc" : "#9de2ff69",
        );
      }
    for (let j = 0; j < 6; j++) {
      const u = (t / 4.7 + j * 0.17) % 1,
        cx = ((j + 0.25) * w) / 6 + 18 * sin(t + j);
      for (let x = -74; x < 75; x += unit) {
        const X = x + cx,
          Y = shoreX(X) * u + 4 * sin(X * 0.032 + t) + 1.4 * sin(X * 0.19);
        if (X < 0 || X >= w - unit || Y > waterline[grid(X)] - 9 || u < 0.07)
          continue;
        if (cos(x * 0.029) + sin(x * 0.32 + t) * 0.44 < 0.12) continue;
        dot(X, Y, unit, 1.3, "#d4ffffc0");
        dot(X, Y - 2, unit, 1, "#0b67a240");
      }
    }
  }
  function shell(x, y, j) {
    if (j < 0.12) {
      for (let n = 0; n < 5; n++) {
        const a = (tau * n) / 5 - 0.48;
        line(x, y, x + cos(a) * 8, y + sin(a) * 6, "#d36443", 3);
        line(x, y - 1, x + cos(a) * 6, y + sin(a) * 5 - 1, "#ff9362", 2);
      }
      dot(x - 1, y - 2, 2, 2, "#ffe2a5");
    } else if (j < 0.65) {
      shadow(x + 1, y + 1, 5, 2, "#b6705190");
      shadow(x, y, 4, 2.2, j > 0.5 ? "#fff0d6" : "#faad8b");
      dot(x - 2, y - 2, 1.8, 3, "#fff9e4");
      dot(x + 1, y, 1, 2, "#cf926c");
    } else dot(x, y, 3, 1, sand[3]);
  }
  function palm(x, y, t) {
    const bark = choose(
      ["#653e3f", "#90543e", "#b97848", "#e2a35f"],
      ["#302840", "#4b3450", "#6d475c", "#965e62"],
    );
    const greens = choose(
      ["#15555a", "#137462", "#169269", "#51b553", "#96d954"],
      ["#102449", "#114058", "#176060", "#2a8270", "#57a47b"],
    );
    const length = h * 0.55;
    shadow(x + 17, y + 2, 43, 7, "#61473733");
    for (let j = 0; j < length; j += unit) {
      const u = j / length,
        v = x - 13 * sin(PI * u * 0.89) + u * 9,
        r = 9 - u * 4;
      dot(v - r, y - j, r * 2, unit, bark[0]);
      dot(v - r + 2, y - j, 1.4 * r, unit, bark[(floor(j * 0.122) % 2) + 1]);
      dot(v - r + 2, y - j, 2, unit, bark[3]);
      if (j % 9 < unit) dot(v - r, y - j, 2 * r + 1, unit, bark[0]);
    }
    const xx = x + 5,
      yy = y - length;
    for (const [dx, dy, lift] of [
      [-56, 15, 32],
      [17, -27, 15],
      [60, -7, 22],
      [-47, -15, 14],
      [76, 29, 32],
      [-34, 54, 30],
      [37, 58, 22],
    ]) {
      const sway = 4 * sin(t * 1.42 + dy);
      for (let i = 0; i < 32; i++) {
        const k = i / 31,
          X = xx + k * dx + sway * k * k,
          Y = yy + k * dy - 4 * k * (1 - k) * lift + sway * k * 0.5;
        const blade = (0.22 + sin(k * PI) * 0.78) * (i % 4 === 0 ? 10 : 17);
        const side = dx > 0 ? 1 : -1;
        line(X, Y, X + side * blade * 0.4, Y + blade, greens[0], 3);
        line(
          X,
          Y - 1,
          X + side * blade * 0.4,
          Y + blade - 3,
          greens[i % 3 === 0 ? 1 : 2],
          3,
        );
        line(
          X,
          Y - 1,
          X + side * blade * 0.28,
          Y + blade * 0.49,
          greens[i % 4 === 0 ? 2 : 3],
          2,
        );
        dot(X, Y - 2, 3, 2, greens[4]);
      }
    }
    for (const [a, b] of [
      [-6, 9],
      [7, 10],
      [0, 16],
    ]) {
      shadow(xx + a, yy + b, 6, 6, bark[0]);
      shadow(xx + a - 1, yy + b - 2, 4, 4, bark[2]);
      dot(xx + a - 3, yy + b - 4, 2, 2, bark[3]);
    }
  }
  function parasol(x, y, t) {
    shadow(x + 16, y + 1, 45, 11, "#8441323d");
    for (let i = 0; i < 39; i++) {
      const xx = x - 50 + i * 0.53;
      dot(xx, y - 8 + i, 34, 1.4, i % 9 < 3 ? "#fffae3" : "#4bbac4");
      if (i % 4 === 0) dot(xx - 1, y - 8 + i, 2, 1, "#fff9e7");
    }
    line(x, y, x - 5, y - 64, "#976249", 4);
    line(x - 1, y, x - 6, y - 64, "#ffecbb", 2);
    const Y = y - 62;
    for (let j = -grid(24); j <= grid(24); j++) {
      const v = j / grid(24),
        r = floor(grid(44) * sqrt(max(0, 1 - v * v)));
      for (let i = -r; i <= r; i++) {
        const u = i / grid(44),
          angle = Math.atan2(v + 0.26, u);
        const red = floor(((angle + PI) * 4) / PI + 0.17) % 2;
        const shade = v > 0.65 || u > 0.75,
          lit = u < 0 && v < -0.3;
        const c = red
          ? shade
            ? "#d33e49"
            : lit
              ? "#ff8170"
              : "#fa574d"
          : shade
            ? "#e6bf9a"
            : lit
              ? "#fffef1"
              : "#fff2cd";
        if (j > 0)
          rect(
            grid(x - 5) + i,
            grid(Y) + j + round(2 * D + cos(angle * 8) * D),
            1,
            1,
            red ? "#ad3846" : "#d6a584",
          );
        rect(grid(x - 5) + i, grid(Y) + j, 1, 1, c);
      }
    }
    shadow(x - 5, Y - 6, 4, 3, "#b44737");
    dot(x - 7, Y - 9, 4, 3, "#fff5cd");
  }
  function splash(x, y, u, size = 1) {
    if (u < 0 || u > 1) return;
    for (let i = 0; i < 16; i++) {
      const dx = (i % 2 ? 1 : -1) * (8 + i * 2) * u * size;
      const dy = -4 * u * (1 - u) * (13 + 8 * sin(i * 3.4)) * size;
      dot(x + dx, y + dy + cos(i) * 4, 2, 2 + u * 2, i % 3 ? sea[11] : sea[7]);
    }
  }
  function person(
    id,
    x,
    y,
    angle,
    distance,
    { mode = "", lift = 0, lean = 0, jump = 0, crop = 0 } = {},
  ) {
    const sprite = actor(id, angle, distance * 0.145, lean, mode, lift);
    const n = 31 * D,
      bottom = grid(y - jump) - 24 * D;
    if ((!mode || mode === "hit" || mode === "bucket") && !crop) {
      shadow(x + 7, y + 2, 19 - jump * 0.13, 5, "#57384242");
      shadow(x, y, 11, 3, "#5034495f");
    }
    const visible = crop ? 24 * D - grid(crop) : n;
    ctx.drawImage(
      sprite,
      0,
      0,
      n,
      visible,
      grid(x) - 15 * D,
      bottom,
      n,
      visible,
    );
  }
  function footprints(x, y, dir, depth = 7) {
    for (let k = 1; k <= depth; k++) {
      const xx = (floor(x / 14) - k * dir) * 14;
      if (xx < 0 || xx > w || waterline[grid(xx)] > y) continue;
      ctx.save();
      ctx.globalAlpha *= 1 - k / (depth + 1);
      const Y = y + (round(xx / 14) % 2 ? 3 : -3);
      shadow(xx, Y, 4, 1.8, sand[3]);
      dot(xx + dir * 4, Y - 1, 2, 1, sand[1]);
      ctx.restore();
    }
  }
  function wake(x, y, t, s, dir = 1) {
    for (let i = 0; i < 80; i++) {
      const u = (i * 0.123 + t * 1.5) % 1,
        spread = (i % 2 ? -1 : 1) * (3 + u * 21 + 4 * sin(i * 7)) * s;
      if (u > 0.84 && i % 3) continue;
      dot(
        x - dir * u * 106 * s,
        y + spread + sin(t * 6 + i) * 2,
        (2 + 5 * (1 - u)) * s,
        1.8,
        i % 3 ? sea[10] : sea[7],
      );
    }
  }
  function board(x, y, length, tilt, deck, trim) {
    for (let i = -grid(length); i <= grid(length); i++) {
      const u = i / grid(length),
        r = max(0, round((1 - u * u) * grid(length * 0.185)));
      const v = grid(y) + round(tilt * u * D);
      rect(grid(x) + i, v - r + 2 * D, 1, r * 2 + 1, trim);
      rect(grid(x) + i, v - r, 1, 2 * r + 1, abs(u) > 0.71 ? trim : deck);
      if (abs(u) < 0.9) rect(grid(x) + i, v - r, 1, D, "#fffee0");
      if (abs(u) > 0.5 && abs(u) < 0.6)
        rect(grid(x) + i, v - r, 1, r * 2 + 1, trim);
    }
  }
  // Follow the moving wave, with a ballistic hop and a short compression on landing.
  function surf(t) {
    const speed = (w + 205) / 15.4;
    for (const pup of [true, false]) {
      const launch = pup ? 4.05 : 6.62,
        flight = pup ? 1.06 : 1.28;
      const a = clamp((t - launch) / flight),
        air = 4 * a * (1 - a),
        land = t - launch - flight;
      const phase = t * 1.72 + (pup ? 1.87 : 0);
      const xAt = (u) =>
        -105 +
        speed * (u + 0.48) +
        (pup ? min(w * 0.205, 194) * (1 - 0.64 * smooth((u - 7) / 5)) : 0) +
        14 * sin(1.72 * u + (pup ? 1.87 : 0));
      const X = xAt(t);
      const yAt = (u) => {
        const xx = xAt(u);
        const mid = shoreX(xx),
          k = sin(1.72 * u + (pup ? 1.87 : 0));
        return max(
          pup ? 45 : 68,
          min(mid - 14, h * (pup ? 0.3 : 0.437) + 10 * k + 6 * sin(3.2 * u)),
        );
      };
      const y = yAt(t),
        L = pup ? 39 : 56;
      const A = yAt(launch),
        B = yAt(launch + flight);
      const up = min(pup ? 17 : 25, min(A, B) - (pup ? 38 : 58));
      const squash = land > 0 ? sin(land * 12) * Math.exp(-land * 4.2) : 0;
      const deckY = air > 0 ? mix(A, B, a) - up * air : y + 6 * squash;
      const tilt =
        -1.05 + sin(phase) * 1.32 - air * (1 - 2 * a) * 10 + squash * 2.7;
      const brake = smooth((t - launch + 0.4) / 0.4) * (1 - smooth(a / 0.28));
      const size = pup ? 0.55 : 1;
      for (let i = -135; i <= 70; i += unit / size) {
        const k = (i + 135) / 205,
          v = sin(PI * k) ** 0.9;
        const lip = v * (24 + 5 * sin(k * 7 + t * 2) + 7 * brake) * size;
        const Y = y - 2 - lip,
          x = X + i * size;
        dot(x, Y, unit, lip * 1.67, sea[3]);
        dot(x, Y, unit, lip * 1.19, sea[4]);
        dot(x, Y + v * 3, unit, lip * 0.55, sea[5]);
        dot(x, Y, unit, lip * 0.19, sea[8]);
        const curl = v * (3 * sin(i * 0.27 + t * 5) + 1.2 * cos(i * 0.68));
        dot(x, Y + curl, unit, 4 * v, sea[11]);
        if (cos(i * 0.77 + 2 * t) > 0.25)
          dot(x, Y + curl + 6 * v, unit, v * 1.8, sea[10]);
        dot(x, Y + lip * 1.6, unit, v * 3, sea[8]);
      }
      const lift = max(0, y - deckY);
      shadow(X + lift * 0.43, y + 5, L - lift * 0.45, 7, "#10426d62");
      if (air < 0.18) {
        // The nose parts the crest, with a second spray on hard turns.
        for (let i = 0; i < 10; i++) {
          const f = (t * 2.9 + i * 0.27) % 1,
            side = i % 2 ? 1 : -1;
          const pressure =
            0.35 + 0.35 * abs(cos(phase)) + brake + max(0, squash);
          dot(
            X + L * 0.52 - (17 + i * 3) * f,
            deckY +
              tilt * 0.5 +
              side * 8 * f -
              4 * f * (1 - f) * (5 + i) * pressure,
            2,
            2,
            sea[11],
          );
        }
      }
      if (air < 0.25)
        wake(X - L * 0.68, y, t + (pup ? 0.4 : 0), pup ? 0.64 : 1);
      board(
        X,
        deckY,
        L,
        tilt,
        pup ? "#ff8e4a" : "#fff7dd",
        pup ? "#ea4353" : "#fd5142",
      );
      person(
        pup ? 3 : 2,
        X,
        deckY - 2,
        1.05 + sin(phase) * 0.34,
        pup ? t * 3.1 : 0,
        {
          mode: "surf",
          lean: clamp(
            0.24 + 0.17 * sin(phase) + brake * 0.62 + max(0, squash) * 0.85,
          ),
          lift: clamp(0.42 + 0.35 * cos(phase) + air * 0.42),
        },
      );
      if (land >= 0 && land < 0.72) {
        const sx = xAt(launch + flight);
        splash(sx - L * 0.48, B, land / 0.72, 1.5 * size);
        splash(sx + L * 0.52, B, land / 0.55, size);
      }
      if (air < 0.15)
        for (let j = 0; j < 20; j++) {
          const f = (t * 2.7 + j * 0.127) % 1;
          dot(
            X - L * 0.71 - f * 37 * size,
            y + 7 + sin(j * 3) * 6 - f * (1 - f) * size * 45,
            2,
            2,
            sea[11],
          );
        }
    }
  }
  function ball(x, y, t) {
    const r = grid(13);
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const a = i / r,
          b = j / r,
          m = a * a + b * b;
        if (m > 1.08) continue;
        const k =
          ((floor(((Math.atan2(b + 0.23, a + 0.21) + t * 3) * 3) / PI) % 6) +
            6) %
          6;
        rect(
          grid(x) + i,
          grid(y) + j,
          1,
          1,
          m > 0.79
            ? "#632840"
            : a + b < -0.78 && m < 0.72
              ? "#fffde6"
              : [
                  "#ff6248",
                  "#fff6d8",
                  "#29adce",
                  "#fff6d8",
                  "#ffbe25",
                  "#fff6d8",
                ][k],
        );
      }
  }
  function volley(t) {
    const middle = w * 0.5,
      base = h * 0.82,
      space = min(w * 0.24, 220);
    // Each contact is a unique point used by both adjacent arcs and the player's hands.
    const times = [1.54, 3.54, 5.08, 7.23, 9.12, 10.51, 12.25];
    const heights = [0.385, 0.285, 0.412, 0.35, 0.27, 0.39];
    const spots = [0.82, 0.91, 1.04, 0.71, 0.75, 1.05, 0.9],
      jump = [13, 6, 17, 10, 5, 16, 0];
    const side = (i) => (i % 2 ? 1 : -1);
    const target = (i) => middle + space * side(i) * spots[i];
    const courtY = (s) => base + 7 * s;
    const contact = (i) => [
      target(i) - side(i) * 29,
      courtY(side(i)) - 37 - jump[i],
    ];
    const top = h * 0.555;
    ctx.save();
    ctx.globalAlpha *= smooth(t / 1.34) * smooth((15 - t) / 1.97);
    line(middle - 21, top, middle + 25, base + 15, "#93613b66", 5);
    for (let j = 0; j <= 7; j++) {
      const u = j / 7;
      line(
        middle - 21 + 46 * u,
        top - 46 + u * (base + 15 - top),
        middle - 21 + 46 * u,
        top - 17 + u * (base + 15 - top),
        "#674f4aac",
      );
    }
    for (let j = 0; j < 6; j++)
      line(
        middle - 21,
        top - 46 + j * 6,
        middle + 25,
        base + 15 - 46 + j * 6,
        j === 0 ? "#fff9df" : "#694d49b0",
        j === 0 ? 4 : 1,
      );
    ctx.restore();
    const players = [];
    for (const s of [-1, 1]) {
      const x = middle + (s < 0 ? -21 : 25),
        y = s < 0 ? top : base + 15;
      ctx.save();
      ctx.globalAlpha *= smooth(t / 1.34) * smooth((15 - t) / 1.97);
      line(x, y, x, y - 54, "#ab513f", 5);
      line(x, y, x, y - 54, "#ff9855", 2);
      dot(x - 1, y - 55, 6, 4, "#fff8df");
      ctx.restore();
      const first = s < 0 ? 0 : 1,
        last = s < 0 ? 6 : 5;
      const start = middle + s * (w * 0.5 + 32);
      let X = mix(start, target(first), smooth(t / 1.26)),
        rise = 0,
        effort = 0,
        lean = 0;
      for (let j = first; j <= last; j += 2) {
        if (j > first)
          X +=
            (target(j) - target(j - 2)) *
            smooth(
              (t - times[j - 2] - 0.42) / (times[j] - times[j - 2] - 1.04),
            );
        const dt = t - times[j],
          f = clamp((dt + 0.28) / 0.56);
        effort += smooth(1 - abs(dt) / 0.44);
        lean +=
          0.78 * smooth(1 - abs(dt + 0.32) / 0.22) +
          0.54 * smooth(1 - abs(dt - 0.34) / 0.19);
        rise += 4 * f * (1 - f) * jump[j];
        if (dt > 0.28 && dt < 0.58 && jump[j] > 0) {
          for (let k = 0; k < 8; k++) {
            const u = (dt - 0.28) / 0.3;
            dot(
              target(j) + (k % 2 ? 1 : -1) * (6 + u * (4 + k * 2)),
              courtY(s) - 12 * u * (1 - u) * (1 + sin(k * 3)),
              2,
              2,
              sand[k % 2 ? 3 : 7],
            );
          }
        }
      }
      const end = smooth((t - 12.72) / 1.82);
      X = mix(X, start, end);
      if (t < 1.26) footprints(X, courtY(s), -s, 4);
      const hold =
        s < 0 ? 1 - smooth((t - 1.05) / 0.49) + smooth((t - 12.25) / 0.29) : 0;
      const swing = max(effort, 0.57 * hold);
      person(
        s < 0 ? 1 : 2,
        X,
        courtY(s),
        s * mix(-1.18, 1.18, smooth((t - 12.5) / 0.43)),
        X * 0.82,
        {
          mode: "hit",
          jump: rise,
          lift: swing,
          lean: clamp(lean),
        },
      );
      players.push(X);
    }
    let X, Y;
    if (t < times[0]) {
      const f = clamp((t - 0.86) / 0.68);
      X = players[0] + mix(21, 29, f);
      Y = courtY(-1) - mix(26, 50, f) - 4 * f * (1 - f) * 18;
    } else if (t >= times[6]) {
      const q = smooth((t - times[6]) / 0.32);
      X = players[0] + 29 - 8 * q;
      Y = courtY(-1) - 37 + 12 * q;
    } else {
      const k = times.findIndex((v) => v > t) - 1,
        f = (t - times[k]) / (times[k + 1] - times[k]);
      const [ax, ay] = contact(k),
        [bx, by] = contact(k + 1);
      X = mix(ax, bx, f);
      Y = mix(ay, by, f) - 4 * f * (1 - f) * h * heights[k];
    }
    shadow(X, base + 4, 7 + (4 * Y) / base, 2, "#8a493b66");
    ball(X, Y, min(12.25, max(0.86, t)));
  }
  function dolphin(x, y, u) {
    if (u < 0 || u > 1) return;
    const leap = 4 * u * (1 - u),
      angle = Math.atan((2 * u - 1) * 1.56);
    shadow(x, y + 3, 28, 4, "#135e8285");
    const shape = [
      "..........kk..............",
      "..........kbbk............",
      "..........kbbbk...........",
      ".......kkkbbbbkkkkk.......",
      "......kbbllllllbbbbkk.....",
      ".....kbllbbbbbbbbbbbok....",
      "....kblbbbbbbbbbbwbbkkkkk.",
      "...kbbbbbbbbwwwwwwwwwwwwkk",
      "...kbbbbbwwwbbwwwwwwkkkk..",
      "..kbbbwwwwkkbbkkkkkk......",
      "kkkbbwwkk...kbk...........",
      ".kbbbk.......kk...........",
      "kbbbkkk...................",
      "kkk..kkk..................",
    ];
    const pal = {
      k: "#17416c",
      b: "#4084b2",
      l: "#84c9dd",
      w: "#d9faff",
      o: "#16223b",
    };
    for (let j = -grid(37); j <= grid(37); j++) {
      const dy = j * unit,
        Y = y - leap * min(66, y + 3) + dy + 31;
      if (Y > y + 3) continue;
      for (let i = -grid(36); i <= grid(36); i++) {
        const dx = i * unit;
        const col =
          pal[
            shape[round((dy * cos(angle) - dx * sin(angle)) / 2.4 + 6)]?.[
              round((dx * cos(angle) + dy * sin(angle)) / 2.4 + 12)
            ]
          ];
        if (col) rect(grid(x) + i, grid(Y), 1, 1, col);
      }
    }
  }
  function kayak(t) {
    const stroke = t * 3.16,
      beat = sin(stroke);
    const track = (u) =>
      mix(-96, w + 93, (u + 0.52) / 15.72) - 4 * sin(6.32 * u);
    const x = track(t),
      y =
        max(54, min(h * 0.36 + sin(t * 1.28) * 6, shoreX(x) - 33)) +
        1.7 * cos(stroke * 2);
    for (let i = 0; i < 3; i++) {
      const start = [1.79, 6.12, 9.94][i],
        duration = [1.67, 2.13, 1.54][i];
      const u = (t - start) / duration,
        lead = min(119, w * 0.186);
      const from = track(start) + lead,
        to = track(start + duration) + lead + (i === 1 ? 52 : 21);
      const Y = h * (i === 1 ? 0.312 : 0.292),
        X = mix(from, to, u);
      if (u > -0.1 && u < 1.55) {
        dolphin(X, Y, u);
        splash(from + 8, Y, (u * duration) / 0.5, 0.96);
        splash(to - 10, Y, ((u - 0.91) * duration) / 0.63, 1.18);
        const v = clamp(((u - 0.92) * duration) / 0.8);
        if (v > 0 && v < 1) {
          ctx.save();
          ctx.globalAlpha *= 1 - v;
          ring(to - 10, Y, v * 32);
          ctx.restore();
        }
      }
    }
    shadow(x + 4, y + 4, 72, 12, "#17567569");
    wake(x - 53, y, t, 1.17);
    board(x, y, 77, -0.7, "#ffb93d", "#ed5c26");
    shadow(x - 3, y - 1, 33, 10, "#803b34");
    shadow(x - 1, y - 1, 30, 7, "#37354a");
    // Interpolate the shaft and both hands from the same stroke phase.
    const px = x + 2 + 3 * sin(stroke * 2),
      py = y - 17 + 1.6 * cos(stroke * 2);
    const dx = 7 + 32 * cos(stroke),
      dy = min(18 + 10 * beat, (py - 6) * 0.9);
    function shaft(s) {
      const X = px + s * dx,
        Y = py + s * dy;
      line(px, py, X, Y, "#583745", 4);
      line(px, py, X, Y, "#ffddb2", 2);
      const wet = s > 0 ? clamp((dy - 19) / 6) : clamp((14 - dy) / 5);
      const len = min(1.44 - 0.28 * wet, s < 0 ? (py - 6) / dy : 1.44);
      const bx = px + dx * s * len,
        by = py + dy * s * len;
      line(X - 2, Y - 2, bx - 2, by - 2, "#b53823", 7);
      line(X - 1, Y - 1, bx - 1, by - 1, "#ff803d", 5);
      if (wet > 0) {
        shadow(bx, by + 3, 11 * wet, 2, "#dffefaac");
        ctx.save();
        ctx.globalAlpha *= wet * 0.8;
        ring(bx - 6, by + 3, 4 + 10 * wet);
        ctx.restore();
        dot(bx - 5, by + 4, 10, 2, sea[10]);
        for (let j = 0; j < 7; j++) {
          const f = (j * 0.23 + 3 * t) % 1;
          dot(
            bx - 16 * f,
            by + 3 - 6 * sin(f * PI) * wet + sin(j * 2.5) * 3,
            2,
            2,
            sea[11],
          );
        }
      }
    }
    shaft(-1);
    person(1, x - 9, y + 8, 1.18, 0, {
      mode: "paddle",
      lean: 0.42 + 0.28 * cos(stroke * 2),
      crop: 8,
    });
    shaft(1);
    for (const s of [-1, 1]) {
      const ax = x - 9 + s * 4,
        ay = y - 16 - s * 4;
      const gx = px + s * dx * 0.24,
        gy = py + s * dy * 0.24;
      const mx = (ax + gx) / 2 - 2,
        my = (ay + gy) / 2 + 4;
      line(ax - 2, ay - 2, mx - 2, my - 2, "#147c82", 5);
      line(mx - 2, my - 2, gx - 2, gy - 2, "#ab5545", 5);
      line(mx - 1, my - 1, gx - 1, gy - 1, "#ffc58a", 4);
      dot(gx - 2, gy - 2, 5, 4, "#ffe0ac");
    }
  }
  function ring(x, y, r) {
    for (let j = 0; j < 40; j++) {
      const a = (j * tau) / 40;
      dot(x + r * cos(a), y + 0.24 * r * sin(a), 3, 1, sea[10]);
    }
  }
  function castle(t, surge) {
    const x = w * 0.5,
      y = h * 0.829;
    // A tower subsides only after its foundation is wet. Erosion cannot reverse on ebb.
    function erosion(X, Y) {
      if (t < 10.42) return 0;
      if (t > 12.15) return 1;
      return smooth((waterline[grid(X)] - Y + 4) / 30);
    }
    function tower(X, Y, H, r, delay) {
      const built = smooth((t - delay) / 1.65) * (1 - erosion(X, Y));
      const height = H * built;
      if (height < 1) return;
      shadow(X + 8, Y + 3, r + 7, 6, "#99503447");
      for (let j = 0; j < height; j += unit) {
        const width = r * (1 - (j / H) * 0.22);
        dot(X - width, Y - j, width * 2, unit, sand[1]);
        dot(X - width + 1, Y - j, width * 1.42, unit, sand[4]);
        dot(X - width + 1, Y - j, 3, unit, sand[7]);
        if (round(j / unit) % 5 === 0)
          dot(X - width * 0.6, Y - j, 5, unit, sand[3]);
      }
      const top = Y - height;
      shadow(X, top, r * 0.86, 5, sand[7]);
      for (let j = -1; j < 2; j++)
        dot(X + j * r * 0.65 - 3, top - 5, 6, 7, sand[5]);
      if (height > 20) {
        shadow(X, Y - height * 0.62, 3, 5, sand[0]);
        dot(X - 3, Y - height * 0.62, 6, 6, sand[0]);
      }
    }
    const n = min(w * 0.088, 54);
    const built = smooth((t - 0.8) / 2.3) * (1 - erosion(x, y));
    shadow(x, y + 2, n + 32, 15 * built, sand[3]);
    tower(x, y - 11, 60, 21, 4.2);
    const wall = 24 * built;
    if (wall > 1) {
      dot(x - n, y - wall, n * 2, wall, sand[4]);
      dot(x - n, y - wall, n * 2, 3, sand[7]);
      for (let i = -n; i < n; i += 11) dot(x + i, y - wall - 4, 6, 6, sand[6]);
      shadow(x, y - 6 * built, 8, 7 * built, sand[0]);
      dot(x - 8, y - 6 * built, 16, 7 * built, sand[0]);
    }
    tower(x - n, y, 40, 16, 1.65);
    tower(x + n, y, 40, 16, 3.06);
    const mast = smooth((t - 6.12) / 0.74),
      towerLeft = 1 - erosion(x, y - 11),
      flag = mast * towerLeft;
    if (flag) {
      line(
        x,
        y - 11 - 62 * towerLeft,
        x,
        y - 11 - 62 * towerLeft - 34 * flag,
        "#8d503c",
        2,
      );
      for (let j = 0; j < 24; j += unit)
        dot(
          x + j,
          y - 11 - 62 * towerLeft - 34 * flag + sin(t * 6 - j * 0.29) * 2,
          unit,
          15 * (1 - j / 24) * flag,
          "#f4444b",
        );
    }
    if (t > 10.42) {
      for (const X of [x - n, x, x + n]) {
        const v = erosion(X, X === x ? y - 11 : y);
        if (v > 0 && v < 1) splash(X, y, v, 1.3);
      }
      const drift = smooth((t - 11.57) / 3.2);
      if (drift > 0) {
        const X = x + drift * min(w * 0.17, 134),
          Y = waterline[grid(X)] - 7;
        line(X, Y, X + 25, Y + 3, "#a85e3d", 2);
        for (let j = 0; j < 15; j++)
          dot(X + j, Y + 2 + j * 0.24, 1, 9 - j * 0.5, "#f94d46");
      }
    }
    const retreat = smooth((t - 10.45) / 2.24);
    for (const s of [-1, 1]) {
      const loc = n + 33 + sin(t * 1.35 + s) * 8;
      const X =
        x +
        s * mix(w * 0.5 + 36, loc, smooth(t / 1.85)) +
        s * retreat * max(0, min(w * 0.23, w * 0.42 - loc)) +
        s * w * 0.46 * smooth((t - 12.65) / 2.19);
      const Y = y + 5 * sin(t * 2 + s);
      const dig =
        (0.5 + 0.5 * sin(t * 4 + s)) *
        smooth((t - 1.1) / 0.54) *
        (1 - smooth((t - 6.1) / 0.4));
      const depth = max(0, (waterline[grid(X)] ?? 0) - Y + 12);
      if (t < 1.6) footprints(X, Y, -s, 5);
      person(
        s < 0 ? 0 : 2,
        X,
        Y,
        s * mix(-1.13, 1.13, smooth((t - 10.18) / 0.55)),
        X,
        {
          mode: "bucket",
          lean: dig,
          lift: dig * 0.64,
          crop: min(depth, 13),
          jump:
            20 * 4 * clamp((t - 10.7) / 0.63) * (1 - clamp((t - 10.7) / 0.63)),
        },
      );
      if (depth > 0) splash(X, Y, (t * 1.7) % 1, 0.74);
      if (t < 6.5) {
        const tip = X - s * (21 + 6 * dig);
        if (t > 1.6) {
          const u = ((((t * 4 + s - PI * 0.5) % tau) + tau) % tau) / 3.5;
          if (u < 1)
            for (let j = 0; j < 10; j++)
              dot(
                tip - s * u * (22 + j * 1.4),
                Y - 8 - 4 * u * (1 - u) * (19 + j) + 2 * cos(j),
                2,
                2,
                sand[(j % 4) + 2],
              );
        }
        line(
          X - s * (11 + 7 * dig),
          Y - 18,
          tip,
          Y - 9 + 5 * dig,
          "#934831",
          3,
        );
        dot(tip - 4, Y - 10 + 5 * dig, 8, 7, "#25a9b5");
        dot(tip - 4, Y - 6 + 5 * dig, 8, 2, "#117384");
        const B = X - s * 18;
        dot(B - 6, Y - 10, 13, 12, "#e14834");
        dot(B - 8, Y - 12, 17, 3, "#ff854c");
        dot(B - 3, Y - 8, 3, 7, "#ffb674");
      }
    }
    if (t > 6.48 && t < 12.5) {
      const f = smooth((t - 6.48) / 4.3),
        escape = smooth((t - 10.65) / 1.35);
      const cx = x + mix(-n, n, f) + escape * w * 0.12;
      crab(cx, y + 16 + escape * 40, t);
    }
  }
  function crab(x, y, t) {
    shadow(x, y + 2, 11, 3, "#8e4a4544");
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        line(
          x + s * 4,
          y - 4 + j * 2,
          x + s * (10 + sin(t * 14 + j) * 2),
          y + j * 2,
          "#ba4331",
          2,
        );
      const k = sin(t * 6 + s) * 2;
      dot(x + s * 10 - 3, y - 10 + k, 6, 6, "#e9482d");
      dot(x + s * 10 - 1, y - 10 + k, 2, 2, sand[5]);
      dot(x + s * 3 - 1, y - 9, 3, 4, "#5a3444");
    }
    shadow(x, y - 3, 7, 4, "#ff6339");
    dot(x - 3, y - 6, 5, 2, "#ffae53");
  }
  function draw(
    t,
    progress = 1,
    scene = "all",
    clock = t,
    breeze = null,
    variant,
  ) {
    if (progress <= 0) {
      ctx.clearRect(0, 0, columns, rows);
      return;
    }
    ctx.imageSmoothingEnabled = false;
    const name = scene === "all" ? storyNames[floor(clock / 15) % 4] : scene,
      groups = casts(name, clock, variant);
    const castleTime = groups.find((g) => g.name === "castle")?.u ?? 0;
    const surge =
      smooth((castleTime - 10.42) / 1.54) *
      (1 - smooth((castleTime - 12.18) / 2.15));
    const court = groups.find((g) => g.name === "volley")?.u ?? 0;
    const net = smooth(court / 1.5) * smooth((15 - court) / 1.8);
    tide(t, progress, surge, net, breeze);
    ctx.save();
    ctx.globalAlpha = smooth((progress - 0.65) / 0.29);
    for (const [x, y, j] of shells)
      if (y > waterline[grid(x)] + 7) shell(x, y, j);
    if (w > 490) parasol(w - 57, h * 0.8, t);
    crab(w * 0.12 + 19 * sin(t * 0.71), h * 0.91, t);
    {
      // A sandpiper runs ahead of the wash, pauses to peck and keeps its feet on the beach.
      for (let j = 0; j < 2; j++) {
        const s = t * 0.59 - j * 0.84,
          pace = sin(s + 0.46 * sin(2 * s)),
          dir = cos(s) > 0 ? 1 : -1;
        const x = w * (0.5 + 0.205 * pace) + j * 30,
          y = max(h * (0.783 + j * 0.086), waterline[grid(x)] + 14 + j * 6);
        const peck = smooth((abs(pace) - 0.9) / 0.095) * max(0, sin(t * 7 + j));
        const bob = sin(t * 18 + j) * (1 - peck);
        shadow(x + 4, y, 11, 2, "#7e49283a");
        for (const k of [-1, 1])
          line(x + k * 2, y - 7, x + k * (3 + 3 * bob), y, "#694039", 1.5);
        shadow(x, y - 9, 8, 4, "#fff8df");
        shadow(x - 2 * dir, y - 11, 7, 3, "#987e69");
        const hx = x + dir * 7,
          hy = y - 14 + peck * 8;
        shadow(hx, hy, 4, 4, "#fff8eb");
        dot(hx + dir, hy - 2, 2, 2, "#312330");
        line(
          hx + 3 * dir,
          hy,
          hx + dir * 10,
          hy + 2 + peck * 4,
          "#473840",
          1.5,
        );
      }
    }
    for (const { name, u } of groups) {
      ctx.save();
      ctx.globalAlpha *= smooth(u / 0.88) * smooth((15 - u) / 1.04);
      if (name === "surf") surf(u);
      if (name === "volley") volley(u);
      if (name === "kayak") kayak(u);
      if (name === "castle") castle(u, surge);
      ctx.restore();
    }
    if (w > 455)
      palm(
        min(46, w * 0.055),
        h * 0.85,
        t + (breeze ? 0.4 * breeze(0.07, 0.45) : 0),
      );
    ctx.restore();
  }
  return draw;
}
