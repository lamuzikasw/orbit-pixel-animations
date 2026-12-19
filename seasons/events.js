import { models } from "./models.js";
import { citizen } from "./citizen.js";
import { additions } from "./encounters.js";
import { casts } from "./staging.js";
const { sin, cos, abs, min, max, round, floor, PI } = Math;
const ink = "#28253e",
  white = "#fff6de",
  red = "#f35746",
  blue = "#3e9ded",
  mint = "#5cd99b",
  gold = "#ffcb4d",
  wood = "#934937",
  pink = "#ff8fad",
  water = "#9bedff";
const colors = [red, gold, mint, blue, pink, white];
const clamp = (x) => max(0, min(1, x)),
  lerp = (x, y, k) => x + (y - x) * k;
function smooth(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
export function stageEvents(canvas, make, dark, theme) {
  if (!additions[theme] || theme === "hunt" || theme === "office") return;
  const c = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height,
    m = w / 2;
  const actor = models(make, 2, dark, citizen, 12);
  const box = (x, y, a, b, col) => {
    c.fillStyle = col;
    c.fillRect(round(x), round(y), round(a), round(b));
  };
  function dot(x, y, r, col, b = r) {
    if (r <= 0 || b <= 0) return;
    for (let j = -floor(b); j <= b; j += 2) {
      let dx = r * Math.sqrt(max(0, 1 - (j * j) / (b * b)));
      box(x - dx, y + j, 2 * dx + 2, 2, col);
    }
  }
  function line(x, y, X, Y, col = ink, r = 2) {
    const n = max(1, Math.ceil(Math.hypot(X - x, Y - y) / 2));
    for (let i = 0; i <= n; i++)
      box(lerp(x, X, i / n), lerp(y, Y, i / n), r, r, col);
  }
  function solid(x, y, a, b, col) {
    box(x - 2, y - 2, a + 4, b + 4, ink);
    box(x, y, a, b, col);
    box(x, y, a, 2, "#ffffff80");
    box(x, y + b - 2, a, 2, "#28193955");
  }
  function orb(x, y, r, col) {
    dot(x, y, r + 2, ink);
    dot(x, y, r, col);
    dot(x - r * 0.35, y - r * 0.35, r * 0.35, white);
  }
  function burst(x, y, f, color, n = 18, r = 42) {
    if (f <= 0 || f >= 1) return;
    for (let i = 0; i < n; i++) {
      let a = i * 2.4,
        d = r * f * (0.65 + 0.35 * sin(i * 7));
      box(
        x + d * cos(a),
        y + d * sin(a) + r * 0.45 * f * f,
        3,
        3,
        color || colors[i % 6],
      );
    }
  }
  function tree(x, y, k, blossom = false) {
    c.save();
    c.translate(round(x), round(y));
    c.scale(k, k);
    solid(-5, -44, 10, 44, wood);
    for (let j = 0; j < 3; j++) {
      const X = (j - 1) * 15,
        Y = j === 1 ? -63 : -48;
      dot(X, Y, 20, ink);
      dot(X, Y - 1, 18, blossom ? "#bc5278" : "#18705a");
      dot(X - 2, Y - 5, 15, blossom ? pink : "#61b64a");
      for (let i = 0; i < 8; i++)
        box(
          X + 11 * sin(i * 4),
          Y - 8 + 8 * cos(i * 7),
          4,
          3,
          blossom ? "#ffe6d2" : "#b9de52",
        );
    }
    c.restore();
  }
  function paint(name, u, v) {
    const alt = v.ending ?? 0,
      rare = v.rare,
      y = theme === "plaza" ? h - 10 : h * 0.8,
      X = w * 0.32,
      Z = w * 0.68,
      d = alt === 1 ? -1 : 1;
    const E = (a, b) => smooth((u - a) / (b - a)),
      P = (a, b, z, e) => E(a, b) * (1 - E(z, e)),
      A = (a, b) => sin(PI * clamp((u - a) / (b - a)));
    const x = lerp(-75, w + 75, u / 15),
      walk = (dest, side = -1, s = 0) =>
        lerp(
          lerp(side < 0 ? -45 : w + 45, dest, E(s, 3.8 + s)),
          side < 0 ? w + 45 : -45,
          E(10 + s, 15 + s),
        );
    function person(
      id,
      x,
      y,
      dir = 1,
      run = 0,
      mode = "walk",
      lift = 0,
      size = 1,
      cut = 0,
    ) {
      if (x < -55 || x > w + 55) return;
      const sprite = actor(
        id,
        dir * 1.35,
        run,
        0,
        mode + ":12:" + (run ? 7 : 0) + ":0",
        mode === "reach" ? 1 : 0,
      );
      dot(x, y, 13 * size, "#27224058", 3);
      c.save();
      if (cut) {
        c.beginPath();
        c.rect(x - 40, 0, 80, y - cut);
        c.clip();
      }
      c.drawImage(
        sprite,
        round(x - 30 * size),
        round(y - 48 * size - lift),
        round(62 * size),
        round(62 * size),
      );
      c.restore();
    }
    function sparks() {
      for (let j = 0; j < 14; j++)
        burst(
          w * (0.12 + (0.76 * ((j * 7) % 13)) / 13),
          16 + ((j * 13) % 43),
          (u - 4 - j * 0.57) / 1.44,
          null,
          25,
          48,
        );
    }
    function wave(a, b) {
      for (let j = 0; j < 10; j++)
        dot(a - j * 4, b + sin(j + u * 7) * 3, 3, white, 2);
    }
    function cap(a, b, col) {
      solid(a - 7, b - 9, 14, 9, col);
      solid(a - 12, b, 24, 3, col);
    }
    function ghost(a, b) {
      dot(a, b, 13, ink);
      dot(a, b, 11, white);
      box(a - 11, b, 24, 14, white);
      for (let i = -1; i <= 1; i++) dot(a + i * 8, b + 13, 3, white);
      for (let i of [-5, 4]) box(a + i, b - 3, 4, 6, ink);
    }
    function umbrella(a, b, col) {
      line(a, b, a, b + 31);
      dot(a, b, 22, ink, 13);
      dot(a, b, 20, col, 11);
      box(a - 20, b, 42, 10, col);
      box(a - 4, b - 11, 6, 20, white);
    }
    const turn = alt === 2 ? -0.12 : 0.12;
    switch (name) {
      case "snowfight": {
        for (const side of [-1, 1]) {
          const a = m + side * w * 0.31;
          person(
            side + 1,
            a,
            y,
            -side,
            0,
            "reach",
            8 * max(0, sin(u * 3 + side)),
          );
          person(side + 3, a + side * 35, y + 9, -side, 0, "hold");
          for (let j = 0; j < 3; j++)
            solid(
              a - side * 24 - 8 + j * 4,
              y - 8 - j * 7,
              22 - j * 3,
              7,
              "#c0e8ff",
            );
        }
        for (let j = 0; j < 9; j++) {
          const k = (u - 1 - j * 1.38) / 1.3,
            side = j % 2 ? d : -d;
          const a = m + side * w * 0.31,
            b = m - side * w * 0.31;
          if (k > 0 && k < 1)
            orb(lerp(a, b, k), y - 23 - 50 * k * (1 - k) * 4, 4, white);
          burst(b, y - 23, (k - 1) * 2, white);
        }
        break;
      }
      case "snowman": {
        const roll = E(1, 5),
          a = lerp(m, alt === 0 ? m : alt === 1 ? -55 : w + 55, E(10.2, 15)),
          hop = abs(sin(u * 7)) * E(10, 11) * 7;
        for (let i = -1; i <= 1; i++)
          person(
            i + 2,
            m +
              (i === 0 ? 64 * E(3, 7) : 0) +
              i * (w * 0.39 * (1 - roll) + 32 + 36 * E(9, 11)),
            y - 12 + abs(i) * 14,
            -i || 1,
            u * 7,
            "reach",
            13 * A(10, 11),
          );
        for (let j = 0; j < 3; j++) {
          const f = E(j * 2, j * 2 + 3);
          orb(
            a + (1 - f) * (j % 2 ? 1 : -1) * m,
            y - 13 - j * 20 - hop - 22 * sin(PI * f),
            15 - j * 3,
            white,
          );
        }
        if (u > 7) {
          cap(a, y - 62 - hop, ink);
          box(a + 4, y - 54 - hop, 10, 3, "#ff7b32");
          box(a - 3, y - 57 - hop, 3, 3, ink);
        }
        break;
      }
      case "sled": {
        const a = lerp(-40, w + 100, E(0, 14)),
          b = y + 12 * sin(u * 1.7);
        person(2, a - 35 - 140 * E(4, 8), y, 1, u * 9, "reach");
        person(3, a, b - 5, 1, 0, "bike", (alt === 2 ? 34 : 12) * A(8, 9), 0.8);
        solid(a - 20, b - 6, 40, 6, red);
        line(a - 20, b + 3, a + 19, b + 3);
        line(a + 19, b + 3, a + 24, b - 4);
        wave(a - 18, b);
        burst(a, b, (u - 8.8) * 1.5, white);
        break;
      }
      case "crack": {
        const drop = P(3, 4, 7, 9),
          a = m - w * 0.19 * E(7, 10);
        for (let j = 0; j < 8; j++) {
          const k = 35 * P(1, 4, 10, 14);
          line(m, y, m + k * sin(j * 4), y + k * 0.48 * cos(j * 4), "#528cb3");
        }
        dot(m, y, 26 * P(2, 4, 11, 15), ink, 8);
        person(3, a, y, -1, 0, "hold", -20 * drop, 1, 1);
        for (let i = 0; i < 2; i++)
          person(
            1 + i,
            X - 32 - i * 32 - 24 * E(7, 9),
            y + i * 4,
            1,
            u * 5,
            "reach",
          );
        if (u > 4)
          line(
            X - 53 - 24 * E(7, 9),
            y - 17,
            lerp(X, a - 6, E(4, 5)),
            y - 18 + 17 * drop - 23 * A(4, 5),
            wood,
            3,
          );
        burst(m, y, (u - 3.4) * 1.5, water);
        break;
      }
      case "penguins": {
        for (let i = 0; i < 3; i++) {
          const a = w * (0.3 + i * 0.2);
          person(i, a, y, -1, u * 4, "walk", 30 * max(0, 1 - abs(x - a) / 48));
        }
        for (let j = 0; j < 5; j++) {
          const a = x - j * 27,
            b = y + 5 * sin(u * 4 + j);
          dot(a, b, 13, ink, 7);
          dot(a, b + 2, 8, white, 4);
          dot(a + 9, b - 6, 6, ink);
          box(a + 11, b - 9, 2, 2, white);
          box(a + 14, b - 5, 5, 3, gold);
          wave(a - 10, b);
        }
        break;
      }
      case "plow": {
        for (let j = 0; j < 3; j++) box(x, y - 14 + j * 11, w, 4, "#ffffffbb");
        solid(x - 26, y - 25, 48, 20, gold);
        solid(x - 19, y - 46, 24, 24, red);
        solid(x - 14, y - 42, 17, 15, water);
        box(x - 10, y - 53, 9, 6, sin(u * 11) > 0 ? gold : red);
        for (let s of [-15, 15]) orb(x + s, y - 4, 9, ink);
        line(x + 24, y - 15, x + 35, y + 5, red, 6);
        for (let j = 0; j < 40; j++) {
          const f = (u * 1.8 + j * 0.07) % 1;
          box(x + 30 + 40 * f, y - 60 * sin(f * PI) + (j % 8), 4, 4, white);
        }
        break;
      }
      case "curl": {
        const a = lerp(
          X,
          Z + (alt === 0 ? 0 : turn * w),
          1 - (1 - E(2, 12)) ** 2,
        );
        for (let j = 3; j > 0; j--)
          dot(Z, y, 10 * j, j % 2 ? red : white, 4 * j);
        person(3, X - 22, y, 1, 0, "reach");
        for (let s of [-1, 1]) {
          person(s + 2, a + 26, y + s * 14, -1, u * 9, "hold");
          line(a + 20, y + s * 14 - 17, a + 10, y + 6 * sin(14 * u), wood, 3);
          box(a + 6, y + 6 * sin(14 * u), 14, 4, gold);
        }
        solid(a - 9, y - 5, 18, 7, "#718bb0");
        box(a - 4, y - 10, 9, 5, red);
        break;
      }
      case "fir": {
        box(0, 0, w, h, "#10143588");
        const k = E(0.3, 4);
        c.save();
        c.translate(m, y);
        c.scale(k, k);
        solid(-5, -19, 10, 19, wood);
        for (let tier = 0; tier < 3; tier++) {
          for (let j = 0; j < 16; j++) {
            const r = (j + 1) * (2.1 - tier * 0.34),
              z = -48 - tier * 18 + j * 2;
            box(-r - 2, z, 2 * r + 4, 4, ink);
            box(-r, z, 2 * r, 3, j < 5 ? mint : j < 13 ? "#238766" : "#145946");
          }
        }
        for (const a of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4])
          line(
            -7 * cos(a),
            -83 - 7 * sin(a),
            7 * cos(a),
            -83 + 7 * sin(a),
            gold,
            3,
          );
        c.restore();
        for (let j = 0; j < 23; j++) {
          if (u > 3 + j * 0.18)
            dot(
              m + sin(j * 2.4 + 1) * (6 + j * 0.73),
              y - 72 + j * 2,
              2 + (sin(u * 6 + j) > 0 ? 1 : 0),
              colors[j % 6],
            );
        }
        for (let i of [-1, 1])
          person(i + 2, m + i * 56, y, -i, 0, "reach", abs(sin(u * 4)) * 6);
        sparks();
        break;
      }
      case "ducks": {
        for (let j = 0; j < 7; j++) {
          const a = x - j * 21 - (j === 6 ? 55 * P(3, 6, 8, 11) : 0),
            b = y + 9 * sin(a * 0.03) - abs(sin(u * 8 + j)) * 3,
            k = j ? 0.68 : 1;
          dot(a, b, 11 * k, ink, 8 * k);
          dot(a, b, 9 * k, j ? gold : wood, 6 * k);
          dot(a + 8 * k, b - 9 * k, 7 * k, j ? gold : "#138b71");
          box(a + 11 * k, b - 11 * k, 2, 2, ink);
          box(a + 12 * k, b - 7 * k, 6, 3, "#f88039");
          dot(a - 2, b, 5 * k, white, 3 * k);
        }
        break;
      }
      case "mower": {
        box(max(0, x - 190), y - 6, min(190, max(0, x)), 15, "#75bc52");
        for (let i = 0; i < 60; i++)
          box(x - i * 3, y + 5 * sin(i * 7), 2, -i * 0.18, "#478f4a");
        person(6, x - 27, y, 1, u * 7, "bike");
        line(x - 20, y - 16, x, y);
        solid(x - 7, y - 10, 27, 10, red);
        for (let i of [-4, 16]) dot(x + i, y, 5, ink);
        for (let i = 0; i < 22; i++) {
          let f = (i * 0.27 + u * 2) % 1;
          box(
            x + 15 - f * 48,
            y - 29 * sin(PI * f),
            4,
            3,
            i % 2 ? mint : "#bfe54a",
          );
        }
        break;
      }
      case "butterfly": {
        const a = walk(m),
          b = y - 38 + 10 * sin(3 * u),
          f = E(7, 10);
        person(2, a, y, 1, u * 6, "reach");
        line(a + 8, y - 18, a + 25, b);
        dot(a + 27, b, 12, "#e7fcffaa", 9);
        for (let j = 0; j < 5; j++) {
          const k = j === 0 ? 1 - f : 1,
            A = a + k * (48 + 40 * sin(2 * u + j * 7)),
            B = y - 47 + k * 20 * cos(3 * u + j);
          for (let s of [-1, 1])
            dot(
              A + 4 * s,
              B,
              3 + 2 * sin(17 * u + j),
              colors[(j + alt) % 6],
              5,
            );
          box(A, B - 3, 2, 8, ink);
        }
        break;
      }
      case "sapling":
      case "sakura": {
        const bloom = name === "sakura",
          k = bloom ? 1 : E(2, 9);
        if (bloom && v.previous?.name === "sapling") tree(m, y, 1, false);
        tree(m, y, k, bloom);
        for (let i of [-1, 1]) {
          person(i + 2, walk(m + 44 * i, i), y + 5, -i, u * 5, "hold");
          if (!bloom) {
            solid(m + 32 * i - 6, y - 19, 12, 10, blue);
            for (let j = 0; j < 8; j++) {
              const f = (u + j / 8) % 1;
              box(m + i * (26 - 22 * f), y - 15 + 14 * f * f, 3, 3, water);
            }
          }
        }
        if (bloom)
          for (let i = 0; i < 75; i++) {
            const f = (u * 0.26 + i * 0.17) % 1;
            box(
              m + 30 * sin(i) + f * w * 0.38 + 12 * cos(i + u * 4),
              y - 68 + f * 72,
              4,
              3,
              i % 2 ? pink : white,
            );
          }
        break;
      }
      case "bees": {
        const a = lerp(walk(m - 26), -50, E(4.5, 10));
        tree(m, y, 1);
        orb(m - 20, y - 28, 10, gold);
        dot(m - 20, y - 26, 3, ink);
        person(4, a, y, u < 4 ? 1 : -1, u * 12, "reach", 14 * A(3, 4));
        for (let j = 0; j < 24; j++) {
          const f = E(4, 6 + j * 0.11);
          const b = lerp(m - 20, a + 42, f) + 23 * sin(j * 5 + u * 7),
            z = y - 28 + 17 * cos(j * 2 + u * 6);
          box(b, z, 6, 4, ink);
          box(b + 2, z, 2, 4, gold);
          box(b, z - 3, 4, 2, white);
        }
        break;
      }
      case "splash": {
        dot(m, y, 63, "#59b0d7", 11);
        dot(m, y, 50, water, 7);
        person(4, m + 48, y, -1, 0, "walk", 11 * A(7, 8));
        person(3, x, y, 1, u * 6, "walk", 35 * A(5.5, 7.5));
        for (let i = 0; i < 46; i++) {
          const f = clamp((u - 7.5) / 1.2);
          if (f > 0 && f < 1)
            box(
              m + (i % 2 ? 1 : -1) * f * (42 + i),
              y - sin(PI * f) * (18 + i),
              4,
              5,
              i % 2 ? blue : white,
            );
        }
        break;
      }
      case "picnic": {
        for (let i = 0; i < 11; i++)
          for (let j = 0; j < 3; j++)
            box(m - 44 + i * 8, y + j * 6, 8, 6, (i + j) % 2 ? red : white);
        for (let i of [-1, 1]) person(i + 1, m + i * 56, y, -i, 0, "cup");
        for (let j = 0; j < 9; j++) {
          const a = m - 36 + j * 9 + E(3 + j * 0.69, 8 + j * 0.69) * m,
            b = y + (j % 3) * 5;
          dot(a, b, 4, colors[j % 5]);
          for (let i = 0; i < 3; i++)
            box(a + i * 4 - 4, b + 4 + sin(u * 14 + i), 3, 3, ink);
        }
        break;
      }
      case "jetski":
      case "banana": {
        const tow = name === "banana",
          a = lerp(-60, w + 310, u / 15),
          b = h * 0.44 + 11 * sin(u * 3),
          hop = 21 * A(6, 7.2);
        wave(a, b);
        person(3, a, b - 5, 1, 0, "bike", hop, 0.8);
        solid(a - 20, b - hop - 9, 43, 9, red);
        line(a + 20, b - hop - 4, a + 28, b - hop - 11, red, 5);
        if (tow) {
          const f = E(7, 8.6),
            z = h * 0.45 + 8 * sin(u * 3 - 2);
          line(a - 21, b - hop, a - 68, z, white);
          solid(a - 184, z - 6, 116, 9, gold);
          wave(a - 181, z);
          for (let i = 0; i < 4; i++) {
            const q = a - 170 + i * 27 + f * (i - 2) * 33;
            person(
              i,
              q,
              z - 6 + f * 18,
              1,
              0,
              "reach",
              A(7, 8.6) * (23 + 9 * i),
              0.73,
              f * 11,
            );
            burst(q, z, (u - 8.5) * 1.6, water);
          }
        }
        break;
      }
      case "shark": {
        const a = lerp(-35, m, E(0, 8)),
          b = h * 0.49;
        for (let j = -1; j < 2; j++)
          person(
            j + 2,
            m + 54 * j + (m + 99) * (j > 0 ? 1 : -1) * E(4, 9),
            b + 32 * E(4, 6),
            j > 0 ? 1 : -1,
            u * 12,
            "reach",
            17 * A(4, 5),
            0.85,
            13 * (1 - E(4, 6)),
          );
        const k = E(8, 10);
        if (k) person(alt + 2, a, b, 1, 0, "reach", 0, k);
        if (alt === 1) burst(a, b, (u - 10) * 0.65, water);
        for (let i = 0; i < 10; i++)
          box(a - i, b - 20 + 2 * i - 41 * k, 3 + i, 2, "#485879");
        wave(a, b);
        break;
      }
      case "crabs": {
        for (let j = 0; j < 3; j++) {
          const a = x - 36 * j,
            b = y + 8 * sin(u * 6 + j);
          for (let s of [-1, 1]) {
            line(a, b, a + s * 13, b - 6 + 4 * sin(11 * u), red, 3);
            dot(a + s * 13, b - 6 + 4 * sin(11 * u), 4, red);
            box(a + s * 4, b - 8, 3, 3, ink);
          }
          dot(a, b, 9, red, 5);
          if (!j) solid(a - 9, b - 15, 17, 5, blue);
        }
        person(2, x - 130 + 69 * E(4, 11), y, 1, u * 11, "reach");
        break;
      }
      case "dive": {
        const k = P(2, 4, 7, 10),
          b = h * 0.48;
        for (let j of [-1, 1]) {
          const a = m + j * 26;
          person(4 + j, a, b, -j, 0, "hold", -34 * k, 0.82, 8 + k * 11);
          for (let i = 0; i < 6; i++)
            dot(a + 9 * sin(i + u), b - ((i * 6 + u * 20) % 32), 2, water);
        }
        if (u > 7) {
          solid(m - 14, b - 18 + 17 * k, 28, 18, wood);
          box(m - 2, b - 15 + 17 * k, 5, 7, gold);
          if (u > 10)
            burst(m, b - 17, (u - 10) / 2, [gold, mint, white][alt], 32);
        }
        break;
      }
      case "lifeguard": {
        const a = lerp(Z, X + 30, E(6, 11)),
          b = h * 0.47,
          q = E(3, 5);
        person(0, X, y, 1, u * 3, "hold");
        person(
          4,
          a,
          b + (y - b) * E(6, 11),
          -1,
          0,
          "reach",
          4 * sin(u * 6),
          1,
          15 * (1 - E(6, 11)),
        );
        const r = lerp(X + 12, a, q),
          s = lerp(y - 18, b - 10, q) - 30 * A(3, 5) + (y - b) * E(6, 11);
        line(X + 8, y - 17, r, s, white);
        dot(r, s, 15, red, 6);
        dot(r, s, 9, white, 3);
        break;
      }
      case "squirt": {
        for (let j of [-1, 1]) {
          const a = m + j * w * 0.29;
          umbrella(a, y - 46, j === 1 ? red : blue);
          person(j + 2, a - j * 21, y, -j, 0, "reach");
          solid(a - j * 34 - 7, y - 20, 14, 7, gold);
          for (let i = 0; i < 32; i++) {
            const k = (u * 1.1 + i * 0.014 + j * 0.34) % 1;
            box(
              a - j * (42 + k * (w * 0.58 - 65)),
              y - 17 - 19 * sin(PI * k) + 5 * sin(u * 6 + j),
              4,
              3,
              water,
            );
          }
        }
        break;
      }
      case "beachparty":
      case "festival": {
        box(0, 0, w, h, "#17113888");
        for (let i = 0; i < w; i += 4) {
          let b = 9 + 11 * sin(i * 0.021);
          box(i, b, 5, 2, ink);
          if (i % 20 === 0) dot(i, b + 4, 3, colors[floor(i / 20) % 6]);
        }
        if (name === "festival") sparks();
        else {
          line(m - 15, y, m + 12, y - 8, wood, 5);
          for (let j = 0; j < 17; j++)
            dot(
              m + 8 * cos(j),
              y - 6 - ((u * 30 + j * 4) % 22),
              4,
              j % 2 ? gold : red,
            );
        }
        for (let i = -3; i <= 3; i++)
          if (i)
            person(
              i + 3,
              m + i * min(w * 0.13, 48),
              y + 6 * sin(i),
              -Math.sign(i),
              u * 8,
              "reach",
              10 * abs(sin(4 * u + i)),
            );
        break;
      }
      case "mushroom": {
        for (let i = 0; i < 7; i++) {
          const a = (w * (i + 1)) / 8,
            b = y + 9 * sin(i),
            k = i === 3 ? 1 + 2 * E(4, 7) : 1 - E(5 + i * 0.62, 6 + i * 0.62);
          box(a - 3 * k, b - 9 * k, 6 * k, 9 * k, white);
          dot(a, b - 10 * k, 7 * k, red, 4 * k);
          for (let j of [-3, 2])
            box(a + j * k, b - 12 * k, k * 2, k * 2, white);
        }
        for (let s of [-1, 1]) {
          const a = walk(m + s * 50, s);
          person(s + 3, a, y + 12, -s, u * 6, "hold", 16 * A(6, 7));
          solid(a - 9 * s - 8, y - 6, 16, 10, wood);
        }
        break;
      }
      case "gale": {
        for (let i = 0; i < 3; i++) {
          const a = X + i * 65,
            b = y + (i % 2) * 10;
          person(i, a, b, -1, u * 7, "hold");
          const f = E(3 + i, 7 + i);
          if (i === 2) cap(a + f * m, b - 41 - 34 * sin(f * PI), gold);
          else {
            c.save();
            c.translate(a + 22 * f, b - 46);
            c.rotate(-f * PI);
            umbrella(0, 0, i ? red : blue);
            c.restore();
          }
        }
        for (let i = 0; i < 52; i++)
          box(
            (u * 260 + i * 72) % w,
            (h * (i % 13)) / 13 + 8 * sin(i + u * 7),
            7,
            3,
            i % 2 ? gold : red,
          );
        break;
      }
      case "apples": {
        const shake = P(2, 3, 7, 9) * sin(20 * u) * 4;
        tree(m + shake, y, 1);
        person(6, m - 15, y, 1, u * 5, "reach");
        for (let s of [-1, 1]) {
          const a = m + s * 56 + sin(u * 4) * 7;
          person(s + 2, a, y, -s, 0, "hold");
          solid(a - 13, y - 17, 26, 12, wood);
        }
        for (let j = 0; j < 12; j++) {
          const f = E(2 + j * 0.64, 3.3 + j * 0.64),
            s = j % 2 ? 1 : -1;
          orb(
            m + (s * (13 + 10 * sin(j)) + shake) * (1 - f) + f * s * 56,
            y - 53 + 12 * cos(j) + f * f * (34 - 12 * cos(j)),
            4,
            red,
          );
        }
        break;
      }
      case "hedgehogs": {
        for (let i = 0; i < 4; i++) {
          const a = lerp(-38 - i * 48, Z - i * 20, E(0, 11 + i * 0.5)),
            b = y + 4 * sin(12 * u + i);
          dot(a, b, 13, wood, 9);
          for (let j = -5; j <= 5; j++)
            line(a + j * 2, b - 4, a + j * 2 - 4, b - 14 + abs(j), ink);
          dot(a + 10, b, 6, "#efb479");
          box(a + 12, b - 3, 3, 3, ink);
          dot(a, b - 13, 6, i % 2 ? gold : red, 3);
        }
        for (let j = 0; j < 38; j++)
          dot(Z + 24 * cos(j), y - j * 0.4, 6, j % 2 ? wood : gold, 3);
        break;
      }
      case "sweep": {
        const a = lerp(X, m - 25, E(1, 7));
        person(6, a, y, 1, u * 6, "hold");
        line(a + 7, y - 23, a + 23 + 10 * sin(u * 6), y, wood, 3);
        solid(a + 16 + 10 * sin(u * 6), y - 6, 15, 7, gold);
        for (let i = 0; i < 82; i++) {
          const f = E(7 + i * 0.023, 11 + i * 0.036);
          dot(
            lerp(w * (i / 82), m + 19 * cos(i), E(1, 7)) + f * m,
            y - abs(sin(i)) * 14 - 64 * sin(PI * f),
            4,
            [red, gold, wood][i % 3],
            2,
          );
        }
        break;
      }
      case "halloween": {
        const a = lerp(m, w + 35, E(7, 12));
        ghost(a, y - 28 + 6 * sin(5 * u));
        for (let j = 0; j < 3; j++) {
          const b = walk(m - 40 - j * 34);
          person(j, b, y, 1, u * 9, "hold", 12 * A(6, 7), 0.76);
          cap(b, y - 32, ink);
          orb(b + 9, y - 12, 7, "#ff8728");
        }
        burst(m, y - 15, (u - 6) * 0.7, null);
        break;
      }
      case "birds": {
        line(0, 43, w, 43, ink);
        for (let j = 0; j < 16; j++) {
          const f = E(5 + j * 0.23, 10 + j * 0.24),
            a = lerp(w * 0.13 + w * 0.046 * j, w + 40 + abs(j - 8) * 18, f),
            b =
              lerp(-18, 37, E(j * 0.15, 2 + j * 0.15)) +
              (abs(j - 8) * 8 - 24) * f;
          dot(a, b, 6, ink, 4);
          box(a + 5, b - 1, 4, 3, gold);
          for (let s of [-1, 1])
            line(a, b, a + s * 9, b - 3 - 9 * sin(17 * u + j) * f, ink, 3);
        }
        break;
      }
      case "snowfall": {
        const k = E(3, 10);
        box(0, 0, w, h, "rgba(177,208,250," + k * 0.44 + ")");
        for (let i = 0; i < w; i += 3)
          box(i, h, 4, -k * (8 + 5 * sin(i)), white);
        for (let i = 0; i < w / 4; i++)
          box(
            (i * 71 + u * 15) % w,
            (i * 113 + 110 * u - 65 * u * k) % h,
            2 + k,
            9 - 6 * k,
            k > 0.5 ? white : water,
          );
        for (let j = 0; j < 3; j++) {
          const a = x - j * 40;
          person(j, a, y, 1, u * 6);
          box(a - 7, y - 27, 15 * k, 5, red);
          box(a - 7, y - 27, 4, k * 18, red);
        }
        break;
      }
      case "portrait": {
        person(2, m - 58, y, 1, 0, "reach");
        person(4, m + 48, y, -1, 0, "walk", 13 * A(9, 10));
        for (let j of [-1, 1])
          line(m - 22, y - 45, m - 22 + 17 * j, y, wood, 4);
        solid(m - 40, y - 55, 36, 39, white);
        const k = E(2, 8);
        dot(m - 22, y - 40, 11 * k, "#f6b782");
        box(m - 34, y - 50, k * 24, 7, ink);
        box(m - 28, y - 40, k * 4, 4, ink);
        box(m - 18, y - 40, k * 4, 4, ink);
        line(m - 48, y - 20, m - 28, y - 44 + 12 * sin(u * 5), wood, 3);
        for (let j of [-1, 1])
          person(j + 2, m + j * (80 + m * (1 - E(4, 9))), y + 7, -j, u * 5);
        break;
      }
      case "thief": {
        const a = lerp(-40, m, E(0, 5)) + (m + 60) * E(5, 14),
          b = a - 100 + 95 * E(8, 12);
        person(5, m + 20, y, -1, 0, "reach");
        person(1, a, y + 6, 1, u * 13);
        person(3, b, y + 12, 1, u * 14);
        solid(u < 5 ? m + 11 : a + 8, y - 15, 13, 11, wood);
        cap(b, y - 31, blue);
        burst(a, y - 12, (u - 11.5) * 1.4, gold);
        break;
      }
      case "kiosk": {
        solid(X - 38, y - 52, 76, 52, wood);
        solid(X - 30, y - 47, 60, 30, ink);
        person(1, X, y - 9, 1, 0, "hold", 0, 0.78);
        for (let j = 0; j < 9; j++)
          solid(X - 44 + j * 10, y - 59, 10, 11, j % 2 ? white : red);
        for (let i = 0; i < 4; i++) {
          const f = E(2 + i * 2, 5 + i * 2),
            a = X + 48 + i * 33 - 33 * min(i, u / 2) + m * f;
          person(i + 2, a, y + 7, f > 0.1 ? 1 : -1, u * 6, "cup");
          if (i === alt) burst(a, y, (u - 3 - 2 * i) * 0.8, wood);
        }
        break;
      }
      case "wedding": {
        for (let j of [-1, 1]) {
          person(j + 3, m + j * 19, y, -j, 0, "hold");
          if (j < 0) {
            for (let i = 0; i < 10; i++)
              box(m - 26 - i, y - 18 + i * 2, 14 + 2 * i, 2, white);
            dot(m - 19, y - 40, 12, white, 4);
          } else cap(m + 19, y - 40, ink);
        }
        const a = m + 80 * sin(u * 0.78);
        person(1, a, y + 14, a > m ? -1 : 1, u * 9, "photo");
        for (let j = 0; j < 6; j++) {
          person(
            j,
            m + (j % 2 ? 1 : -1) * (72 + floor(j / 2) * 30),
            y - 8,
            j % 2 ? -1 : 1,
            0,
            "reach",
          );
          burst(m, y - 38, (u - 2 * j) * 0.6, pink, 25, 84);
        }
        if (u % 3 < 0.13) dot(a, y - 20, 13, white);
        break;
      }
      case "skate": {
        solid(m - 32, y - 17, 64, 7, wood);
        for (let j of [-26, 26]) box(m + j, y - 10, 4, 10, ink);
        for (let j = 0; j < 2; j++) {
          const a = x - j * 126,
            k = max(0, 1 - ((a - m) / 71) ** 2),
            q = j ? E(9, 11) : 0;
          person(j + 2, a - 65 * q, y - 6, 1, u * 5, "walk", k * 36);
          solid(a - 16, y - 6 - k * 33, 32, 4, j ? red : blue);
          for (let s of [-10, 10]) dot(a + s, y - k * 33, 3, ink);
        }
        person(0, Z + 30, y, -1, 0, "reach", 14 * A(10, 11));
        break;
      }
      case "statue": {
        solid(m - 24, y - 12, 48, 13, "#9491a3");
        const k = A(7, 8);
        c.save();
        c.filter = "grayscale(1)";
        person(6, m, y - 13, -1, 0, "reach", 24 * k);
        c.restore();
        for (let j of [-1, 1]) {
          const a = m + j * (46 + (m + 40) * (1 - E(0, 5) + E(7.5, 12)));
          person(j + 2, a, y, u < 7 ? -j : j, u * 8, "photo", 22 * A(7.3, 8.4));
        }
        break;
      }
      case "road": {
        dot(m, y, 35, ink, 9);
        for (let j of [-1, 1]) {
          const a = m + j * 36;
          person(j + 2, a, y, -j, u * 5, "hold", 12 * A(6, 7));
          cap(a, y - 35, gold);
          line(a - j * 7, y - 16, m + j * 13, y - 8 * abs(sin(u * 9)), wood, 4);
          for (let i = 0; i < 10; i++)
            box(
              m + j * 72 - 2 - i,
              y - 20 + i * 2,
              4 + 2 * i,
              2,
              i % 5 < 2 ? white : "#ff762e",
            );
        }
        for (let j = 0; j < 68; j++) {
          const f = (u + j * 0.13) % 1;
          box(
            m + f * 46 * sin(j),
            y - 75 * P(5, 6, 10, 13) * sin(PI * f),
            4,
            5,
            j % 2 ? water : white,
          );
        }
        break;
      }
    }
    // Resolve the last action without changing the persistent landscape.
    if (u > 9 && alt !== 0) {
      const f = E(9.2, 13.7),
        g = A(10, 12.4);
      if (name === "splash" || name === "squirt" || name === "lifeguard") {
        const a = alt === 1 ? X : Z;
        burst(a, y - 7, (u - 10.6) / 1.4, water, 32, 63);
        person(6, a, y + 3, alt === 1 ? 1 : -1, 0, "reach", g * 22);
      }
      if (
        name === "ducks" ||
        name === "butterfly" ||
        name === "sakura" ||
        name === "picnic"
      ) {
        const a = lerp(alt === 1 ? -18 : w + 18, m, f),
          b = y - 24 - 28 * g;
        for (let i of [-1, 1])
          dot(a + i * 4, b, 3, alt === 1 ? pink : gold, 5 + 2 * sin(15 * u));
        line(a, b - 3, a, b + 4);
      }
      if (name === "snowfight" || name === "penguins" || name === "plow") {
        const a = lerp(alt === 1 ? X : Z, m, f);
        orb(a, y - 17 - 44 * g, 4 + 8 * f, white);
        burst(a, y - 15, (u - 12.4) * 1.3, white);
      }
      if (
        ["gale", "sweep", "apples", "hedgehogs", "birds", "snowfall"].includes(
          name,
        )
      ) {
        for (let i = 0; i < 20; i++)
          dot(
            w * (alt === 1 ? f : 1 - f) + 31 * cos(i * 2),
            y - i * 3 + 12 * sin(u * 6 + i),
            4,
            name === "snowfall" ? white : i % 2 ? gold : red,
            2,
          );
      }
      if (
        ["statue", "wedding", "portrait", "festival", "halloween"].includes(
          name,
        )
      ) {
        for (let j = 0; j < 3; j++)
          burst(
            m + (j - 1) * 52,
            36,
            (u - 10 - j * 0.75) / 1.45,
            alt === 1 ? pink : gold,
          );
      }
    }
    if (rare) {
      const f = E(7, 11),
        a = w * f,
        b = 13 + 35 * f;
      for (let j = 0; j < 14; j++)
        box(a - j * 5, b - j, 4, 3, j % 2 ? white : gold);
      burst(a, b, (u - 10.1) * 0.86, gold, 52, 90);
    }
  }
  return (t, p, name, clock, breeze, v) => {
    if (!v) return;
    c.save();
    c.resetTransform();
    c.globalCompositeOperation = "source-over";
    c.imageSmoothingEnabled = false;
    // Props remain at their world coordinates while the next group arrives.
    const last = v.previous;
    if (last && v.age < 6) {
      c.save();
      c.globalAlpha = smooth(v.age / 1.25) * (1 - smooth(v.age / 6));
      if (last.name === "snowman" && last.ending === 0) {
        for (let i = 0; i < 3; i++)
          orb(m, h * 0.8 - 13 - i * 20, 15 - i * 3, white);
        cap(m, h * 0.8 - 62, ink);
        box(m + 4, h * 0.8 - 54, 10, 3, "#ff7b32");
      }
      if (last.name === "sapling" && name !== "sakura") tree(m, h * 0.8, 1);
      if (
        last.name === "sakura" ||
        last.name === "sweep" ||
        last.name === "wedding"
      ) {
        for (let i = 0; i < 36; i++)
          box(
            m + sin(i * 4) * w * 0.36,
            h * 0.85 + 9 * cos(i),
            4,
            2,
            last.name === "sweep" ? gold : pink,
          );
      }
      if (last.name === "crack")
        for (let j = 0; j < 6; j++)
          line(
            m,
            h * 0.8,
            m + 21 * sin(j * 4),
            h * 0.8 + 8 * cos(j * 4),
            "#528cb3",
          );
      if (last.name === "crabs") solid(w * 0.84, h * 0.84, 17, 5, blue);
      c.restore();
    }
    for (const g of casts(name, clock, v)) {
      if (!Object.hasOwn(additions[theme], g.name)) continue;
      const span = theme === "plaza" ? 12.46 : 15;
      c.save();
      c.globalAlpha =
        smooth((p - 0.45) / 0.55) *
        smooth(g.u / 1.1) *
        smooth((span - g.u) / 1.2);
      const event = g.u === v.age ? v : v.previous;
      if (
        theme === "plaza" &&
        ["road", "statue", "portrait", "wedding"].includes(g.name)
      )
        c.translate((event.ending === 1 ? -1 : 1) * w * 0.21, 0);
      paint(g.name, (g.u * 15) / span, event);
      c.restore();
    }
    c.restore();
  };
}
