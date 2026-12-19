// Fixed-time flight paths in station pixels. Movement has a push, a coast and a braking phase.
const { sin, cos, PI, min, max, abs, round } = Math;
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (x) => max(0, min(1, x));
function ramp(x) {
  const r = 0.18,
    v = clamp(x);
  return (
    (v < r
      ? (v * v) / (2 * r)
      : v > 1 - r
        ? 1 - r - (1 - v) ** 2 / (2 * r)
        : v - r / 2) /
    (1 - r)
  );
}
const tau = 2 * PI;
export function flight({
  w,
  h,
  t,
  clock,
  shift = Math.floor(clock / 15),
  lanes,
  history,
  reflection,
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
}) {
  const m = w / 2,
    low = h - 29,
    high = 28,
    mid = h * 0.54;
  const go = (a, b) => ramp((u - a) / (b - a)),
    during = (a, b, d, e) => go(a, b) - go(d, e);
  const stage = during(0.04, 3, 9.48, 12.43);
  const roles = [3, 1, 4, 0, 5, 6, 2];

  const people = [],
    hands = [],
    centers = [],
    visors = [];
  // Two places per turn. The same person stays on the same orbit at every cut.
  function place(i, x, y, yaw, roll = 0, reach = 0.45, spin = 0, scale = 1) {
    const n = (roles.indexOf(i) - ((2 * shift) % 7) + 7) % 7;
    const id = roles[n];
    const angle = (tau * (n - 1.5 + (clock - 6) / 7.5)) / 7;
    const bx = m + w * 0.438 * sin(angle),
      by = h / 2 + (h / 2 - 27) * cos(angle);
    const k = stage,
      dx = x - bx;
    const speed = (1 - k) * k * 4;
    const X = mix(bx, x, k),
      Y =
        mix(by, y, k) +
        (i % 2 ? 1 : -1) * sin(k * PI) * min(h * 0.13, abs(dx) * 0.08);
    const turn = 1.38 * cos(angle);
    const facing = mix(turn, yaw, k);
    const bank =
      mix(0.96 * cos(angle), roll, k) +
      (spin - Math.round(spin / tau) * tau) +
      speed * 0.57 * max(-1, min(1, dx / 35)) * (u < 6 ? 1 : -1);
    const arm = mix(0.31 + 0.21 * sin(t * 1.6 + id), reach, k);
    const sprite = actor(
      id,
      facing,
      t * 1.62 + id,
      0,
      (name === "saucer" && u > 2.6 && u < 9.5 ? "wave:12:0:" : "float:12:0:") +
        (facing < 0 ? 1 : -1) +
        ":" +
        reflection,
      arm,
      bank,
    );
    const s = mix(1, scale, k);
    const px = round(X),
      py = round(max(23 * s, min(h - 22 * s, Y)));
    const { wrist: grip, visor, boot } = actor.grips.get(sprite);
    visors[i] = [px + (visor[0] - 30) * s, py + (visor[1] - 30) * s];
    centers[i] = [px, py];
    hands[i] = [px + (grip[0] - 30) * s, py + (grip[1] - 30) * s];
    people.push({ i, id, px, py, s, sprite, boot });
    return hands[i];
  }
  // Attach at the projected joint, including the animated knee and body rotation.
  function holdBoot(i, hand, k) {
    const p = people.find((p) => p.i === i);
    for (const axis of [0, 1]) {
      const delta = round(
        k * (hand[axis] - centers[i][axis] - (p.boot[axis] - 30) * p.s),
      );
      centers[i][axis] += delta;
      hands[i][axis] += delta;
      visors[i][axis] += delta;
    }
    [p.px, p.py] = centers[i];
  }
  // Keep the foreground lane stable for the whole crossing, including when
  // two paths cross at exactly the same height. Move props with the hands.
  function shiftY(p, amount) {
    const y = round(max(23 * p.s, min(h - 22 * p.s, p.py + amount)));
    for (const points of [centers, hands, visors]) points[p.i][1] += y - p.py;
    p.py = y;
  }
  function separate() {
    people.sort((a, b) => a.id - b.id);
    for (let i = 0; i < people.length; i++)
      for (let j = i + 1; j < people.length; j++) {
        const a = people[i],
          b = people[j];
        if (
          (name === "rescue" || name === "blackout" || name === "escape") &&
          a.i + b.i === 5 &&
          a.i * b.i === 4 &&
          u > 3.1 &&
          u < 9.5
        )
          continue;
        const key = a.id * 7 + b.id,
          dx = abs(a.px - b.px),
          dy = a.py - b.py;
        if (dx > 49 || abs(dy) > 42) {
          lanes.delete(key);
          continue;
        }
        const sign = lanes.get(key) ?? (dy < 0 ? -1 : 1);
        lanes.set(key, sign);
        const clearance = 30 * ramp((46 - dx) / 31) * min(a.s, b.s);
        const offset =
          max(0, clearance - sign * dy) * ramp((42 - abs(dy)) / 20);
        if (offset < 1 || clearance < 1) continue;
        shiftY(a, sign * offset * 0.5);
        shiftY(
          b,
          -sign * min(offset, max(0, clearance - sign * (a.py - b.py))),
        );
        shiftY(a, sign * min(offset, max(0, clearance - sign * (a.py - b.py))));
      }
    for (const p of people) {
      const last = history[p.id];
      if (last && t > last.time && t - last.time < 0.21) {
        const limit = max(1, round((t - last.time) * 110));
        shiftY(p, max(last.y - limit, min(last.y + limit, p.py)) - p.py);
      }
      history[p.id] = { y: p.py, time: t };
    }
  }
  function render(outside = false) {
    for (const { px, py, s, sprite, i } of people.sort((a, b) => a.py - b.py)) {
      const eva =
        name === "eva" && (i === 1 || i === 4) && u > 2.91 && u < 9.56;
      if (eva !== outside) continue;
      if (!eva)
        oval(
          px + 5,
          h - 10 - (h - py) * 0.09,
          9 + (py / h) * 6,
          2 + py / h,
          "#23294938",
        );
      if (s === 1) c.drawImage(sprite, px - 30, py - 30);
      else
        c.drawImage(
          sprite,
          round(px - 30 * s),
          round(py - 30 * s),
          round(62 * s),
          round(62 * s),
        );
    }
  }
  const lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  const flash = ([x, y], r = 11) => {
    for (let j = 0; j < 7; j++)
      star(x + cos(j * 2.7) * r, y + sin(j * 2.7) * r, 2, "#fff2a1");
  };
  function wrench([x, y], a) {
    const dx = cos(a) * 11,
      dy = sin(a) * 11;
    line(x - dx - 1, y - dy - 1, x + dx - 1, y + dy - 1, ink, 4);
    line(x - dx, y - dy, x + dx, y + dy, steel, 2);
    oval(x + dx, y + dy, 5, 5, slate);
    oval(x + dx, y + dy - 1, 4, 4, snow);
    oval(x + dx * 1.25, y + dy * 1.25, 3, 3, steel);
    box(x - 2, y - 2, 5, 5, amber);
  }
  const hover = (i) => 4 * sin(t * 1.75 + i);
  function watch(i, x, y, dir, pose = 0) {
    place(
      i,
      x * w,
      y + hover(i),
      dir * 1.4,
      pose + 0.22 * cos(t + i),
      0.42 + 0.32 * sin(t * 2 + i),
    );
  }
  function ends() {
    watch(3, 0.105, low - 4, 1);
    watch(0, 0.895, low - 3, -1);
    watch(2, 0.095, high + 5, 1, 0.4);
    watch(5, 0.905, high + 6, -1, -0.4);
  }
  const helmet = (i) => visors[i];
  const play = during(1, 2.4, 9.45, 11.44);
  const opacity = (k, fn) => {
    if (k <= 0) return;
    c.save();
    c.globalAlpha = k;
    fn();
    c.restore();
  };
  function plot() {
    let props = () => {};
    if (name === "volley") {
      watch(3, 0.09, low, 1);
      watch(0, 0.92, low, -1);
      watch(2, 0.14, high + 4, 1);
      const impact = during(7.5, 7.77, 8.35, 9.44);
      place(
        5,
        w * 0.81 + impact * 19,
        mid + 11,
        -1.15,
        -0.3 + impact * 1.3,
        impact,
      );
      for (const [i, x, y, d, hit] of [
        [1, 0.28, low, 1, 3],
        [6, 0.49, high, 1, 4.52],
        [4, 0.67, low, -1, 6],
      ]) {
        const k = during(hit - 0.42, hit, hit + 0.17, hit + 0.61);
        place(
          i,
          x * w - d * k * 6,
          y + hover(i) - k * 6,
          d * 1.22,
          d * (k * 0.72 - 0.24),
          0.32 + 0.67 * k,
        );
      }
      props = () =>
        opacity(play, () => {
          const path = [
            hands[1],
            hands[6],
            hands[4],
            helmet(5),
            [w * 0.42, high],
          ];
          const n = clamp((u - 3) / 6) * 3.9999,
            j = Math.floor(n);
          const [x, y] = lerp(path[j], path[j + 1], n - j);
          oval(x, y, 7, 7, ink);
          oval(x, y, 6, 6, snow);
          for (let d = -5; d <= 5; d++)
            box(x + d, y + sin(u * 7 + d * 0.38) * 3, 2, 2, "#e78033");
          if (u > 7.5 && u < 7.9) flash(helmet(5), 16);
        });
    } else if (name === "rescue") {
      ends();
      watch(6, 0.38, high, 1);
      const push = go(2.85, 5.88),
        drift = go(5.65, 7.7),
        pull = go(7.35, 9.51);
      const x = w * (0.24 + 0.424 * push + 0.077 * drift - 0.32 * pull),
        y = low - 10 - 24 * push + 12 * drift;
      const catchUp = go(3.75, 5.65),
        caught = during(5.65, 5.96, 8.86, 9.56);
      const hand = place(
        4,
        mix(w * 0.17, x - 32, catchUp),
        y + 9,
        1.44,
        0.43 - 0.23 * catchUp,
        catchUp,
      );
      place(
        1,
        mix(x, hand[0] + 16, caught),
        mix(y, hand[1] - 4, caught),
        1.2,
        mix(0.6, 1.48, push) - pull * 0.36,
        1,
      );
      holdBoot(1, hand, caught);
      props = () => {
        if (u > 5.68 && u < 6.02) flash(hand);
      };
    } else if (name === "miss") {
      ends();
      watch(6, 0.52, high, -1);
      const chase = go(4.6, 7.81),
        back = go(8.15, 10.17);
      const pass = during(2.65, 3.54, 4.2, 5);
      const a = place(
        1,
        0.26 * w - 7 * pass,
        low - 4,
        1.2,
        pass * 0.73 - 0.3,
        pass,
      );
      const b = place(
        4,
        w * (0.45 + 0.35 * chase - 0.22 * back),
        low - 7 - 28 * chase + 18 * back,
        1.31 * (2 * go(4.05, 4.93) - 1),
        chase * 1.09 - 0.35 * back,
        0.85,
      );
      props = () =>
        opacity(play, () => {
          const loose = lerp(a, [w * 0.86, high + 2], clamp((u - 3.27) / 4.59));
          wrench(
            lerp(loose, b, go(7.28, 7.8)),
            0.42 + tau * 2 * clamp((u - 3.27) / 4.53),
          );
          if (u > 4.57 && u < 5.35) {
            const [x, y] = helmet(4);
            box(x - 1, y - 17, 3, 7, amber);
            box(x - 1, y - 8, 3, 2, amber);
          }
        });
    } else if (name === "freight") {
      watch(2, 0.15, high, 1);
      watch(5, 0.84, high, -1);
      watch(6, 0.49, high, 1);
      const route = [3, 1, 4, 0];
      route.forEach((i, j) =>
        place(
          i,
          w * (0.1 + 0.267 * j),
          low - 4 + hover(i),
          j < 2 ? 1.32 : -1.32,
          0.37 * sin(u * 3 + j),
          0.87,
        ),
      );
      props = () => {
        for (let j = 0; j < 3; j++) {
          const v = clamp((u - 1.66 - j * 1.45) / 5.7) * 2.999,
            n = Math.floor(v);
          const [x, y] = lerp(
            hands[route[n]],
            hands[route[n + 1]],
            ramp(v - n),
          );
          opacity(
            during(
              1.33 + j * 1.45,
              1.93 + j * 1.45,
              7.11 + j * 1.45,
              7.65 + j * 1.45,
            ),
            () => {
              object(
                "cargo",
                x,
                y + 8 - (j === 1 ? 25 : 12) * sin((v - n) * PI),
                0.64 + (j === 1 ? tau * v : 0),
              );
            },
          );
        }
      };
    } else if (name === "escape") {
      ends();
      const hit = go(3.35, 5.91),
        bounce = go(5.91, 7.74);
      for (const d of [-1, 1])
        place(
          d < 0 ? 1 : 4,
          m + d * (mix(w * 0.25, 12, hit) + bounce * w * 0.205),
          low - 7 + hover(d),
          -1.32 * d,
          d * (-0.7 + 1.6 * bounce),
          hit,
        );
      place(
        6,
        m + w * 0.19 * sin(u * 1.04 + 0.52),
        high + 1 - 4 * hit,
        1.3 * cos(u),
        0.63 * sin(u),
        1,
      );
      props = () => {
        const x = mix(-34, w + 34, clamp((u - 0.34) / 11.64)),
          y = mid + 19 * sin(u * 1.88) - 17 * during(5.1, 5.83, 6.23, 7);
        object("cat", x, y + 17, 1.26, t * 6);
        if (u > 5.82 && u < 6.25) flash([m, low - 10], 18);
      };
    } else if (name === "breakfast") {
      ends();
      place(6, m, high + 4, 0, 0.2 * sin(t), 1);
      for (const d of [-1, 1])
        place(
          d < 0 ? 1 : 4,
          m + d * w * (0.142 + 0.035 * cos(u * 1.8)),
          low - 7 + hover(d),
          -d * 1.1,
          d * 0.34 * sin(u * 2),
          0.93,
        );
      props = () =>
        opacity(play, () => {
          const [x, y] = hands[1];
          plate(x - 6, y - 9, 11, 12, snow);
          box(x - 4, y - 8, 8, 3, "#753f23");
          box(x + 4, y - 5, 4, 4, amber);
          for (let j = 0; j < 13; j++) {
            const a = go(2.96 + j * 0.15, 4.5 + j * 0.16),
              b = go(4.55 + j * 0.18, 6.78 + j * 0.19);
            if (!a || b === 1) continue;
            const [xx, yy] = lerp(
              lerp(
                [x, y - 8],
                [
                  m + sin(j * 4.8 + t * 0.62) * w * 0.116,
                  mid + cos(j * 2.4 + t) * 22,
                ],
                a,
              ),
              helmet([6, 1, 4][j % 3]),
              b,
            );
            const r = 2 + (j % 4);
            oval(xx, yy, r, r, "#642e23");
            oval(xx, yy - 1, r - 1, r - 1, "#d7803c");
            box(xx - 1, yy - 2, 2, 1, snow);
          }
        });
    } else if (name === "blackout") {
      ends();
      const Y = low - 7 + hover(1);
      const hold = place(4, m - 59, Y - 3, 1.4, 0.11, 0.98);
      const grip = place(1, hold[0] + 15, hold[1] - 3, 1.25, 1.38, 0.98);
      holdBoot(1, hold, during(2.7, 3.54, 8.52, 9.26));
      const pass = place(6, m + 33 + sin(t) * 15, high + 7, -1.23, -0.68, 1);
      props = () =>
        opacity(play, () => {
          object("repair", m + 8, Y + 14, -0.6, 0, u < 7.56 ? 1 : 0);
          const k = go(3.2, 4.84);
          wrench(lerp(pass, grip, k), k * 6.28 + 0.5 + 0.42 * sin(t * 9));
          if (u > 4.82 && u < 7.57) {
            line(...grip, m - 7, Y, amber);
            for (let i = 0; i < 14; i++) {
              const r = ((t * 2.7 + i * 0.33) % 1) * 22;
              box(
                m - 7 + r * cos(i * 4),
                Y + r * sin(i * 4),
                2,
                2,
                i % 2 ? snow : amber,
              );
            }
          }
          if (u > 7.55 && u < 8.22) flash([m, Y], 20);
        });
    } else if (name === "tricks") {
      for (const [j, i] of [1, 6, 4].entries()) {
        const v = go(2.28 + j * 1.65, 4.56 + j * 1.65 + (j === 2 ? 1.12 : 0));
        place(
          i,
          w * (0.29 + j * 0.205) + sin(v * PI) * w * 0.06,
          mid + 16 * cos(t + j) - 10 * sin(PI * v),
          1.2 - j,
          0.22 * sin(t + j),
          0.39,
          tau * v * (j + 1),
        );
      }
      watch(2, 0.11, high + 5, 1);
      watch(3, 0.13, low - 4, 1);
      watch(5, 0.9, high + 3, -1);
      const catchLast = during(7.43, 8.85, 9.3, 10.18);
      place(
        0,
        mix(0.9 * w, 0.7 * w + 31, catchLast),
        mix(low - 3, centers[4][1], catchLast),
        -1.42,
        -0.34,
        catchLast,
      );
      props = () => {
        if (u > 8.85 && u < 9.21) flash(hands[0]);
      };
    } else if (name === "selfie") {
      const slide = go(5, 8.81);
      const step = min(w * 0.088, 49);
      for (const [j, i] of [2, 6, 5, 3, 1, 4, 0].entries()) {
        const front = j >= 3;
        const x = m + (front ? j - 4.5 : j - 1) * step;
        place(
          i,
          x + (i === 5 ? slide * w * 0.27 : 0),
          mid + (front ? 20 : -20) + hover(i) * 0.45,
          ((i % 3) - 1) * 0.18,
          i === 5 ? slide * 1.5 : 0.12 * sin(t + i),
          i === 1 ? 1 : 0.4 + 0.35 * sin(t * 5 + i),
        );
      }
      props = () =>
        opacity(play, () => {
          const [x, y] = hands[1];
          line(x, y, m + 5, mid + 6, slate, 2);
          plate(m - 3, mid - 3, 17, 12, slate);
          oval(m + 5, mid + 3, 4, 4, ink);
          oval(m + 5, mid + 3, 2, 2, cyan);
          for (const n of [4.6, 6.6, 8.4]) {
            const v = clamp(1 - abs(u - n) * 6);
            if (v) {
              glow(m + 4, mid, 29 * v, snow);
              star(m + 3, mid, 16 * v, snow);
              box(0, 0, w, h, "rgba(255,255,255," + v * 0.28 + ")");
            }
          }
        });
    } else if (name === "saucer") {
      for (const [j, i] of [2, 3, 1, 6, 4, 0, 5].entries()) {
        const d = j < 3 ? 1 : -1;
        place(
          i,
          w * (0.157 + 0.113 * j) + 9 * sin(t + i),
          h * 0.51 + 11 + hover(i) + (j % 2) * 18,
          d * (2.65 + 0.25 * sin(t + i)),
          0.22 * sin(t * 3 + j),
          0.68 + 0.32 * sin(t * 7 + i),
        );
      }
    } else if (name === "eva") {
      const x = m + w * 0.074 * cos(t * 0.64),
        y = h * 0.248;
      for (const d of [-1, 1]) {
        const near = d < 0 ? 1 : 4;
        const a = during(3.1, 5.24, 7.85, 9.41);
        const X = mix(m + d * w * 0.142, x + d * 22, a),
          Y = mix(h * 0.244, y + 3 * sin(t * 2 + d), a);
        place(
          near,
          X,
          Y,
          -1.19 * d,
          -d * (0.76 + 0.41 * cos(t + d)),
          0.84 + 0.16 * sin(t * 5),
          0,
          0.64,
        );
      }
      for (const [j, i] of [2, 3, 6, 0, 5].entries())
        place(
          i,
          w * (0.112 + j * 0.194),
          low - 5 + hover(i),
          j < 2 ? 2.54 : -2.54,
          0.18 * sin(j + t),
          0.72,
        );
      props = () => {
        if (u > 5.24 && u < 7.84)
          for (const d of [-1, 1])
            star(x + d * 10, y + 2, 1.8 + 1.4 * sin(t * 11 + d), amber);
      };
    } else if (name === "nap") {
      const v = go(2.3, 10.1);
      const x = w * (0.065 + 0.87 * v),
        y = mid + sin(v * tau * 1.5) * 15;
      place(2, x, y, 0.81, -1.36 + 0.24 * cos(v * 3 * PI), 0.06);
      for (const [j, i] of [3, 1, 6, 4, 0, 5].entries()) {
        const d = j % 2 ? 1 : -1,
          X = w * (0.115 + j * 0.154),
          near = clamp(1 - abs(X - x) / 62);
        place(
          i,
          X,
          mix(d > 0 ? low : high, y + d * 28, near),
          1.24,
          -d * 1.32 * near,
          0.25 + 0.75 * near,
        );
      }
      props = () =>
        opacity(play, () => {
          for (let j = 0; j < 3; j++) {
            const a = (t * 0.62 + j / 3) % 1,
              X = x - 10 + a * 22,
              Y = y - 11 - a * 24;
            box(X, Y, 6, 1, ink);
            line(X + 5, Y, X, Y + 5, ink);
            box(X, Y + 5, 6, 1, ink);
          }
        });
    } else return null;
    return props;
  }
  const props = plot();
  function background() {
    if (name === "saucer") {
      const x =
          mix(-55, m, go(0.4, 3.8)) +
          sin(t * 1.53) * w * 0.114 * stage +
          (m + 74) * go(8.58, 11.76),
        y = h * 0.236 + sin(t * 2.3) * 6;
      glow(x, y, 31, "#66ffce");
      oval(x, y - 4, 14, 10, "#426299");
      oval(x, y - 5, 11, 8, "#9ffaea");
      oval(x, y - 6, 5, 5, "#5da444");
      box(x - 3, y - 7, 2, 3, ink);
      box(x + 2, y - 7, 2, 3, ink);
      oval(x, y + 3, 27, 6, ink);
      oval(x, y + 1, 25, 5, steel);
      oval(x, y, 20, 3, "#dfd9fb");
      for (let j = -3; j <= 3; j++)
        box(x + j * 6, y + 3, 3, 2, sin(t * 7 + j) > 0 ? cyan : amber);
      if (u > 4 && u < 8)
        for (let j = 0; j < 18; j++)
          box(x - 6 - j * 0.5, y + 9 + j, 12 + j, 1, "#65fff537");
    }
    if (name === "eva" && u > 2.91 && u < 9.56) {
      const x = m + w * 0.074 * cos(t * 0.64),
        y = h * 0.248;
      for (const d of [-1, 1]) {
        let a = m + d * w * 0.175,
          b = h * 0.39;
        const [X, Y] = centers[d < 0 ? 1 : 4];
        for (let j = 1; j <= 20; j++) {
          const v = j / 20,
            xx = mix(m + d * w * 0.175, X, v),
            yy = mix(h * 0.39, Y, v) + sin(PI * v) * 9;
          line(a, b, xx, yy, snow);
          a = xx;
          b = yy;
        }
        plate(x + d * 14 - 6, y - 5, 13, 12, "#3d4c9e");
        box(x + d * 14, y - 4, 1, 9, cyan);
      }
      plate(x - 6, y - 9, 13, 18, amber);
      line(x, y - 9, x, y - 15, snow);
      box(x - 5, y - 15, 11, 2, snow);
    }
    if (name === "eva") separate();
    render(true);
  }
  return {
    place,
    background,
    paint() {
      if (name !== "eva") separate();
      render();
      if (props) props();
    },
    special: !!props,
  };
}
