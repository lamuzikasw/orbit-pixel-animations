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
  function cap(a, b, col) {
    solid(a - 7, b - 9, 14, 9, col);
    solid(a - 12, b, 24, 3, col);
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
      arm = mode === "reach" ? 1 : 0,
      lean = 0,
      bank = 0,
    ) {
      // The exact sprite used for rendering also supplies the projected attachment points.
      const stride = run ? 7 : 0;
      const idle = run ? 0 : sin(u * 2.7 + id) * 0.047;
      const sprite = actor(
        id,
        dir * 1.35,
        run,
        lean + idle,
        mode + ":12:" + stride + ":" + round(clamp(lift / 22) * 8) + ":props",
        arm,
        bank,
      );
      const ox = round(x - 30 * size),
        oy = round(y - 48 * size - lift),
        side = round(62 * size);
      if (x >= -55 && x <= w + 55) {
        dot(x, y, 13 * size * (1 - 0.35 * clamp(lift / 36)), "#27224058", 3);
        c.save();
        if (cut) {
          c.beginPath();
          c.rect(x - 44, 0, 88, y - cut);
          c.clip();
        }
        c.drawImage(sprite, ox, oy, side, side);
        c.restore();
      }
      const joints = actor.grips.get(sprite);
      const pos = ([a, b]) => [ox + (a * side) / 62, oy + (b * side) / 62];
      return {
        hand: pos(joints.wrist),
        head: pos(joints.visor),
        foot: pos(joints.boot),
      };
    }
    const arc = (f) => 4 * clamp(f) * (1 - clamp(f));
    function rope(a, b, slack, col = wood) {
      let prev = a;
      for (let j = 1; j <= 12; j++) {
        const f = j / 12,
          next = [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + slack * arc(f)];
        line(...prev, ...next, col, 2);
        prev = next;
      }
    }
    function around([a, b], angle, fn) {
      c.save();
      c.translate(round(a), round(b));
      c.rotate(angle);
      fn();
      c.restore();
    }
    function startle(at) {
      return 12 * arc((u - at) / 0.56) - 2 * A(at + 0.56, at + 0.8);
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
        const hands = {};
        for (const side of [-1, 1]) {
          const a = m + side * w * 0.31,
            first = side === -d ? 1 : 2.38;
          const phase = ((u - first + 0.85 + 2.76) % 2.76) - 0.85,
            incoming = (u - first + 0.08 + 2.76) % 2.76;
          const wind =
            smooth((phase + 0.8) / 0.55) * (1 - smooth((phase + 0.25) / 0.25));
          const recoil = arc(incoming / 0.45),
            lean = 0.35 * recoil;
          hands[side] = person(
            side + 1,
            a + side * recoil * 4,
            y,
            -side,
            0,
            "throw",
            0,
            1,
            0,
            wind,
            lean,
          ).hand;
          if (phase < 0) orb(...hands[side], 4, white);
          person(
            side + 3,
            a + side * 38,
            y + 7,
            -side,
            0,
            "hold",
            0,
            1,
            0,
            0,
            0.32 * recoil,
          );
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
            side = j % 2 ? d : -d,
            [a, b] = hands[side],
            dest = m - side * w * 0.31;
          if (k >= 0 && k < 1)
            orb(lerp(a, dest, k), lerp(b, y - 23, k) - 46 * arc(k), 4, white);
          burst(dest, y - 23, (k - 1) * 2, white);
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
            u < 5 ? u * 7 : 0,
            "signal",
            13 * A(10, 11),
            1,
            0,
            E(8.7, 10),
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
        const a = lerp(-38, w + 50, E(0, 14)),
          b = y + 10 * sin(u * 1.7) * E(4, 6);
        const release = E(3.9, 5.6),
          runner = lerp(a - 32, w * 0.22, release) + m * 0.2 * E(9, 14);
        const hand = person(
          2,
          runner,
          y,
          1,
          u < 5.6 || u > 9 ? runner * 0.27 : 0,
          "carry",
          0,
          1,
          0,
          0,
          0.32 * (1 - release),
        ).hand;
        person(
          3,
          a,
          b - 5,
          1,
          0,
          "bike",
          (alt === 2 ? 27 : 9) * A(8, 9),
          0.8,
          0,
          0,
          0,
          0.15 * sin(u * 1.7) * release,
        );
        solid(a - 20, b - 6, 40, 6, red);
        line(a - 20, b + 3, a + 19, b + 3);
        line(a + 19, b + 3, a + 24, b - 4);
        line(
          a - 18,
          b - 4,
          lerp(hand[0], a - 21, release),
          lerp(hand[1], b - 19, release),
          red,
          3,
        );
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

        const caught = person(
          3,
          a,
          y,
          -1,
          0,
          "signal",
          -17 * drop,
          1,
          drop * 2,
          0.88,
        ).hand;
        const pull = E(6.7, 9.3);
        const tug = person(
          1,
          X - 20 - 24 * pull,
          y,
          1,
          0,
          "carry",
          0,
          1,
          0,
          0.7,
          -0.2 * pull,
        ).hand;
        const helper = person(
          2,
          X - 54 - 24 * pull,
          y + 5,
          1,
          0,
          "reach",
          0,
          1,
          0,
          1,
          -0.18 * pull,
        ).hand;
        if (u > 4) {
          const f = clamp((u - 4) / 1.45),
            tip = [
              lerp(tug[0], caught[0], f),
              lerp(tug[1], caught[1], f) - 32 * arc(f),
            ];
          rope(helper, tug, 4);
          rope(tug, tip, (1 - E(5.45, 6.7)) * 7 * f);
          dot(...tip, 5, gold, 4);
          dot(...tip, 3, wood, 2);
        }
        burst(m, y, (u - 3.4) * 1.5, water);
        break;
      }
      case "penguins": {
        for (let i = 0; i < 3; i++) {
          const a = w * (0.3 + i * 0.2);
          const pass =
            smooth((x - a + 90) / 73) * (1 - smooth((x - a - 119) / 62));
          person(
            i,
            a + 10 * pass,
            y - pass * 25,
            -1,
            pass > 0 && pass < 1 ? pass * 7 : 0,
            "signal",
            A(2, 3) * 2,
            1,
            0,
            pass,
          );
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
        for (let i = 0; i < w; i += 4) {
          const edge = y + 3 * sin(i * 0.16);
          if (i > x + 30) {
            box(i, edge - 7, 4, 12 + 3 * cos(i), white);
            box(i, edge + 3, 4, 4, water);
          } else box(i, y - 9, 4, 19, "#71c9ef33");
        }
        solid(x - 26, y - 25, 48, 20, gold);
        solid(x - 19, y - 46, 24, 24, red);
        solid(x - 14, y - 42, 17, 15, water);
        box(x - 10, y - 53, 9, 6, sin(u * 11) > 0 ? gold : red);
        for (let s of [-15, 15]) orb(x + s, y - 4, 9, ink);
        line(x + 24, y - 15, x + 35, y + 5, red, 6);
        for (let j = 0; j < 36 + 8 * sin(x * 0.16); j++) {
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

        person(
          3,
          X - 22,
          y,
          1,
          0,
          "reach",
          0,
          1,
          0,
          1 - E(2, 3),
          0.4 * (1 - E(2, 3)),
        );
        const pace = E(2, 3) * (1 - E(8, 11));
        for (let side of [-1, 1]) {
          const { hand } = person(
            side + 2,
            a + 26 + side * 6,
            y + side * 12,
            -1,
            pace > 0.04 ? a * 0.32 : 0,
            "hold",
            0,
            1,
            0,
            0,
            0.23 * pace,
          );
          const end = y + pace * 6 * sin(u * 14) + side * 3;
          line(...hand, a + 10, end, wood, 3);
          box(a + 5, end, 14, 4, gold);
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
        for (let i of [-1, 1]) {
          const reach = P(3, 4, 7, 9),
            hand = person(
              i + 2,
              m + i * (42 - 11 * reach),
              y,
              -i,
              0,
              "signal",
              6 * A(8, 9),
              1,
              0,
              0.45 + 0.46 * sin(u * 2 + i),
            ).hand;
          if (u < 8)
            rope(
              hand,
              [m + i * 18, y - 25 - 10 * reach],
              3,
              i === 1 ? gold : wood,
            );
        }
        sparks();
        break;
      }
      case "ducks": {
        for (let j = 0; j < 7; j++) {
          const wait = P(5, 7.2, 8.2, 10.4),
            a =
              x +
              E(10, 15) * 75 -
              j * 21 -
              wait * min(42, w / 15) -
              (j === 6 ? 55 * P(3, 6, 7, 10) : 0),
            b = y + 9 * sin(a * 0.03) - abs(sin(u * 8 + j)) * 3,
            k = j ? 0.68 : 1;
          dot(a, b, 11 * k, ink, 8 * k);
          dot(a, b, 9 * k, j ? gold : wood, 6 * k);
          const face = j ? 1 : 1 - 2 * P(6.3, 7, 8.1, 8.8);
          dot(a + face * 8 * k, b - 9 * k, 7 * k, j ? gold : "#138b71");
          box(a + face * 11 * k, b - 11 * k, 2, 2, ink);
          box(a + face * 12 * k, b - 7 * k, 6, 3, "#f88039");
          dot(a - 2, b, 5 * k, white, 3 * k);
        }
        break;
      }
      case "mower": {
        for (let j = 0; j < min(w, x); j += 3) {
          const f = smooth((x - j) / (160 + 38 * cos(j * 29))),
            b = y + 5 * sin(j * 4);
          box(j, b - 5, 3, 10, "rgba(121,188,74," + 0.57 * (1 - f) + ")");
          box(j, b + 2, 2, -(1 + f * (7 + 3 * sin(j))), "#40804b");
        }
        const mower = person(6, x - 27, y, 1, x * 0.26, "carry").hand;
        line(...mower, x, y, ink, 3);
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
          b = y - 38 + 10 * sin(3 * u) * (1 - E(7, 9)) + 28 * E(7, 10),
          f = E(7, 10);
        const raised = person(
          2,
          a,
          y,
          1,
          u < 3.8 || u > 10 ? a * 0.28 : 0,
          "signal",
          0,
          1,
          0,
          0.7 * (1 - f),
          -0.12 * f,
        );
        line(...raised.hand, a + 25, b);
        dot(a + 27, b, 12, "#e7fcffaa", 9);
        for (let j = 0; j < 5; j++) {
          const k = j === 0 ? 1 - f : 1,
            A = a + k * (48 + 40 * sin(2 * u + j * 7)),
            B = raised.head[1] - 4 + k * 20 * cos(3 * u + j);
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

        for (const i of [-1, 1]) {
          const a = walk(m + 44 * i, i),
            reach = P(3.9, 4.7, 8.8, 9.8);
          const { hand } = person(
            i + 2,
            a,
            y + 5,
            -i * (1 - 2 * E(9.7, 10.4)),
            u < 3.8 || u > 10 ? a * 0.25 : 0,
            bloom ? "signal" : "carry",
            0,
            1,
            0,
            reach,
          );
          if (!bloom) {
            around(hand, -i * reach * 0.63, () => {
              solid(-6, 0, 12, 10, blue);
              line(-4 * i, 4, -14 * i, 1, blue, 4);
            });
            const spout = [hand[0] - i * 12, hand[1] + 8];
            for (let j = 0; j < 8 && reach > 0.55; j++) {
              const f = (u * 1.6 + j / 8) % 1;
              box(
                lerp(spout[0], m + 6 * i, f),
                lerp(spout[1], y, f * f),
                3,
                3,
                water,
              );
            }
          } else if (i > 0 && u > 4)
            dot(hand[0] - 2, hand[1] - 3 - 40 * (1 - E(4, 6)), 3, pink, 2);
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
        person(4, a, y, 1 - 2 * E(3.92, 4.45), a * 0.26, "reach", 14 * A(3, 4));
        for (let j = 0; j < 24; j++) {
          const f = E(4, 6 + j * 0.11);
          const b =
              lerp(m - 20, lerp(a + 42, m - 20, E(9 + j * 0.03, 14)), f) +
              23 * sin(j * 5 + u * 7),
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
        person(
          4,
          m + 48 + 20 * E(8.1, 8.9),
          y - 9,
          -1,
          0,
          "signal",
          startle(8.19),
          1,
          0,
          P(8.1, 8.3, 9.1, 9.7),
        );
        person(
          3,
          x,
          y,
          1,
          x * 0.28,
          "walk",
          35 * arc((u - 5.5) / 2),
          1,
          0,
          0,
          0.22 * A(7.5, 8),
        );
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
          const take = 3 + j * 0.69;
          dot(
            a,
            b - 4 * E(take - 0.4, take) + sin(9 * u + j) * E(take, take + 0.4),
            4,
            colors[j % 5],
          );
          for (let i = 0; i < 3; i++)
            box(
              a + i * 4 - 4 - 55 * (1 - E(take - 2, take - 0.3)),
              b + 2 + sin(u * 14 + i),
              3,
              3,
              ink,
            );
        }
        break;
      }
      case "jetski": {
        const flip = E(6.7, 8.3),
          a = lerp(-38, w - 68, E(0, 7.5)) - (w - 20) * E(7.5, 15),
          b = h * 0.44 + 7 * sin(2 * u) + 17 * flip;
        const hop = 20 * arc((u - 4) / 1.1) + 16 * arc((u - 10.4) / 1.2);
        person(
          3,
          a,
          b - 5,
          1 - 2 * flip,
          0,
          "bike",
          hop,
          0.8,
          0,
          0.2,
          0.3 * A(6.7, 8.3),
        );
        around([a, b - hop], -0.17 * cos(2 * u) + 0.25 * A(6.7, 8.3), () => {
          c.scale(1 - 2 * flip, 1);
          solid(-20, -9, 43, 9, red);
          line(20, -4, 28, -11, red, 5);
        });
        for (let i = 0; i < 20; i++) {
          const f = (i / 20 + u * 2) % 1;
          dot(
            a - (1 - 2 * flip) * (20 + 38 * f),
            b + sin(i * 3) * 6 * f,
            3 * (1 - f),
            white,
          );
        }
        for (const at of [5.1, 11.6])
          burst(a, b, (u - at) * 1.5, water, 16, 30);

        break;
      }
      case "banana": {
        const speed = (w + 320) / 15,
          a = -50 + speed * u,
          b = h * 0.39 + 6 * sin(3 * u),
          z = h * 0.45 + 6 * sin(3 * u - 2);
        person(3, a, b - 5, 1, 0, "bike", 0, 0.8);
        solid(a - 20, b - 9, 43, 9, red);
        line(a + 20, b - 4, a + 28, b - 11, red, 5);
        wave(a, b);
        rope([a - 21, b], [a - 68, z], 3, white);
        solid(a - 184, z - 6, 116, 9, gold);
        wave(a - 181, z);
        for (let i = 0; i < 4; i++) {
          const at = 6.6 + i * 0.12,
            age = max(0, u - at),
            flight = 0.93 + 0.14 * i,
            f = clamp(age / flight);
          const initial = -50 + speed * at - 170 + i * 27,
            drift = speed * 0.54 + (i - 1.5) * 9;
          const travel =
            drift *
            (min(age, flight) +
              (1 - Math.exp(-3.2 * max(0, age - flight))) / 3.2);
          const q = age ? initial + travel : a - 170 + i * 27;
          const level = h * 0.45 + 6 * sin(3 * at - 2) - 6;
          const landing = h * 0.43 + (i % 2 ? 13 : 0),
            Y = age
              ? lerp(level, landing, f * f) +
                1.5 * sin(5 * age) * E(at + flight, at + flight + 0.5)
              : z - 6;
          person(
            i,
            q,
            Y,
            1,
            0,
            "signal",
            arc(f) * (18 + 4 * i),
            0.73,
            10 * smooth((f - 0.84) / 0.16),
            0.4 + 0.5 * arc(f),
          );
          burst(initial + drift * flight, landing, (age - flight) * 1.5, water);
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

        const k = E(8, 10),
          surface = b + 2 * sin(4 * u);
        c.save();
        c.beginPath();
        c.rect(0, 0, w, surface);
        c.clip();
        const { head } = person(
          alt + 2,
          a,
          surface + 39 - 23 * k,
          1,
          0,
          "signal",
          0,
          1,
          0,
          k,
        );
        for (let i = 0; i < 10; i++)
          box(head[0] - i, head[1] - 19 + i * 2, 3 + i, 2, "#485879");
        c.restore();
        burst(a, b, (u - 8.6) * 1.2, water);
        wave(a, b);
        break;
      }
      case "crabs": {
        const shoe = X,
          lead = lerp(-30, shoe - 13, E(0, 4)) + (w - shoe + 90) * E(4, 14);
        for (let j = 2; j >= 0; j--) {
          const a = lead - j * 40,
            b = y + 5 * sin(6 * u + j);
          for (let i of [-1, 1]) {
            const claw = b - 6 + 3 * sin(11 * u);
            line(a, b, a + i * 13, claw, red, 3);
            dot(a + i * 13, claw, 4, red);
            box(a + i * 4, b - 8, 3, 3, ink);
            if (j === 0 && i === 1)
              solid(
                lerp(shoe, a + 13, E(3.9, 4.2)) - 7,
                lerp(y, claw - 5, E(3.9, 4.2)),
                15,
                5,
                blue,
              );
          }
          dot(a, b, 9, red, 5);
        }
        const owner = X - 58 + (w - X + 98) * E(5.3, 15);
        person(
          2,
          owner,
          y - 14,
          1,
          u > 5.3 ? owner * 0.3 : 0,
          "signal",
          startle(4.5),
          1,
          0,
          E(4.5, 5),
        );

        break;
      }
      case "dive": {
        const k = P(2, 4, 7, 10),
          b = h * 0.48,
          grips = [];
        for (const j of [-1, 1]) {
          const a = m + j * (43 - 18 * E(3, 6.8)),
            { hand } = person(
              4 + j,
              a,
              b,
              -j,
              0,
              "carry",
              -32 * k,
              0.82,
              8 + k * 11,
            );
          grips.push(hand);
          for (let i = 0; i < 6; i++)
            dot(a + 9 * sin(i + u), b - ((i * 6 + u * 20) % 32), 2, water);
        }
        if (u > 6.8) {
          const top = (grips[0][1] + grips[1][1]) / 2 + 2;
          c.save();
          c.beginPath();
          c.rect(0, 0, w, b - 3);
          c.clip();
          for (let j = 0; j < 2; j++)
            line(...grips[j], m + (j ? 12 : -12), top + 4, gold, 3);
          solid(m - 14, top, 28, 16, wood);
          box(m - 2, top + 2, 5, 7, gold);
          c.restore();
          burst(m, top, (u - 10) / 2, [gold, mint, white][alt], 32);
        }

        break;
      }
      case "lifeguard": {
        const pull = E(6, 11),
          a = lerp(Z, X + 30, pull),
          b = h * 0.47,
          q = clamp((u - 3) / 2);
        const hand = person(
          0,
          X,
          y,
          1,
          0,
          "carry",
          0,
          1,
          0,
          A(2, 3),
          -0.22 * A(6, 11),
        ).hand;
        const Y = lerp(b, y, pull),
          r = lerp(hand[0], a, q),
          s = lerp(hand[1], Y - 14, q) - 30 * arc(q);
        rope(hand, [r - 12 * q, s], q * (1 - E(5, 6)) * 10, white);
        function rim(side) {
          for (let j = 0; j <= 22; j++) {
            let t = (j * PI) / 22;
            dot(
              r + 14 * cos(t),
              s + side * 5 * sin(t),
              2,
              j % 11 < 4 ? white : red,
            );
          }
        }
        rim(-1);
        person(
          4,
          a,
          Y,
          -1,
          0,
          "reach",
          4 * sin(6 * u) * (1 - q),
          1,
          15 * (1 - pull),
        );
        rim(1);

        break;
      }
      case "squirt": {
        for (const j of [-1, 1]) {
          const a = m + j * w * 0.29,
            phase = (u + (j > 0 ? 2 : 0)) % 4,
            shoot = smooth(phase / 0.35) * (1 - smooth((phase - 1.55) / 0.4)),
            hit = arc((phase - 2.85) / 0.58);
          umbrella(a, y - 46, j === 1 ? red : blue);
          const hand = person(
            j + 2,
            a - j * (13 + 21 * shoot),
            y,
            -j,
            0,
            "carry",
            0,
            1,
            0,
            0.55 * shoot,
            0.5 * hit,
          ).hand;
          solid(hand[0] - 7, hand[1] - 3, 14, 7, gold);
          for (let i = 0; i < 22; i++) {
            const f = (phase - 0.4 - i * 0.048) / 0.83;
            if (f < 0 || f > 1) continue;
            box(
              lerp(a - j * 48, 2 * m - a + j * 13, f),
              y - 20 - 20 * arc(f),
              4,
              3,
              water,
            );
          }
          burst(a - j * 13, y - 22, (phase - 3.22) * 2, water, 11, 15);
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

        const festival = name === "festival";
        if (festival)
          for (let j = 0; j < 14; j++) {
            const f = (u - 4 - j * 0.57) / 1.44;
            if (f <= 0 || f >= 1) continue;
            c.save();
            c.globalAlpha *= 0.25 * arc(f);
            box(0, 0, w, h * 0.36, colors[j % 6]);
            dot(m, h * 0.65, 32, colors[j % 6], 5);
            c.restore();
          }
        for (let i = -3; i <= 3; i++)
          if (i) {
            const feed = !festival && i === -1 ? P(4, 6, 7, 9) : 0,
              beat = u * (3.3 + 0.21 * i) + i,
              cheer = A(4 + abs(i) * 0.45, 7 + abs(i) * 0.45);
            const a = m + i * min(w * 0.13, 48) + feed * 23,
              b = y + 9 * sin(i * 2);
            const hand = person(
              i + 3,
              a,
              b,
              festival
                ? -Math.sign(i) * (0.9 + 0.9 * E(3 + i * 0.2, 5 + i * 0.2))
                : -Math.sign(i),
              0,
              feed ? "carry" : "signal",
              festival ? 6 * cheer : (1 - feed) * 6 * (1 + sin(beat)),
              1,
              0,
              festival ? cheer : 0.5 + 0.45 * cos(beat),
              feed * 0.41,
            ).hand;
            if (i === -1 && !festival && u > 4) {
              const f = E(6, 6.55);
              line(
                lerp(hand[0], m - 8, f),
                lerp(hand[1], y, f),
                lerp(hand[0] + 13, m + 8, f),
                lerp(hand[1] - 4, y - 8, f),
                wood,
                5,
              );
            }
          }
        break;
      }
      case "mushroom": {
        function mushroom(a, b, k, col) {
          box(a - 3 * k, b - 9 * k, 6 * k, 9 * k, white);
          dot(a, b - 10 * k, 7 * k, col, 4 * k);
          for (let r of [-3, 2])
            box(a + r * k, b - 12 * k, k * 2, k * 2, white);
        }
        mushroom(m, y, 1 + 2 * E(6, 8), red);
        for (let j of [-1, 1]) {
          const a = lerp(m + j * w * 0.36, m + j * 61, E(1, 5)),
            pick = P(4.6, 5.6, 6, 7);
          const { hand } = person(
            j + 3,
            a,
            y + 6,
            -j,
            u < 5 ? a * 0.3 : 0,
            "reach",
            startle(8),
            1,
            0,
            1 - pick,
            0.83 * pick,
          );
          const bx = a + j * 10,
            by = y - 8;
          solid(bx - 9, by, 18, 9, wood);
          const f = E(5.4, 5.9),
            g = E(6.5, 7.4);
          mushroom(
            lerp(lerp(m + j * 50, hand[0], f), bx, g),
            lerp(lerp(y, hand[1] + 4, f), by + 2, g) - 11 * arc(g),
            0.65,
            gold,
          );
        }

        break;
      }
      case "gale": {
        for (let i = 0; i < 3; i++) {
          const a = X + i * 65,
            b = y + (i % 2) * 10,
            f = E(3 + i, 7 + i);
          const { hand, head } = person(
            i,
            a,
            b,
            -1,
            0,
            "hold",
            0,
            1,
            0,
            0,
            0.28 * f,
          );
          if (i === 2) cap(head[0] + f * m, head[1] - 34 * sin(f * PI), gold);
          else
            around(hand, -0.21 * f, () => {
              line(0, 0, 0, -29);
              const col = i ? red : blue;
              for (let j = -20; j <= 20; j += 2) {
                const edge = -28 + ((1 - 2 * f) * j * j) / 36;
                line(0, -28, j, edge, col, 3);
                box(j, edge, 3, 3, ink);
              }
              for (let j of [-20, 0, 20])
                line(0, -28, j, -28 + ((1 - 2 * f) * j * j) / 36, white);
            });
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
        person(6, m - 15 + shake, y, 1, 0, "reach");
        for (let j of [-1, 1]) {
          const a = m + j * 56 + sin(u * 4) * 7;
          const hand = person(j + 2, a + j * 10, y, -j, 0, "carry").hand;
          solid(hand[0] - 13, hand[1], 26, 12, wood);
          for (let k = 0; k < 6; k++) {
            const f = clamp((u - 2 - k * 1.28 - (j > 0 ? 0.64 : 0)) / 1.3);
            orb(
              lerp(
                m + shake + j * (13 + 9 * sin(k)),
                hand[0] + (k % 3) * 7 - 7,
                f,
              ),
              lerp(y - 53 + 11 * cos(k), hand[1] - floor(k / 3) * 5, f * f),
              3,
              red,
            );
          }
        }
        break;
      }
      case "hedgehogs": {
        for (let i = 0; i < 4; i++) {
          const end = 6 + i * 1.9,
            go = E(i * 0.65, end),
            leave = E(end + 0.5, end + 2.7),
            a = lerp(-35, Z - 28, go) + leave * 86,
            b = y + 3 * sin((11 + i) * u) + 8 * leave;
          dot(a, b, 13, wood, 9);
          for (let j = -5; j <= 5; j++)
            line(a + j * 2, b - 4, a + j * 2 - 4, b - 14 + abs(j), ink);
          dot(a + 10, b, 6, "#efb479");
          box(a + 12, b - 3, 3, 3, ink);
          const f = E(end - 0.22, end + 0.5);
          for (let j = 0; j < 6; j++)
            dot(
              lerp(a + 5 * cos(j), Z + 16 * cos(j + i), f),
              lerp(b - 13, y - 4 * i + 3 * sin(j), f) - 9 * arc(f),
              6,
              j % 2 ? gold : red,
              3,
            );
        }

        break;
      }
      case "sweep": {
        const progress = E(0.3, 8.6),
          a = lerp(-26, m - 33, progress),
          tip = a + 25 + 9 * sin(u * 6);
        const hand = person(
          6,
          a,
          y,
          1,
          u < 8.6 ? a * 0.28 : 0,
          "hold",
          0,
          1,
          0,
          0.4,
          0.24,
        ).hand;
        line(...hand, tip, y - 4, wood, 3);
        solid(tip - 7, y - 6, 15, 7, gold);
        for (let i = 0; i < 64; i++) {
          const start = (m * i) / 64,
            f = E(9 + i * 0.017, 12 + i * 0.034),
            swept = smooth((a + 38 - start) / 30);
          const at = lerp(start, tip + 10 + 10 * sin(i), swept);
          dot(
            at + f * m,
            y - abs(sin(i)) * 12 - 57 * arc(f),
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

          const { head, hand } = person(
            j,
            b,
            y - j * 4,
            1,
            u < 3.8 || u > 10 ? b * 0.3 : 0,
            "hold",
            12 * A(6 + j * 0.11, 7 + j * 0.11),
            0.76,
          );
          cap(...head, ink);
          orb(hand[0], hand[1] + 4, 6, "#ff8728");
        }
        burst(m, y - 15, (u - 6) * 0.7, null);
        break;
      }
      case "birds": {
        const sag = 5 * (1 - E(5, 9));
        for (let i = 0; i < w; i += 3)
          box(i, 43 + sag * sin((PI * i) / w), 4, 2, ink);
        for (let j = 0; j < 16; j++) {
          const rank = abs(j - 8),
            take = 4.4 + rank * 0.32,
            f = E(take, take + 2.5),
            a =
              lerp(w * 0.13 + w * 0.046 * j, w * 0.63 - 19 * rank, f) +
              (w * 0.6 + 170) * E(9.5, 15);
          const b = lerp(
            lerp(-18, 37 + sag * sin((PI * a) / w), E(j * 0.15, 2 + j * 0.15)),
            55 + (j - 8) * 5,
            f,
          );
          dot(a, b, 6, ink, 4);
          box(a + 5, b - 1, 4, 3, gold);
          for (let side of [-1, 1])
            line(a, b, a + side * 9, b - 3 - 9 * sin(17 * u + j) * f, ink, 3);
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
            (i * 113 +
              110 * u -
              65 *
                (7 * (clamp((u - 3) / 7) ** 3 - 0.5 * clamp((u - 3) / 7) ** 4) +
                  max(0, u - 10))) %
              h,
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
        const brush = person(
          2,
          m - 58,
          y,
          1,
          0,
          "signal",
          0,
          1,
          0,
          0.7 + 0.27 * sin(u * 5),
        ).hand;
        person(4, m + 48, y, -1, 0, "signal", startle(10), 1, 0, E(9, 10));
        for (let j of [-1, 1])
          line(m - 22, y - 45, m - 22 + 17 * j, y, wood, 4);
        const k = E(2, 8),
          flip = 1 - 0.86 * A(8.5, 9.7);
        c.save();
        c.translate(m - 22, 0);
        c.scale(flip, 1);
        solid(-18, y - 55, 36, 39, white);
        c.save();
        c.beginPath();
        c.rect(-16, y - 54, 32, 36 * k);
        c.clip();
        dot(0, y - 40, 11, "#f6b782");
        box(-12, y - 50, 24, 7, ink);
        for (let i of [-6, 4]) box(i, y - 40, 4, 4, ink);
        line(-3, y - 32, 3, y - 31);
        c.restore();
        c.restore();
        const tip = m - 22 + 11 * sin(u * 9);
        line(...brush, lerp(tip, m - 46, E(8, 8.5)), y - 54 + 36 * k, wood, 3);
        for (let j of [-1, 1]) {
          const a = m + j * (86 + m * (1 - E(4, 9)));
          person(j + 2, a, y - 6, -j, u < 9 ? a * 0.3 : 0);
        }

        break;
      }
      case "thief": {
        const grab = m - 56,
          stop = m + min(130, w * 0.28);
        const thief = lerp(-38, grab, E(0, 4)) + (stop - grab) * E(4, 10);
        const guard = lerp(
          lerp(-78, stop - 25, E(4.4, 10.3)),
          grab + 30,
          E(11, 14),
        );
        const victim = person(5, grab + 16, y - 21, -1, 0, "reach", startle(4));
        const robber = person(
          1,
          thief,
          y - 7,
          1 - 2 * E(9.4, 10.1),
          u < 10 ? thief * 0.28 : 0,
          "carry",
        );
        const cop = person(
          3,
          guard,
          y,
          1 - 2 * E(10.3, 11),
          guard * 0.29,
          "carry",
        );
        cap(...cop.head, blue);
        const bag = victim.hand.map((q, i) =>
          lerp(
            lerp(
              lerp(q, robber.hand[i], E(3.9, 4.2)),
              cop.hand[i],
              E(10, 10.5),
            ),
            q,
            E(13.6, 14.2),
          ),
        );
        solid(bag[0] - 6, bag[1], 13, 11, wood);
        burst(stop - 14, y - 20, (u - 10.3) * 2, gold, 10, 16);

        break;
      }
      case "kiosk": {
        const counter = X + 40;
        solid(X - 38, y - 52, 76, 52, wood);
        solid(X - 30, y - 47, 60, 30, ink);
        const barista = person(1, X + 15, y - 9, 1, 0, "reach", 0, 0.78);
        for (let j = 0; j < 9; j++)
          solid(X - 44 + j * 10, y - 59, 10, 11, j % 2 ? white : red);
        for (let i = 0; i < 4; i++) {
          const at = 2 + i * 2.35,
            pass = E(at, at + 0.55),
            exit = E(at + 1.15, at + 4.4);
          const queue = E(at - 1.3, at - 0.25);
          let a =
            counter +
            15 +
            34 * (1 - queue) +
            34 * max(0, (at - u - 1.3) / 2.35);
          a = lerp(a, w + 38, exit);
          const b = y - 24 + 26 * E(at + 0.55, at + 1.2);
          const client = person(
            i + 2,
            a,
            b,
            2 * E(at + 0.58, at + 1.18) - 1,
            u < at - 0.25 || u > at + 1.15 ? a * 0.28 : 0,
            "carry",
            0,
            1,
            0,
            0.13,
          );
          if (u >= at - 0.46) {
            const [cx, cy] = barista.hand.map((v, k) =>
              lerp(v, client.hand[k], pass),
            );
            solid(cx - 3, cy - 4, 7, 8, white);
            if (i === alt) burst(cx, cy, (u - at - 1.5) * 1.3, wood, 10, 13);
          }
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
        const travel = E(1, 3) - E(5, 7) + E(9, 11),
          a = m + 75 * (2 * travel - 1);
        const stopped = (u >= 3 && u < 5) || (u >= 7 && u < 9) || u >= 11;
        const camera = person(
          1,
          a,
          y + 5,
          a > m ? -1 : 1,
          stopped ? 0 : a * 0.26,
          "photo",
        );
        for (let j = 0; j < 6; j++) {
          person(
            j,
            m +
              (j % 2 ? 1 : -1) *
                (57 + floor(j / 2) * min(30, (w * 0.35 - 78) / 2)),
            y - 8,
            j % 2 ? -1 : 1,
            0,
            "reach",
          );
          burst(m, y - 38, (u - 2 * j) * 0.6, pink, 25, 84);
        }
        if (stopped && u % 4 > 3.32 && u % 4 < 3.51)
          dot(...camera.hand, 11, white);
        break;
      }
      case "skate": {
        solid(m - 32, y - 17, 64, 7, wood);
        for (let j of [-26, 26]) box(m + j, y - 10, 4, 10, ink);
        const stop = Z + 24,
          grab = E(11.9, 12.85),
          bystander = person(
            0,
            stop + 18,
            y,
            -1,
            0,
            "hold",
            0,
            1,
            0,
            0,
            0.8 * A(11, 12.8),
          );
        for (let j = 0; j < 2; j++) {
          const a = j ? lerp(-60, m + 72, clamp(u / 9)) : x + 35;
          const k = max(0, 1 - ((a - m) / 71) ** 2),
            lose = j ? E(8.8, 9.5) : 0;
          person(
            j + 2,
            a + lose * 15,
            y - 6 + lose * 6,
            1,
            0,
            "signal",
            k * 36,
            0.92,
            0,
            k,
            0.52 * (A(8.8, 9.65) * j + 0.4 * k),
          );
          const bx = j
            ? lerp(
                a + (stop - m - 72) * (1 - (1 - clamp((u - 9) / 2.15)) ** 2),
                bystander.hand[0],
                grab,
              )
            : a;
          const by = lerp(y - k * 33, bystander.hand[1] + 4, j ? grab : 0);
          around([bx, by], j ? grab * 0.95 : 0, () => {
            solid(-16, -6, 32, 4, j ? red : blue);
            for (let side of [-10, 10]) dot(side, 0, 3, ink);
          });
        }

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
          person(
            j + 2,
            a,
            y,
            -j + 2 * j * E(7.28 + 0.12 * j, 7.99 + 0.12 * j),
            u < 5 || u > 7.5 ? a * 0.28 : 0,
            "photo",
            22 * A(7.3 + 0.14 * j, 8.4 + 0.14 * j),
          );
        }
        break;
      }
      case "road": {
        dot(m, y, 35, ink, 9);
        for (let j of [-1, 1]) {
          const a = m + j * 36;
          const hit = min(u, 5),
            swing = abs(sin(hit * PI)),
            hop = startle(5.42 + j * 0.1);
          const worker = person(
            j + 2,
            a,
            y,
            -j,
            0,
            "signal",
            hop,
            1,
            0,
            0.15 + 0.58 * swing,
            0.27 * (1 - swing),
          );
          cap(...worker.head, gold);
          line(...worker.hand, m + j * 13, y - 22 * swing - hop, wood, 4);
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
            y - 75 * P(5.12, 6, 10, 13) * sin(PI * f),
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
      c.globalAlpha =
        smooth((v.age - 1.2) / 1.2) * (1 - smooth((v.age - 2.4) / 3.6));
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
      if (theme === "plaza" && ["road", "statue", "portrait"].includes(g.name))
        c.translate((event.ending === 1 ? -1 : 1) * w * 0.18, 0);
      if (g.u > 0 && g.u < span)
        paint(g.name, round((g.u * 15000000) / span) / 1000000, event);
      c.restore();
    }
    c.restore();
  };
}
