import { pair, waveRadius, fragments } from "./dynamics.js";
import { fighter as hull } from "./vessels.js";
import { voyage, ringPlane } from "./voyage.js";
// The sky, the player and passing encounters have independent clocks.
const { sin, cos, abs, min, max, sqrt, round, ceil, floor, atan2, PI } = Math;
const TAU = 2 * PI;
const clip = (x) => max(0, min(1, x));
const mix = (a, b, f) => a + (b - a) * f;
const smooth = (a, b, x) => {
  const k = clip((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const mod = (a, b) => a - b * floor(a / b);
function blend(a, b, f) {
  const k = round(256 * clip(f)),
    j = 256 - k;
  return (
    ((((a & 0xff00ff) * j + (b & 0xff00ff) * k) >>> 8) & 0xff00ff) |
    ((((a & 0xff00) * j + (b & 0xff00) * k) >>> 8) & 0xff00)
  );
}
function palette(...colors) {
  const stops = colors.length - 1;
  return Array.from({ length: 256 }, (_, i) => {
    const s = (i * stops) / 255,
      j = min(stops - 1, floor(s));
    return blend(colors[j], colors[j + 1], s - j);
  });
}
function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const white = 0xfffae7,
  cyan = 0x76ecff,
  rose = 0xff859b,
  gold = 0xffc270,
  ink = 0x0b0923;
const surfaces = {
  gas: palette(0x301b59, 0x743c80, 0xcb596c, 0xfa9569, 0xffdb94, 0xfff0d7),
  sea: palette(0x111847, 0x224798, 0x267dda, 0x4abde8, 0x83f9eb),
  stone: palette(0x161030, 0x3f3058, 0x73516d, 0xb5817e, 0xffdda8),
  fire: palette(0xc02352, 0xff4a2d, 0xff9825, 0xffdf62, 0xffffbf),
  blue: palette(0x3534ab, 0x287ce3, 0x3ddffd, 0xbaffff, 0xffffff),
  ice: palette(0x29185a, 0x4e4094, 0x9785d7, 0xbec5f4, 0xf5ebff),
};
const luma = (v) => (v >> 16) + ((v >> 8) & 255) * 2 + (v & 255);
const brighter = (a, b) => (luma(a) > luma(b) ? a : b);
export function prepare(canvas, make, dark) {
  const w = canvas.width,
    h = canvas.height,
    m = w / 2,
    mid = h / 2;
  const ctx = canvas.getContext("2d"),
    image = ctx.createImageData(w, h),
    out = new Uint32Array(image.data.buffer);
  const buffer = new Uint32Array(w * h),
    randomSky = random(4781);
  const field = Float32Array.from({ length: 65536 }, randomSky);
  function noise(x, y) {
    const a = floor(x),
      b = floor(y),
      i = a & 255,
      j = (a + 1) & 255,
      k = (b & 255) << 8,
      l = ((b + 1) & 255) << 8;
    const p = x - a,
      q = y - b;
    return mix(
      mix(field[k + i], field[k + j], p),
      mix(field[l + i], field[l + j], p),
      q,
    );
  }
  let offset = 0;
  function dot(x, y, col, alpha = 1) {
    x += offset;
    x = round(x);
    y = round(y);
    if (x < 0 || x >= w || y < 0 || y >= h || alpha <= 0) return;
    const i = x + y * w;
    buffer[i] = alpha >= 1 ? col : blend(buffer[i], col, alpha);
  }
  function stroke(x, y, X, Y, col, a = 1) {
    const n = max(1, round(max(abs(X - x), abs(Y - y))));
    for (let i = 0; i <= n; i++)
      dot(mix(x, X, i / n), mix(y, Y, i / n), col, a);
  }
  function disc(x, y, r, col, a = 1, ry = r) {
    if (r <= 0 || ry <= 0) return;
    for (let j = -floor(ry); j <= ry; j++) {
      const dx = floor(r * sqrt(1 - (j * j) / (ry * ry)));
      stroke(x - dx, y + j, x + dx, y + j, col, a);
    }
  }
  function halo(x, y, r, col, k = 1, ry = r) {
    if (r < 1 || ry < 1 || k <= 0) return;
    for (let j = max(0, round(y - ry)); j <= min(h - 1, round(y + ry)); j++) {
      const dy = (j - y) / ry,
        limit = r * sqrt(max(0, 1 - dy * dy));
      for (
        let i = max(-offset, round(x - limit));
        i <= min(w - 1 - offset, round(x + limit));
        i++
      ) {
        const dx = (i - x) / r,
          b = 1 - dx * dx - dy * dy;
        dot(i, j, col, b * b * b * k);
      }
    }
  }
  function sparkle(x, y, r, col, k = 1) {
    for (let i = 1; i <= r; i++) {
      const a = k * (1 - i / (r + 1));
      dot(x, y + i, col, a);
      dot(x, y - i, col, a);
      dot(x + i, y, col, a);
      dot(x - i, y, col, a);
    }
    dot(x, y, white, k);
  }
  // Periodic noise sampled around a cylinder gives a seamless filamental nebula.
  const sw = max(720, w),
    sky = new Uint32Array(sw * h);
  const violet = palette(
    0x06071e,
    0x121133,
    0x282056,
    0x492d82,
    0x8c469e,
    0xe275aa,
    0xffc5b0,
  );
  const cobalt = palette(
    0x05091e,
    0x0d183d,
    0x182958,
    0x324a90,
    0x496cb7,
    0x59bad0,
    0xb5f9ff,
  );
  for (let x = 0; x < sw; x++) {
    const a = (x / sw) * TAU,
      X = (cos(a) * sw) / TAU,
      Z = (sin(a) * sw) / TAU;
    for (let y = 0; y < h; y++) {
      const q = y / h - 0.5 + 0.26 * sin(a * 2) + 0.18 * cos(a * 3);
      const Y = y + Z * 0.56 + 24 * noise(X / 65, (Z + y) / 57);
      let n = 0;
      for (let i = 0; i < 6; i++) {
        const s = 62 / (1 << i);
        n += (noise(X / s, Y / s) - 0.46) * 0.81 ** i;
      }
      const band = clip(1 - abs(q) * 1.6);
      const intensity = clip(
        0.06 +
          0.31 * band +
          0.31 * n +
          0.11 * band * sin(3 * a) +
          0.06 * randomSky(),
      );
      const color = blend(
        violet[round(intensity * 30) * 8],
        cobalt[round(intensity * 30) * 8],
        smooth(-0.53, 0.61, cos(a * 2 - 0.45) + 0.31 * n),
      );
      sky[y * sw + x] = blend(ink, color, dark ? 0.94 : 0.87);
    }
  }
  const stars = Array.from({ length: floor((w * h) / 157) }, (_, i) => ({
    x: randomSky() * w,
    y: randomSky() * h,
    phase: randomSky() * TAU,
    speed: [3, 7, 16, 30][i % 4],
    r: i % 73 === 0 ? 4 : i % 17 === 0 ? 2 : 0,
    color: [0x9dabf7, 0xffdcaa, 0xc3e6ff, 0xffbef4, white][i % 5],
  }));
  function space(t, lens) {
    const start = floor(t * 2) % sw;
    for (let y = 0; y < h; y++) {
      const n = min(w, sw - start),
        i = y * sw;
      buffer.set(sky.subarray(i + start, i + start + n), y * w);
      if (n < w) buffer.set(sky.subarray(i, i + w - n), y * w + n);
    }
    for (const s of stars) {
      let x = mod(s.x - s.speed * t, w),
        y = s.y;
      if (lens) {
        const dx = x - lens.x,
          dy = y - lens.y,
          bend =
            lens.k *
            min(1.7, (lens.r * lens.r * 0.78) / (dx * dx + dy * dy + 8));
        x += bend * dx;
        y += bend * dy;
      }
      const k = 0.66 + 0.31 * sin(s.phase + t * 1.7);
      if (s.r) {
        if (s.r > 2) halo(x, y, 11, s.color, 0.24 * k);
        sparkle(x, y, round(s.r * k), s.color, k);
      } else dot(x, y, s.color, k * (0.41 + s.speed / 50));
    }
  }
  // Sphere normals and longitude are cached per radius. The lighting stays in
  // world space as the albedo map rotates beneath the terminator.
  const normals = new Map();
  function globe(x, y, r, type, time, lit = -1) {
    r = max(2, round(r));
    x = round(x);
    y = round(y);
    if (x + r < 0 || x - r > w) return;
    if (!normals.has(r)) {
      const map = new Float32Array(7 * (2 * r + 1) ** 2);
      let n = 0;
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++) {
          const a = i / r,
            b = j / r,
            z2 = 1 - a * a - b * b;
          if (z2 < 0) continue;
          const z = sqrt(z2);
          map[n++] = i;
          map[n++] = j;
          map[n++] = atan2(a, z) * 31;
          map[n++] = Math.asin(b) * 32;
          map[n++] = a * 0.76;
          map[n++] = z * 0.37 - b * 0.53;
          map[n++] = z;
        }
      normals.set(r, map.subarray(0, n));
    }
    const fire = type === "fire" || type === "blue",
      sea = type === "sea",
      gas = type === "gas";
    const ramp = surfaces[type],
      air = sea ? cyan : gas ? 0xffbe87 : 0xb5b7ff;
    if (r > 14)
      halo(x, y, r * 1.53, fire ? ramp[138] : air, fire ? 0.94 : 0.31);
    const map = normals.get(r);
    for (let at = 0; at < map.length; at += 7) {
      const i = map[at],
        j = map[at + 1],
        lon = map[at + 2],
        lat = map[at + 3],
        s = map[at + 4],
        d = map[at + 5],
        z = map[at + 6];
      const u = lon + time * (fire ? 4.6 : 2.5),
        v = lat + 83;
      const l = lit * s + d;
      const n =
        noise(u * 0.09, v * 0.12) * 0.54 +
        noise(u * 0.28, v * 0.34) * 0.31 +
        noise(u * 0.84, v * 0.88) * 0.15;
      let albedo = n;
      if (gas) {
        const f = lat + lon * 0.15 + 1.6 * n + 1.3 * sin(u * 0.12);
        albedo =
          0.49 +
          0.16 * sin(f * 0.42) +
          0.085 * sin(f * 1.48) +
          0.17 * cos(f * 0.17) +
          0.18 * (n - 0.5);
      }
      let col = ramp[round(clip(albedo) * 15) * 17];
      if (sea) {
        if (n > 0.535) col = n > 0.66 ? 0x478783 : 0x79cea1;
        if (
          noise(u * 0.056, v * 0.3 + sin(u * 0.09)) + n * 0.4 > 0.93 ||
          abs(lat) > 39
        )
          col = 0xe7fbff;
      }
      if (fire)
        col =
          ramp[round(clip((albedo - 0.5) * 1.4 + 0.22 * z + 0.32) * 15) * 17];
      else {
        col = blend(
          0x100d2b,
          col,
          0.115 + (0.885 * round(smooth(-0.32, 0.82, l) * 6)) / 6,
        );
        if (sea && l < -0.16 && n > 0.55 && noise(u, v) > 0.83) col = 0xf5ad58;
        if (z < 0.29 && type !== "stone")
          col = blend(
            col,
            air,
            (0.29 - z) * 2.8 * (0.35 + 0.65 * clip(l + 0.4)),
          );
      }
      if (!fire && z < 0.22) col = blend(col, l > 0.12 ? air : 0x160f25, 0.72);
      dot(x + i, y + j, col);
    }
  }
  function ring(
    cx,
    cy,
    rad,
    angle,
    col,
    alpha,
    flat = 0.21,
    start = 0,
    end = TAU,
  ) {
    const ca = cos(angle),
      sa = sin(angle);
    for (let j = start; j < end; j += 0.76 / rad) {
      const x = rad * cos(j),
        y = rad * sin(j) * flat;
      dot(cx + x * ca - y * sa, cy + x * sa + y * ca, col, alpha);
    }
  }
  function sun(x, y, r, time, blue = false) {
    const col = blue ? 0x5bcaff : 0xff773f;
    halo(x, y, r * 3.1, col, 0.68);
    halo(x, y, r * 5, col, 0.28, r * 0.24);
    for (let j = 0; j < 260; j++) {
      const a = (j * TAU) / 260,
        d =
          r *
          (1.12 +
            0.09 * sin(a * 27 + time * 3) +
            0.075 * sin(a * 13 - time * 2));
      stroke(
        x + r * cos(a),
        y + r * sin(a),
        x + d * cos(a),
        y + d * sin(a),
        col,
        0.56,
      );
    }
    globe(x, y, r, blue ? "blue" : "fire", time);
  }
  // Hand-pixelled scout with a shaded hull, twin fins and two pulsing exhausts.
  const paint = {
    a: 0xffc56a,
    o: 0xe4583f,
    g: 0x97a4c5,
    d: 0x393459,
    w: 0xfff7e3,
    b: 0x48b4f1,
    c: 0xb9ffff,
  };
  function ship(x, y, t, k = 1, bank = 0) {
    const cs = cos(bank),
      sn = sin(bank);
    for (const side of [-1, 1]) {
      const a = x + (-12 * cs - side * 2 * sn) * k,
        b = y + (-12 * sn + side * 2 * cs) * k;
      halo(a, b, 13 * k, 0x52d5ff, 0.76);
      for (let j = 0; j < 22 * k; j++) {
        const brightness = clip(1 - j / (k * (16 + 5 * sin(t * 24 + side))));
        dot(a - j * cs, b - j * sn, cyan, brightness);
        dot(a - j * cs, b - j * sn + 1, white, brightness * brightness);
      }
    }
    for (let j = -ceil(17 * k); j <= ceil(17 * k); j++)
      for (let i = -ceil(17 * k); i <= ceil(17 * k); i++) {
        const col =
          paint[
            hull[round((j * cs - i * sn) / k) + 8]?.[
              round((i * cs + j * sn) / k) + 13
            ]
          ];
        if (col) dot(x + i, y + j, col);
      }
  }
  function whale(x, y, t, k) {
    // Flexible spine with a delayed tail beat. Each cross-section has its own shading.
    const spine = (q) =>
      y + (sin(t * 1.52 - q * 4.6) * (3 + q * q * 11) + q * 3) * k;
    const len = round(114 * k);
    for (let j = len; j >= 0; j--) {
      const q = j / len,
        X = x + j - len / 2,
        Y = spine(q);
      let breadth =
        k *
        (sqrt(clip(1 - ((q - 0.26) / 0.74) ** 2)) *
          min(1, sqrt(q * 8)) *
          (1 - smooth(0.2, 0.94, q)) *
          16 +
          1.6);
      if (q > 0.81) breadth += k * 14 * ((q - 0.81) / 0.19) ** 1.25;
      for (let v = -floor(breadth); v <= breadth; v++) {
        if (q > 0.91 && abs(v) < (q - 0.91) * 157 * k) continue;
        const z = v / breadth;
        let col =
          z < -0.74
            ? 0xa2f8f6
            : z < -0.45
              ? 0x4ab7d2
              : z < 0.08
                ? 0x5173c3
                : z < 0.53
                  ? 0x413889
                  : z < 0.75
                    ? 0x8879cd
                    : 0xe9bbef;
        if (z > 0.52 && q < 0.33 && (j + round(v * 0.4)) % 4 === 0)
          col = 0x875aaf;
        if (z < 0.42 && noise(j * 5, v * 8) > 0.91) col = 0xf9eeff;
        dot(X, Y + v, col);
      }
    }
    for (let j = 0; j < 14 * k; j++) {
      const v = j / (14 * k),
        Y = spine(0.52) - 9 * k;
      stroke(x + 3 * k + j, Y, x + 3 * k + j, Y - k * 7 * v, 0x569bcd);
    }
    const eye = x - 42 * k,
      ey = spine(0.14);
    disc(eye, ey, 2 * k, ink);
    dot(eye - 1, ey - 1, white);
    stroke(x - 54 * k, ey + 4 * k, x - 44 * k, ey + 5 * k, ink);
    for (let j = 0; j < 20 * k; j++) {
      const Y = spine(0.36) + k * 5 + j * (0.67 + 0.34 * sin(t * 2));
      stroke(
        x - 18 * k + j,
        Y,
        x - 18 * k + j,
        Y + (20 * k - j) * 0.37,
        0x353084,
      );
      dot(x - 18 * k + j, Y, 0x72d9ff);
    }
    for (let j = 0; j < 35; j++) {
      const v = mod(j * 0.63 + t * 0.51, 1);
      dot(
        x + (54 + v * 67) * k,
        spine(1) + sin(j * 3.4) * v * 23 * k,
        cyan,
        1 - v,
      );
    }
  }
  function encounter(t, u, name, x, y, r, seed, flight) {
    const rnd = random(778 + seed);
    const travel = clip(u / 12.46);
    if (name === "rings") {
      // Sample the projected annulus once per screen pixel. The same transform
      // is used by the moons and pilot, so gaps stay open on both limbs.
      const plane = ringPlane(r, seed),
        { c, s, flat } = plane;
      x = round(x);
      y = round(y);
      const extent = ceil(2.18 * r),
        height = ceil(extent * (abs(s) + flat));
      for (const front of [false, true]) {
        if (front) {
          globe(x, y, r, "gas", t);
          for (let i = -r; i <= r; i++) {
            const side = i / r;
            for (let band = 0; band < 6; band++) {
              const along = i,
                across = r * (0.235 - 0.118 * side * side) + band;
              if (along * along + across * across < r * r)
                dot(
                  x + c * along - s * across,
                  y + s * along + c * across,
                  0x211038,
                  band === 4 ? 0.07 : 0.31,
                );
            }
          }
        }
        for (let j = -height; j <= height; j++)
          for (let i = -extent; i <= extent; i++) {
            const along = i * c + j * s,
              across = -i * s + j * c;
            if (across > 0 !== front) continue;
            const d = sqrt(along * along + (across / flat) ** 2) / r;
            if (
              d < 1.19 ||
              d > 2.12 ||
              (d > 1.68 && d < 1.81) ||
              (d > 1.98 && d < 2.025)
            )
              continue;
            const shadow =
              along > 0 && !front
                ? 1 - smooth(0.48, 0.97, abs(across / flat) / r)
                : 0;
            const tone =
              d < 1.35
                ? 0xae7394
                : d < 1.56
                  ? 0xe8a57f
                  : d < 1.68
                    ? 0xffda92
                    : d < 1.98
                      ? 0xfbba8c
                      : 0xed9184;
            const grain = 0.13 + 0.11 * cos(d * 116) + 0.075 * cos(d * 47);
            const light = blend(tone, 0xfff0cf, grain);
            const alpha = d < 1.35 ? 0.44 : d > 2 ? 0.62 : 0.87;
            dot(x + i, y + j, blend(light, 0x382050, 0.62 * shadow), alpha);
          }
        for (let j = 0; j < 2; j++) {
          const a = u * (j ? 0.39 : 0.56) + PI * j + 0.53;
          if (sin(a) > 0 !== front) continue;
          const [dx, dy] = plane.point(a, 2.9 + j * 0.42);
          globe(x + dx, y + dy, 5 + j * 2, "ice", t + j * 3);
        }
      }
    } else if (name === "whale") {
      const X = mix(w + 115, -108, travel);
      const play = smooth(2, 4.3, u) * (1 - smooth(7.5, 9, u));
      whale(
        mix(X + 80, flight.x + 61 * cos(PI * smooth(4.4, 7.6, u)), play),
        mix(
          y + 30,
          max(13, flight.y - 8 - 35 * sin(PI * smooth(4.4, 7.6, u))),
          play,
        ),
        t + 0.8,
        0.53,
      );
      whale(X, y - 4, t, 1.19);
      for (let i = 0; i < 40; i++) {
        const v = mod(t * 0.37 + rnd(), 1);
        dot(X + (rnd() - 0.5) * 130, y - 12 - v * 44, white, 1 - v);
      }
    } else if (name === "hole") {
      halo(x, y, r * 2.6, 0xc74540, 0.46);
      const a = -0.21,
        ca = cos(a),
        sa = sin(a);
      for (let j = 0; j < 2; j++) {
        if (j === 1) {
          disc(x, y, r * 0.76, 0x03010d);
          ring(x, y, r * 0.78, a, gold, 0.97, 1);
          ring(x, y, r * 0.84, a, rose, 0.62, 1);
        }
        for (let i = 0; i < 5900; i++) {
          const d = 0.87 + 1.66 * rnd() ** 1.65,
            q = rnd() * PI + (j ? 0 : PI) + 0.028 * sin(t * 7 + i);
          const X = cos(q) * r * d;
          const bend = r * 0.77 * Math.exp((-X * X) / (r * r * 1.16));
          const Y =
            sin(q) * (d * r * 0.16 + (j ? 0.15 : 1) * bend) + (rnd() - 0.5) * 4;
          const color =
            d < 1.05 ? white : d < 1.4 ? gold : d < 1.97 ? 0xff7850 : 0xc54866;
          dot(
            x + X * ca - Y * sa,
            y + X * sa + Y * ca,
            color,
            clip(1.37 - 0.43 * d + 0.23 * cos(3 * q - t * 3 + d * 5)),
          );
        }
      }
      for (let j = 0; j < 56; j++) {
        const d = mod(t * 0.26 + j * 0.757, 1),
          q = j + t * 3.5 + d * 3;
        dot(
          x + cos(q) * r * (0.8 + d * 1.9),
          y + sin(q) * r * (0.81 + d * 0.1),
          gold,
          1 - d,
        );
      }
    } else if (name === "comets") {
      for (const { j, x: X, y: Y, r: size } of fragments(u, w, h)) {
        const color = [rose, cyan, gold][j + 1];

        for (let i = 0; i < 900; i++) {
          const v = rnd();
          dot(
            X + v * 193,
            Y - v * 32 + (rnd() - 0.5) * (6 + v * 34) + sin(t * 4 + v * 7) * 2,
            color,
            (1 - v) ** 2,
          );
        }
        halo(X, Y, 35, color, 0.8);
        globe(X, Y, size, "ice", t * 6, 1);
        sparkle(X - 4, Y, 8, color);
      }
    } else if (name === "ocean") {
      globe(x, y, r * 1.22, "sea", t * 1.93);
      const a = u * 0.57 - 2.25;
      if (sin(a) > 0 || abs(cos(a)) > 0.58)
        globe(x + cos(a) * r * 2.47, y + sin(a) * r * 0.66, 11, "stone", t);
    } else if (name === "binary") {
      const a = (u - 6) * 0.17 + seed * 0.033,
        [sx, sy] = pair(u, seed, r);
      for (let j = 0; j < 3; j++)
        ring(x, y, r * (1.71 + j * 0.07), -0.14, 0xa593ee, 0.17, 0.4);
      for (const d of [sin(a) > 0 ? -1 : 1, sin(a) > 0 ? 1 : -1]) {
        sun(x + sx * d, y + sy * d, r * (d < 0 ? 0.75 : 0.54), t, d > 0);
      }
    } else if (name === "fleet") {
      const v = smooth(2, 5, u),
        warp = smooth(8, 10.15, u);
      for (let j = 3; j >= 0; j--)
        for (const d of j ? [-1, 1] : [1]) {
          const X =
            mix(-165, w * 0.74, smooth(0, 5, u)) -
            j * 38 +
            warp * (w * 0.73 + j * 70);
          const clearance = 1 - smooth(24, 128, abs(X - flight.x));
          const Y =
            mid +
            d * j * min(h * 0.106, 14) +
            (1 - v) * sin(j * 4 + u + d) * h * 0.26 +
            d * clearance * v * (j ? 12 : 0) +
            d * 6 * smooth(5.4 + j * 0.21, 7.13 + j * 0.19, u);
          if (warp) stroke(X - warp * 132, Y, X, Y, cyan, 1 - warp);
          ship(X, Y, t + j, j ? 0.69 : 1.26, d * 0.1 * cos(u));
        }
    } else if (name === "eclipse") {
      const v = clip((u - 1.6) / 9.3),
        dx = 2.2 * r * (1 - 2 * v) ** 3;
      sun(x, y, r, t);
      const f = 1 - clip(abs(dx) / r);
      for (let j = 0; j < 230; j++) {
        const a = (j * TAU) / 230,
          b = r * (1.21 + 0.53 * rnd() + 0.13 * sin(8 * a + t));
        stroke(
          x + r * cos(a),
          y + r * sin(a),
          x + b * cos(a),
          y + b * sin(a),
          gold,
          f * 0.35,
        );
      }
      disc(x + dx, y, r * 1.014, 0x08061b);
      ring(x + dx, y, r * 1.014, 0, 0xffd69a, 0.54 * f, 1);
      sparkle(x - r * 0.86, y - r * 0.51, 2 + 9 * f, white, f);
    } else if (name === "rocks") {
      for (const rock of flight.run.rocks) {
        const { i, r: size } = rock,
          [X, Y] = rock.at(u, t);
        if (size > 5) globe(X, Y, size, "stone", t * (1 + (i % 3)), 1);
        else disc(X, Y, size, 0x756082, 0.86, size * 0.64);
        for (let j = 0; j < 3; j++)
          disc(
            X + cos(j * 2 + t + i) * size * 0.6,
            Y + sin(j * 2 + t + i) * size * 0.53,
            size * 0.28,
            0x301e47,
            0.65,
          );
      }
    } else if (name === "spiral") {
      halo(x, y, r * 3.32, 0xc984ee, 0.46, r * 1.65);
      for (let i = 0; i < 7100; i++) {
        const d = rnd() ** 0.74,
          q = (TAU * (i % 3)) / 3 + d * 5 + t * 0.38 + rnd() * 0.44;
        const X = cos(q) * r * d * 3.5,
          Y = sin(q) * r * d * 1.13;
        const a = x + X + (rnd() - 0.5) * 18,
          b = y + Y - X * 0.21 + (rnd() - 0.5) * 10;
        const color = d < 0.33 ? gold : i % 3 === 0 ? 0xff9ad6 : 0x9ec8ff;
        if (i % 199 === 0)
          sparkle(a, b, 3, color, 0.56 + 0.42 * sin(t * 3 + i));
        else dot(a, b, color, 0.29 + 0.57 * rnd());
      }
      halo(x, y, 39, 0xffc387, 0.94, 24);
      halo(x, y, 22, white, 0.99, 12);
      sparkle(x, y, 12, white);
    } else if (name === "nova") {
      const k = clip((u - 4.1) / 7.8),
        peak = smooth(3.96, 4.42, u) * (1 - smooth(4.44, 6.41, u));
      const size = r * (0.74 - 0.53 * smooth(1.4, 4.12, u) + 0.65 * peak);
      sun(x, y, size, t * 2, true);
      if (k) {
        halo(x, y, 190, white, peak * 0.78, 36);
        for (let j = 0; j < 2300; j++) {
          const a = rnd() * TAU,
            d = (0.25 + 1.82 * rnd() ** 0.4) * r * sqrt(k);
          const X = x + d * cos(a) * 1.76,
            Y = y + d * sin(a);
          dot(X, Y, j % 3 ? rose : gold, 1 - k);
          if (j % 17 === 0)
            stroke(X, Y, mix(x, X, 0.7), mix(y, Y, 0.7), white, (1 - k) * 0.64);
        }
        const wave = waveRadius(u, w, r);
        for (let j = 0; j < 3; j++)
          ring(
            x,
            y,
            wave - j * 1.6,
            0,
            j ? cyan : white,
            (1 - k) * (0.92 - j * 0.21),
            0.46,
          );
      }
    } else if (name === "gate") {
      const a = smooth(0, 4, u) * (1 - smooth(8.7, 12, u));
      const X = w * 0.64,
        Y = mid;
      for (let j = 0; j < 140; j++) {
        const angle = rnd() * TAU,
          dist = mod(t * 0.72 + rnd(), 1);
        const d = dist * dist * w * 0.62 + 6;
        stroke(
          X + d * cos(angle),
          Y + d * sin(angle) * 0.48,
          X + d * cos(angle) * (1 + 0.43 * a),
          Y + d * sin(angle) * 0.48 * (1 + 0.43 * a),
          j % 3 ? cyan : rose,
          a * (1 - dist),
        );
      }
      disc(X, Y, r * 0.84 * a, ink, 0.88);
      for (let j = 0; j < 42; j++) {
        const b = mod(t * 0.52 + j / 42, 1);
        ring(
          X,
          Y,
          (r * 0.69 + 18 * b) * a,
          -0.26,
          j % 3 ? flight.jet : 0xc875ff,
          (1 - b) * a,
          0.59,
          j * 0.71 + t * 3,
          j * 0.71 + t * 3 + 2.2,
        );
      }
    }
  }
  const fly = voyage({
    w,
    h,
    dot,
    disc,
    stroke,
    halo,
    sparkle,
    ring,
    globe,
    ship,
    blend,
  });
  // The outgoing system keeps scrolling while the next system enters.
  let previous, current;
  const underlay = new Uint32Array(w * h);
  function layer(event, pan, opacity) {
    if (opacity <= 0) return;
    if (opacity < 1) underlay.set(buffer);
    offset = round(pan);
    const { name, u, x, y, r, seed, flight, t } = event;
    encounter(t, u, name, x, y, r, seed, flight);
    flight.back();
    offset = 0;
    if (opacity < 1)
      for (let i = 0; i < buffer.length; i++)
        buffer[i] = blend(underlay[i], buffer[i], opacity);
  }
  return function draw(
    t,
    p,
    name,
    clock,
    _wind,
    variant = { worker: 0, tempo: 1, delay: 0 },
  ) {
    const slot = variant.leg ?? floor(clock / 15),
      duration = variant.legDuration ?? 15;
    const age = clock - (variant.legStart ?? slot * 15);
    const u = 11.42 * clip(age / duration);
    const r = round(min(h * 0.312, w * 0.104)),
      seed = variant.worker;
    const x = w * (0.69 - (0.2 * u) / 12.46 + 0.012 * (seed - 3)),
      y = h * (0.48 + 0.034 * cos(t * 0.76));
    const entry = 1 - smooth(-0.32, 2.52, u);
    const departure = smooth(9.86, 13.43, u);
    const pan = w * (entry * 0.28 - departure * 0.82);
    space(
      t,
      name === "hole"
        ? {
            x: x + pan,
            y,
            r,
            k: smooth(0, 1.9, u) * (1 - smooth(9.6, 11.42, u)),
          }
        : null,
    );
    // Small distant worlds and foreground particles retain their phases across cuts.
    const moon = mod(w * 0.14 - t * 5, w + 100) - 50;
    globe(moon, h * 0.23, 12, "ice", t);
    globe(mod(w * 0.96 - t * 9, w + 86) - 43, h * 0.77, 8, "stone", t);
    if (current && (current.slot !== slot || current.name !== name)) {
      previous = current;
    }
    if (previous) {
      const extra = (age * 11.42) / previous.duration;
      if (extra < 2.1) {
        const lastU = 11.42 + extra;
        layer(
          { ...previous, t, u: lastU },
          -w * 0.82 * smooth(9.86, 13.43, lastU),
          1 - smooth(11.42, 13.4, lastU),
        );
      } else previous = null;
    }
    const flight = fly(
      t,
      u,
      name,
      x,
      y,
      r,
      { ...variant, leg: slot, tempo: 11.42 / duration },
      clock,
    );
    current = { name, u, x, y, r, seed, flight, t, slot, duration };
    if (flight.occluded) flight.pilot();
    const weight = smooth(0, 1.37, u);
    layer(current, pan, weight);
    if (!flight.occluded) flight.pilot();
    if (weight) flight.front();
    for (let j = 0; j < 13; j++) {
      const a = mod(j * 137 - t * (84 + 17 * (j % 4)), w + 12) - 6;
      stroke(a, (j * 43) % h, a + 3, (j * 43) % h, 0xb3d6fd, 0.65);
    }
    // One colour per cell. Narrow lines (ring gaps, lasers, stars) survive
    // even when a moving highlight crosses between two sample centres.
    for (let y = 0; y < h; y += 2)
      for (let x = 0; x < w; x += 2) {
        const i = y * w + x,
          j = i + (x + 1 < w ? 1 : 0),
          stride = y + 1 < h ? w : 0;
        const a = buffer[i],
          b = buffer[j],
          c = buffer[i + stride],
          d = buffer[j + stride];
        const avg = blend(blend(a, b, 0.5), blend(c, d, 0.5), 0.5);
        const peak = brighter(brighter(a, b), brighter(c, d));
        const v = blend(avg, peak, luma(peak) - luma(avg) > 230 ? 0.64 : 0.22);
        const rgb = 0xff000000 | ((v & 255) << 16) | (v & 65280) | (v >>> 16);
        out[i] = out[j] = out[i + stride] = out[j + stride] = rgb;
      }
    // Fade in with a pixelated horizontal reveal.
    if (p < 1)
      for (let y = 0; y < h; y++) {
        const edge = w * (p * 1.14 - 0.14 * abs((2 * y) / h - 1));
        out.fill(0, y * w + min(w, max(0, round(edge))), (y + 1) * w);
      }
    ctx.putImageData(image, 0, 0);
  };
}
