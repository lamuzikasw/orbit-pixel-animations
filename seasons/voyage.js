import { controller, pair } from "./dynamics.js";
import { fleet, renderer } from "./vessels.js";
const { cos, sin, abs, min, max, round, atan2, sqrt, hypot, PI, floor } = Math;
const TAU = 2 * PI,
  clamp = (x) => max(0, min(1, x)),
  mix = (a, b, f) => a + (b - a) * f;
const white = 0xfffaeb,
  ice = 0x70edff,
  amber = 0xffb35d,
  red = 0xff5264,
  green = 0x7affbb,
  steel = 0x808bb0,
  navy = 0x292248;
// All coordinates are measured on the same pixel grid as the encounter.
export function ringPlane(r, seed) {
  const angle = -0.268 + seed * 0.009,
    c = cos(angle),
    s = sin(angle),
    flat = 0.287;
  return {
    c,
    s,
    flat,
    point(a, D) {
      const x = r * D * cos(a),
        y = r * D * flat * sin(a);
      return [c * x - s * y, s * x + c * y];
    },
  };
}
export function voyage({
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
}) {
  const render = renderer(dot, blend);
  const trail = [],
    step = controller(w, h);
  let last = -1,
    heading = 0,
    prevX = 0,
    prevY = 0;
  const m = w / 2,
    mid = h / 2;
  function box(x, y, a, b, c, k = 1) {
    for (let j = 0; j < b; j++) stroke(x, y + j, x + a - 1, y + j, c, k);
  }
  function beam(X, Y, x, y, c) {
    stroke(X, Y, x, y, c, 0.94);
    stroke(X, Y + 1, x, y + 1, c, 0.4);
    sparkle(x, y, 5, c);
    halo(x, y, 10, c, 0.45);
  }
  function burst(x, y, f, color = amber) {
    if (f <= 0 || f >= 1) return;
    halo(x, y, 22 * (1 - f) + 6, color, 0.74);
    for (let j = 0; j < 26; j++) {
      const a = j * 2.39,
        b = f * (14 + 19 * abs(sin(j * 4)));
      stroke(
        x + b * cos(a),
        y + b * sin(a),
        x + b * 0.73 * cos(a),
        y + b * 0.73 * sin(a),
        j % 3 ? color : white,
        1 - f,
      );
    }
  }
  function human(x, y, k = 1, angle = 0, leg = 0) {
    function P(a, b) {
      return [
        x + k * (a * cos(angle) - b * sin(angle)),
        y + k * (a * sin(angle) + b * cos(angle)),
      ];
    }
    for (const d of [-1, 1]) {
      stroke(...P(d * 2, 0), ...P(d * 4, d * 2 - 1), white, 1);
      stroke(...P(d, 1), ...P(d * (1 + leg), 5), steel);
      disc(...P(d * (1 + leg), 5), 1, white);
    }
    disc(x, y, 2 * k, white);
    disc(...P(0, -4), 3 * k, white);
    disc(...P(1, -4), 2 * k, navy);
    dot(...P(1, -5), ice);
    dot(x, y, red);
  }
  function drone(x, y, phase) {
    halo(x, y + 3, 7, ice, 0.48);
    disc(x, y, 5, navy, 1, 4);
    box(x - 3, y - 3, 7, 6, white);
    box(x - 2, y - 2, 5, 3, navy);
    dot(x + sin(phase), y - 1, ice);
    for (const d of [-1, 1]) box(x + d * 5, y - 2, 1, 4, amber);
  }
  function dock(x, y) {
    for (const d of [-1, 1]) {
      box(x - 2, y + d * 24 - 11, 5, 22, steel);
      for (const a of [-1, 1]) {
        const X = x + (a > 0 ? 4 : -34),
          Y = y + d * 31 - 9;
        box(X - 1, Y - 1, 32, 20, amber);
        box(X, Y, 30, 18, 0x42348e);
        for (let j = 0; j < 5; j++) box(X + j * 6, Y, 1, 18, 0x899bdc);
        for (let j = 1; j < 3; j++) box(X, Y + j * 6, 30, 1, 0x899bdc);
      }
    }
    box(x - 23, y - 5, 46, 11, steel);
    box(x - 27, y - 7, 5, 15, white);
    disc(x, y, 18, navy);
    disc(x, y - 1, 16, steel);
    disc(x, y - 3, 14, white);
    disc(x, y - 3, 10, navy);
    disc(x, y - 4, 7, 0x256da3);
    disc(x - 2, y - 6, 3, ice);
    for (let j = 0; j < 6; j++)
      dot(x + cos(j * 1.05) * 13, y - 3 + sin(j * 1.05) * 13, red);
  }
  return function update(t, u, name, cx, cy, r, variant, clock) {
    const id = variant.craft ?? 0,
      style = fleet[id],
      seed = variant.worker;
    const dt = t - last,
      reset = dt <= 0 || dt > 0.28 || last < 0;
    const A = (a, b) => {
      const f = clamp((u - a) / (b - a));
      return f * f * (3 - 2 * f);
    };
    const pulse = (a, b, c, d) => A(a, b) - A(c, d);
    const phase = seed * 1.43;
    const turn = t * style.rate;
    const speed = style.rate;
    const slot = variant.leg ?? floor(clock / 15);
    // The cruise curve never resets at story boundaries. Both its position
    // and tangent are shared by the end of one leg and the start of the next.
    const px =
      w * (0.5 + 0.405 * cos(t * 0.247 + 1.35) + 0.036 * sin(t * 0.71));
    const py = h * (0.5 + 0.257 * sin(t * 0.853) + 0.052 * cos(t * 1.72));
    let state, run;
    let x = 0,
      y = 0,
      z = 1,
      angle = null,
      roll = 0,
      boost = 0,
      shield = 0,
      open = 0,
      dead = 0,
      occluded = false;
    let back = () => {},
      front = () => {};
    // Anchor times tie approaches, pickups and departures to their objects.
    function route(...keys) {
      let j = 0;
      while (j < keys.length - 2 && keys[j + 1][0] < u) j++;
      const a = keys[j],
        b = keys[j + 1],
        f = A(a[0], b[0]);
      x = mix(a[1], b[1], f) * w;
      y = mix(a[2], b[2], f) * h;
    }

    function scan(a, b, color = ice) {
      for (let i = -9; i <= 9; i++) stroke(x, y, a, b + i, color, 0.13);
      beam(x, y, a, b + sin(t * 5) * 8, color);
    }
    switch (name) {
      case "rings": {
        const a = PI + ((u - 2.27) * TAU) / 6.42;
        const [dx, dy] = ringPlane(r, seed).point(a, 2.47);
        x = cx + dx;
        y = cy + dy;
        z = 0.94 + 0.15 * sin(a);
        occluded = sin(a) < 0;
        break;
      }
      case "whale": {
        const whale = mix(w + 115, -108, u / 12.46),
          near = pulse(1, 3.8, 8.74, 11.1);
        x = mix(0.73 * w, whale - 99 + sin(u * 2) * 12, near);
        y = mid - h * 0.16 + sin(u * 1.45) * h * 0.19;
        roll = TAU * A(5.3, 6.7);
        angle = PI * near;
        break;
      }
      case "hole": {
        const escape = A(7.98, 9.78),
          a = PI + u * (1.12 + 0.083 * u);
        const R = mix(w * 0.35, r * 0.77, A(0.8, 8));
        x = mix(cx + R * cos(a), w * 0.941, escape);
        y = mix(cy + sin(a) * min(R * 0.6, h * 0.32), h * 0.17, escape);
        z = 0.98 - 0.54 * A(1, 8) + 0.73 * escape;
        boost = pulse(7.76, 8.3, 9.5, 10.36);
        if (seed % 2) {
          const f = pulse(7.45, 8.2, 8.6, 9.38);
          z *= 1 - f;
          if (u > 8.38) {
            x = mix(w * 0.12, w * 0.89, A(8.38, 10.46));
            y = h * 0.31;
          }
          front = () => {
            if (f) ring(x, y, 6 + f * 22, 0.6, ice, f, 0.87);
          };
        }
        break;
      }
      case "comets": {
        const follow = pulse(1, 3.42, 8.65, 11.2);
        x = mix(w * 0.86, mix(w + 90, -155, u / 12.46) + 44, follow);
        y =
          h * (0.21 + u / 25) +
          h * 0.28 * sin(u * 3.4) * pulse(3.41, 4.35, 7.88, 9.82);

        roll = TAU * A(4, 5.28);
        break;
      }
      case "ocean": {
        const a = pulse(1.7, 3.8, 8.41, 10.78);
        x = mix(0.88 * w, cx - r * 1.97, a);
        y = mix(h * 0.21, h * (0.51 + 0.16 * sin(t * 1.2)), a);
        angle = 0;
        open = a;
        front = () => {
          if (a > 0.06) {
            for (let j = 1; j <= 16; j++) {
              const Y =
                sin((t - j * 0.041) * 1.8) * r * 0.58 +
                8 * sin((t - j * 0.041) * 5);
              const start = -sqrt(max(0, (r * 1.22) ** 2 - Y * Y));
              stroke(
                cx + start,
                cy + Y,
                cx + start + 8,
                cy + Y,
                ice,
                (1 - j / 17) * 0.65,
              );
            }
            scan(cx - r * 0.95, cy + sin(t * 1.8) * r * 0.58);
            const f = pulse(4.18, 6.21, 7.24, 8.35);
            drone(
              mix(x, cx + 0.48 * r, f),
              mix(y, cy - r * 0.78, f) - 15 * sin(PI * f),
              t * 3,
            );
          }
        };
        break;
      }
      case "binary": {
        const b = (u - 1.5) * 1.44;
        const [sx, sy] = pair(u, seed, r);
        const side = sin(b),
          loop = sin(2 * b);
        x = cx + sx * 1.86 * side - 0.33 * sy * loop;
        y = cy + sy * 1.4 * side + 0.77 * r * loop;
        occluded = cos(b) < 0 && u > 2.42 && u < 10.38;
        z = 0.88 + 0.16 * cos(b);
        boost = abs(cos(b)) ** 8;
        roll = TAU * A(6.6, 7.81);
        break;
      }
      case "fleet": {
        const b = A(8, 10.15);
        route(
          [0, 0.09, 0.75],
          [3, 0.27, 0.25],
          [5, 0.74 - 154 / w, 0.5],
          [7.12, 0.74, 0.5 - 31 / h],
          [7.95, 0.82, 0.5],
          [10, 0.96, 0.46],
        );
        z = 1 - b;
        boost = pulse(6.7, 7.94, 9.7, 10.24);
        angle = 0;
        if (u > 10.15) {
          x = w * 0.06;
          y = h * 0.5;
          z = A(10.16, 11.48);
        }
        break;
      }
      case "eclipse": {
        const a = pulse(0.64, 4, 8.5, 10.82);
        x = mix(w * 0.89, cx, a);
        y = mix(h * 0.26, cy, a);
        angle = 0.1 * sin(t);
        z = 0.94 - 0.34 * a;
        front = () => {
          if (a > 0.9) {
            halo(x, y, 17, ice, 0.4 + 0.28 * sin(8 * t));
            sparkle(x + 9, y, 5, white);
          }
        };
        break;
      }
      case "rocks": {
        x = w * (0.5 - 0.398 * cos((u - 1.1) * 0.674));
        y = h * (0.5 + 0.32 * sin(u * 2.13 + phase));
        roll = TAU * A(4, 5.3);

        back = () => {
          if (!run.laser) return;
          const { a, b, time } = run.laser;
          if (t - time < 0.14) beam(x, y, a, b, red);
          burst(a, b, (t - time) * 1.78);
        };
        break;
      }
      case "spiral": {
        const a = u * 1.61,
          d = 1 - A(1, 9.44);
        x = cx + cos(a) * d * min(0.32 * w, r * 6);
        y = cy + sin(a) * d * h * 0.34;
        z = 0.1 + 1.15 * d;
        roll = TAU * A(3, 5);
        if (u > 9.44) z += 0.9 * A(9.44, 11.6);
        break;
      }
      case "nova": {
        route(
          [0, 0.13, 0.8],
          [3.6, 0.47, 0.29],
          [4.72, 0.44, 0.74],
          [6.68, 0.083, 0.46],
          [9.2, 0.89, 0.16],
          [10.6, 0.93, 0.69],
        );
        boost = pulse(4, 4.75, 8.9, 10.4);

        front = () => {
          if (u > 2.42 && u < 4.2 && sin(u * 15) > -0.3) {
            box(x, y - 23, 3, 6, red);
            box(x, y - 15, 3, 2, white);
          }
        };
        break;
      }
      case "gate": {
        const b = A(1.25, 5.56),
          exit = A(6.84, 10.56);
        x = u < 6.43 ? mix(0.12, 0.64, b) * w : mix(0.079, 0.91, exit) * w;
        y = mid + 0.29 * h * sin(turn) * (1 - b + exit);
        z = 1 - b + exit;
        roll = TAU * b;
        angle = 0;
        boost = b - exit;
        back = () => {
          const f = pulse(6, 7.33, 9, 10.37);
          if (f)
            for (let j = 0; j < 9; j++)
              ring(
                w * 0.079,
                mid,
                (21 + j * 2) * f,
                0.22,
                j % 2 ? white : style.jet,
                f * 0.7,
                0.42,
              );
        };
        break;
      }
      case "pirates": {
        route(
          [0, 0.18, 0.7],
          [2.4, 0.74, 0.26],
          [4.3, 0.87, 0.82],
          [6.4, 0.39, 0.18],
          [8, 0.29, 0.72],
          [10.6, 0.89, 0.38],
        );

        roll = TAU * A(4.7, 5.63);
        back = () => {
          run.foes.forEach(([a, b], i) => {
            const hit = i ? 7.4 : 9.61;
            if (u < hit) {
              ship(a, b, t, i ? 0.79 : 0.97, atan2(y - b, x - a));
              halo(a, b, 13, red, 0.66);
              if (u > hit - 0.32) beam(x, y, a, b, ice);
            } else if (run.debris[i]) burst(...run.debris[i], (u - hit) * 1.58);
          });
          for (const s of run.shots)
            beam(s.a - 0.034 * s.v, s.b - 0.034 * s.q, s.a, s.b, red);
        };
        break;
      }
      case "sos": {
        const a = w * (0.85 - 0.027 * u),
          b = h * (0.59 + 0.17 * sin(u));
        route(
          [0, 0.14, 0.8],
          [2.5, 0.4, 0.24],
          [5, 0.68, 0.32],
          [7, 0.66, 0.29],
          [10, 0.88, 0.72],
        );
        angle = 0;
        open = pulse(3.2, 4, 6.6, 7.55);
        front = () => {
          if (u < 6.56) {
            const f = A(4.42, 6.56),
              X = mix(a, x, f),
              Y = mix(b, y + 4, f);
            if (u < 4.2) ring(X, Y, 9 + 13 * (u % 1), 0, red, 1 - (u % 1), 1);
            if (open)
              for (let j = -6; j <= 6; j++)
                stroke(x, y + 3, X + j, Y, ice, 0.24 * open);
            human(X, Y, 1.31 - 0.7 * f, u * 1.51 - 0.25);
          } else if (u < 7.4) sparkle(x, y + 9, 8, green);
        };
        break;
      }
      case "refuel": {
        const L = w * 0.69;
        const f = pulse(1, 4.35, 7.96, 9.82);
        const spring = pulse(4.18, 4.52, 4.56, 5.08);
        x = mix(0.14 * w, L - 39 - [17, 16, 18, 16, 15][id] + 3 * spring, f);
        y = mix(0.22 * h, mid, f);
        angle = PI * A(8.05, 8.95);
        dead = pulse(4.37, 4.5, 7.71, 8.14);
        back = () => {
          dock(L, mid);
          box(L - 29, mid - 20, 32, 8, navy);
          for (let j = 0; j < 7; j++)
            box(
              L - 27 + j * 4,
              mid - 18,
              3,
              4,
              j < 7 * A(4.37, 7.75) ? green : steel,
            );
          const extend = pulse(3.68, 4.35, 7.66, 8.05);
          if (extend) {
            const len = round((12 - 3 * spring) * extend);
            for (let j = 0; j < len; j++)
              box(L - 27 - j, mid - 3, 1, 7, j % 3 ? steel : navy);
            box(L - 29 - len, mid - 4, 4, 9, white);
          }
          if (dead) {
            const nozzle = x + [17, 16, 18, 16, 15][id];
            box(nozzle - 4, mid - 3, 6, 6, steel);
            stroke(nozzle - 4, mid, nozzle + 1, mid, green);
            sparkle(nozzle, mid, 3, green, 0.44 + 0.34 * sin(t * 5));
          }
        };
        break;
      }
      case "contact": {
        const a = pulse(0.64, 3.06, 8.91, 10.87);
        x = mix(0.1, 0.42, a) * w;
        y = mid + sin(t * 1.72) * 8;
        angle = 0;
        back = () => {
          const X = w * (1 - 0.37 * a),
            Y = mid + cos(t * 1.72) * 8;
          disc(X, Y - 8, 15, 0x63ddb4, 1, 11);
          disc(X, Y, 31, navy, 1, 8);
          disc(X, Y - 2, 28, 0xa599df, 1, 6);
          for (let j = -3; j <= 3; j++)
            disc(X + j * 7, Y + 1, 2, (j + floor(t * 5)) % 3 ? green : white);
          const rhythm = [
            [0, 0.22, 0.71],
            [0, 0.49, 0.68, 1.04],
            [0, 0.21, 0.42, 0.89],
          ][seed % 3];
          for (const start of [2.26, 5.94])
            for (const reply of [false, true])
              for (const beat of rhythm) {
                const age = u - start - beat - (reply ? 1.66 : 0);
                if (age < 0 || age > 0.62) continue;
                const sx = reply ? x : X,
                  sy = reply ? y : Y,
                  col = reply ? ice : green;
                sparkle(sx, sy, 7, col, 1 - age / 0.62);
                ring(
                  sx,
                  sy,
                  age * min(186, w * 0.42),
                  0,
                  col,
                  (1 - age / 0.62) * a,
                  0.58,
                );
              }
        };
        break;
      }
      case "failure": {
        route(
          [0, 0.11, 0.73],
          [3, 0.46, 0.23],
          [6, 0.64, 0.74],
          [8, 0.73, 0.47],
          [10.4, 0.94, 0.18],
        );
        angle = TAU * 1.98 * A(2.42, 6.32);
        dead = pulse(2.58, 2.77, 7.8, 8.48);
        boost = pulse(8, 8.6, 9.4, 10.2);
        front = () => {
          const a = x + style.stern * 1.17 * cos(heading),
            b = y + style.stern * 1.17 * sin(heading);
          run.smoke ??= [];
          if (dead && t - (run.emitted ?? -1) > 0.032) {
            run.emitted = t;
            for (let j = 0; j < 3; j++) {
              const angle = heading + 0.55 * sin(t * 97 + j * 4),
                speed = 51 + j * 24;
              run.smoke.push({
                a,
                b,
                t,
                vx: -cos(angle) * speed + (0.28 * dx) / max(dt, 0.016),
                vy: -sin(angle) * speed + (0.28 * dy) / max(dt, 0.016),
                spark: j > 0,
              });
            }
          }
          run.smoke = run.smoke.filter((p) => t - p.t < 0.75);
          for (const p of run.smoke) {
            const f = (t - p.t) / 0.75,
              X = p.a + p.vx * f * 0.75,
              Y = p.b + p.vy * f * 0.75;
            if (p.spark) dot(X, Y, amber, 1 - f);
            else disc(X, Y, 2 + 6 * f, steel, 0.49 * (1 - f));
          }
          const f = pulse(3.49, 5.93, 8, 8.72);
          if (f) {
            const X = mix(x, a - 14 * cos(heading), f),
              Y = mix(y, b - 14 * sin(heading), f) - 20 * sin(f * PI) - 6;
            drone(X, Y, t * 5);
            if (f > 0.9) beam(X, Y, a, b, amber);
          }
        };
        break;
      }
      case "race": {
        const v = A(1.11, 9.51);
        x = mix(0.071, 0.94, v) * w;
        y = mid + 0.19 * h * sin(u * 2.15 + phase);
        roll = TAU * A(3.53, 4.51);
        boost = v;
        angle = 0.24 * cos(u * 2.15 + phase);
        back = () => {
          for (let j = 0; j < 4; j++) {
            const X = (0.25 + j * 0.21) * w;
            for (const d of [-1, 1]) {
              box(X, mid + d * (mid - 8) - 7, 5, 15, steel);
              sparkle(X, mid + d * (mid - 15), 5, x > X ? green : amber);
            }
          }
          const racers = [[x, y]];
          for (const d of [-1, 1]) {
            const a =
              w *
              (0.11 +
                0.84 * A(0.54, seed % 3 === 0 && d > 0 ? 8.21 : 10.15) +
                0.025 * sin(t * 2 + d));
            const b = mid + d * h * 0.32;
            ship(a, b, t, 0.8, 0);
            racers.push([a, b]);
          }
          if (!run.finish && u > 4) {
            const winner = racers.findIndex(([a]) => a >= w * 0.88);
            if (winner >= 0) run.finish = { winner, t };
          }
          if (run.finish && t - run.finish.t < 0.75) {
            const [a, b] = racers[run.finish.winner],
              f = (t - run.finish.t) / 0.75;
            sparkle(a, b - 12, 9, amber, 1 - f);
            ring(a, b, 14 + f * 21, 0, amber, 1 - f, 0.72);
          }
        };
        break;
      }
      case "mine": {
        const L = w * 0.66,
          work = pulse(3, 3.55, 7, 7.52);
        x = w * (0.15 + 0.28 * pulse(0.2, 3.1, 8.7, 10.72));
        y = mid + 0.15 * h * sin(u * 1.64);
        angle = 0;
        open = pulse(3.8, 4.31, 8.7, 9.23);
        front = () => {
          for (let j = 0; j < 9; j++) {
            const age = u - (3.63 + j * 0.42 + 1.62);
            if (age >= 0 && age < 0.29) {
              halo(x, y, 15, green, 0.88 * (1 - age / 0.29));
              sparkle(x, y, 5, green, 1 - age / 0.29);
            }
          }
        };
        back = () => {
          globe(L, mid, 32 - round(A(3, 8) * 14), "stone", t);
          if (work) {
            const a = L - (32 - round(A(3, 8) * 14)) + 1,
              b = mid + sin(u * 2) * 9;
            beam(x + 9, y, a, b, amber);
            burst(a, b, (u * 3) % 1);
          }
          for (let j = 0; j < 9; j++) {
            const f = clamp((u - 3.63 - j * 0.42) / 1.62);
            if (!f || f === 1) continue;
            const X = mix(L - (32 - round(A(3, 8) * 14)), x, f),
              Y = mix(mid, y, f) + sin(PI * f) * sin(j * 8) * 31;
            halo(X, Y, 10, green, 0.48);
            for (let i = -4; i <= 4; i++)
              stroke(
                X - 3 + abs(i) * 0.75,
                Y + i,
                X + 3 - abs(i) * 0.75,
                Y + i,
                i > 0 ? green : ice,
              );
          }
        };
        break;
      }
      case "wreck": {
        const a = pulse(0.36, 3.2, 8.32, 10.71);
        x = mix(0.096, 0.43, a) * w;
        y = h * (0.47 + 0.31 * sin(u * 0.95));
        angle = 0;
        back = () => {
          const L = w * 0.69,
            dy = sin(t * 0.7) * 8;
          for (let i = -77; i < 78; i++) {
            const Y = mid + dy + 0.19 * i;
            const H =
              abs(i) < 9
                ? 0
                : round(
                    (17 + 8 * cos(i * 0.09)) * (0.52 + 0.48 * cos(i * 0.019)),
                  );
            if (H > 1) {
              stroke(L + i, Y - H, L + i, Y + H, navy);
              stroke(L + i, Y - H, L + i, Y - 2, i % 11 ? 0x514967 : steel);
              dot(L + i, Y - H, i % 7 ? steel : white);
              if (i % 6 === 0) dot(L + i, Y - 4, i % 5 ? amber : red);
              if (i % 9 < 3 && i % 9 >= 0)
                stroke(L + i, Y - H + 2, L + i, Y - H + 5, steel);
              if (i % 19 === 0) stroke(L + i, Y - 2, L + i, Y + H, steel);
            }
          }
          for (const d of [-1, 1]) {
            const a = L + d * 32,
              b = mid + dy + d * 6;
            for (let i = 0; i < 32; i++)
              stroke(
                a + d * i,
                b - 10 - i * 0.63,
                a + d * i,
                b - 4 - i * 0.38,
                i % 8 ? 0x564f75 : steel,
              );
            disc(a, b, 10, navy);
            disc(a, b - 1, 8, steel);
            disc(a, b - 1, 6, navy);
            disc(a, b - 1, 3, red, 0.4 + 0.4 * sin(5 * t));
          }
          for (let j = 0; j < 23; j++)
            disc(
              L + sin(j * 4 + t * 0.12) * 92,
              mid + cos(j * 21 + t * 0.31) * 45,
              j % 4,
              steel,
              0.74,
            );
          const spot = L + sin(u * 2) * 57;
          for (let j = -54; j <= 54; j += 9) {
            const k = clamp(1 - abs(L + j - spot) / 18);
            if (abs(j) > 8 && k) {
              const sy = mid + dy + 0.19 * j;
              box(L + j - 3, sy - 7, 7, 5, amber, k);
              box(L + j - 2, sy - 6, 5, 3, navy, k);
              stroke(L + j - 3, sy, L + j + 2, sy + 3, ice, k);
            }
          }
          scan(spot, mid + dy, 0xffeca3);
        };
        break;
      }
      case "jelly": {
        const L = w * (0.64 + 0.16 * cos(u * 0.88)),
          b = mid - 16 + sin(t * 1.9) * 14;
        x = L - w * 0.21 + 0.125 * w * sin(u * 1.42);
        y = mid + 0.28 * h * sin(u * 1.36);
        const grab = pulse(3.27, 5.04, 5.7, 7.51);
        x = mix(x, L - 30, grab);
        shield = grab;
        roll = TAU * A(5.41, 6.9);
        boost = pulse(5.5, 6.1, 7, 7.6);
        back = () => {
          halo(L, b, 63, 0xc45aff, 0.69);
          for (let j = -5; j <= 5; j++) {
            let a = L + j * 5,
              B = b;
            for (let i = 1; i <= 38; i++) {
              const f = i / 38,
                q = f * f * grab * (j < 0 ? 1 : 0.33);
              const X = mix(
                L + j * (5 + f * 2) + sin(f * 8 + t * 4 + j) * f * 11,
                x,
                q,
              );
              const Y = mix(b + f * (44 + 14 * cos(j * 3)), y + j, q);
              const dist = hypot(X - x, Y - y);
              if (grab > 0.18 && dist < 22) {
                const contact = atan2(B - y, a - x);
                const tx = x + 22 * cos(contact),
                  ty = y + 22 * sin(contact);
                stroke(a, B, tx, ty, ice);
                sparkle(tx, ty, 3, ice);
                break;
              }
              stroke(a, B, X, Y, j % 2 ? 0xfb7cee : ice, 1 - 0.49 * f);
              a = X;
              B = Y;
            }
          }
          const R = round(31 + 4 * sin(t * 3));
          for (let i = -R; i <= R; i++) {
            const Y = b - 23 * sqrt(1 - (i / R) ** 2);
            stroke(L + i, Y, L + i, b + 3 * sin(i * 0.57), 0xce68ef, 0.76);
            dot(L + i, Y, white);
            dot(L + i, b + 3 * sin(i * 0.57), ice);
          }
          for (let j = -3; j <= 3; j++)
            sparkle(L + j * 7, b - 9 + cos(j) * 4, 3, ice);
        };
        break;
      }
      case "landing": {
        const ground = h - 22;
        const land = pulse(0.85, 4, 8.64, 10.82);
        x = w * (0.13 + 0.39 * A(0.31, 4) + 0.363 * A(8.83, 10.86));
        const compression = 4 * pulse(3.95, 4.14, 4.21, 4.62);
        y = mix(0.22 * h, ground - 17, land) + compression;
        angle = 0;
        open = pulse(4.62, 4.98, 7.89, 8.61);
        dead = pulse(4, 4.2, 8.48, 8.7);
        back = () => {
          globe(w * 0.76, h * 0.24, 19, "ice", t);
          halo(w * 0.21, ground - 20, 58, 0xff8f58, 0.61);
          disc(w * 0.21, ground - 21, 11, 0xffda8c);
          for (let j = 0; j < w; j++) {
            const rise =
              (0.5 + 0.5 * cos(j * 0.074) + 0.27 * sin(j * 0.16)) *
              25 *
              clamp(abs(j - m) / (w * 0.3));
            const ridge =
              ground - 5 - round(rise + sin(j * 0.37) * 1.76 + sin(j * 2.7));
            const distant =
              ground -
              24 +
              round(6 * sin(j * 0.056) + 4 * cos(j * 0.18) + 2 * sin(j * 0.57));
            stroke(j, distant, j, ground, 0x513259);
            dot(j, distant, 0xba606a);
            stroke(
              j,
              ridge,
              j,
              ground,
              cos(j * 0.074 + 1) > 0 ? 0x914657 : 0x763450,
            );
            stroke(j, ridge, j, ridge + 2, 0xce6860);
            dot(j, ridge, 0xf89669);
            stroke(j, ground - 4 + sin(j * 0.12) * 3, j, ground, 0x9e504e);
            stroke(j, ground, j, h, 0xbb6054);
            dot(j, ground, 0xffce88);
            dot(j, ground + 3 + abs(13 * sin(j * 6.79)), 0x754153);
          }
          for (let q = 0; q < 23; q++) {
            const a = (q * 149.78) % w,
              b = ground + 6 + (q % 12);
            disc(a, b, 3 + (q % 8), 0x7d3942, 0.66, 1 + (q % 2));
            stroke(a - 3, b + 2, a + 3, b + 2, 0xffaa71);
          }
          if (land > 0.1 && land < 0.99)
            for (let q = 0; q < 47; q++) {
              const f = (t * 1.7 + q * 0.17) % 1;
              dot(
                x + (q % 2 ? 1 : -1) * f * 50,
                ground - sin(f * PI) * (q % 11),
                0xffbd78,
                1 - f,
              );
            }
          if (land > 0.45)
            for (const d of [-1, 1]) {
              stroke(
                x + d * 5,
                y + 4,
                x + d * 11,
                y + (17 - compression) * land,
                white,
              );
              stroke(
                x + d * 11 - 3,
                y + (17 - compression) * land,
                x + d * 11 + 3,
                y + (17 - compression) * land,
                steel,
              );
            }
          if (u > 4.92 && u < 8.57) {
            const v = pulse(4.92, 5.94, 7.07, 8.57);
            stroke(x, y + 4, x + 21, ground, steel);
            human(
              x + v * 42,
              mix(y, ground - 6, clamp(v * 2)),
              1,
              0,
              sin(u * 15) * 0.71,
            );
          }
          if (u > 5.95) {
            const a = w * 0.52 + 46,
              Y = ground - 23 * A(5.95, 6.53);
            stroke(a, ground, a, Y, white);
            if (u > 6.49)
              for (let j = 0; j < 13; j++)
                stroke(
                  a + j,
                  Y + sin(t * 3 + j * 0.33),
                  a + j,
                  Y + 7 + sin(t * 3 + j * 0.33),
                  j < 4 ? ice : red,
                );
          }
        };
        break;
      }
    }
    const edge = A(0.05, min(2.9, 2.25 / speed)) * (1 - A(9.46, 11.42));
    x = mix(px, x, edge);
    y = mix(py, y, edge);
    z = mix(1, z, name === "fleet" ? pulse(0, 2, 10.33, 11.42) : edge);
    state = step({
      t,
      u,
      slot,
      name,
      x,
      y,
      z,
      id,
      seed,
      cx,
      cy,
      r,
      tempo: variant.tempo,
    });
    run = state.run;
    x = state.x;
    y = state.y;
    shield = max(shield, state.flash);

    boost *= edge;
    const dx = x - prevX,
      dy = y - prevY;
    const velocity = reset ? 0 : hypot(dx, dy) / dt;
    let target = velocity > 6 ? atan2(dy, dx) : heading;
    // Turn into the velocity on approach/departure. Hold the nose on target
    // only during a sideways manoeuvre, docking or controlled tumble.
    const tumble = name === "failure" && u > 2.4 && u < 6.45;
    if (
      angle !== null &&
      edge > 0.53 &&
      (tumble || velocity < 19 || cos(target - angle) > -0.15)
    )
      target = angle;
    if (reset) {
      heading = 0;
      trail.length = 0;
    }
    const diff = atan2(sin(target - heading), cos(target - heading));
    const limit = reset ? 0 : dt * style.turn;
    heading += max(-limit, min(limit, diff));
    prevX = x;
    prevY = y;
    last = t;
    const forward =
      velocity > 4
        ? clamp((cos(heading) * dx + sin(heading) * dy) / hypot(dx, dy))
        : 0;
    const thrust =
      clamp(0.17 + forward * (0.37 + velocity / 320) + boost * 0.6) *
      (1 - dead);
    const color = blend(style.jet, white, 0.43 * boost);
    const cs = cos(heading),
      sn = sin(heading);
    function point(a, b) {
      return [x + z * (a * cs - b * sn), y + z * (a * sn + b * cs)];
    }
    const stern = style.stern * (id === 0 ? 1.23 : 1.16);
    const [ex, ey] = point(stern, 0);
    if (z < 0.1 || dead > 0.95) trail.length = 0;
    else trail.push([ex, ey, t]);
    const life = 0.37 + 0.72 * pulse(1, 3, 9, 11) * (name === "spiral" ? 1 : 0);
    while (trail.length && t - trail[0][2] > life) trail.shift();
    function pilot() {
      if (z < 0.09) return;
      for (let j = 1; j < trail.length; j++) {
        const bend = ([a, b]) => {
          if (name !== "hole") return [a, b];
          const X = a - cx,
            Y = b - cy,
            k =
              ((0.86 * r * r) / (X * X + Y * Y + r * r)) *
              pulse(0.3, 1.9, 9, 11);
          return [cx + X * cos(k) - Y * sin(k), cy + X * sin(k) + Y * cos(k)];
        };
        const [a, b] = bend(trail[j - 1]),
          [X, Y] = bend(trail[j]);
        if (hypot(a - X, b - Y) < w * 0.23) {
          const opacity =
            (1 - (t - trail[j][2]) / life) *
            (name === "spiral" ? 0.92 : thrust * 0.66);
          if (name === "spiral") stroke(a, b + 1, X, Y + 1, navy, opacity);
          stroke(a, b, X, Y, color, opacity);
        }
      }
      for (const side of style.ports) {
        const [a, b] = point(
          stern,
          side * (id === 0 ? 1.23 : 1.16) * cos(roll),
        );
        const len = (8 + 17 * thrust + sin(t * 39) * 2) * z * thrust;
        halo(a, b, len * 0.86, color, 0.75);
        for (let j = 0; j < len; j++) {
          dot(a - j * cs, b - j * sn, color, 1 - j / len);
          dot(a - j * cs - sn, b - j * sn + cs, white, 1 - j / len);
        }
      }
      if (id === 4) {
        for (let j = 0; j < 4; j++) {
          const a = t * 3 + (j * PI) / 2;
          dot(x + cos(a) * 15 * z, y + sin(a) * 11 * z, green);
        }
      }
      if (abs(diff) > 0.37 && !dead) {
        const s = Math.sign(diff);
        stroke(
          ...point(-6, s * 4),
          ...point(-6, s * (10 + 2 * sin(46 * t))),
          ice,
        );
      }
      render(
        id,
        x,
        y,
        heading,
        roll + 0.08 * sin(turn * 1.35) + max(-1, min(1, diff)) * 0.23,
        z,
        name === "eclipse" ? pulse(7.85, 8.45, 8.88, 9.57) : 0,
      );
      if (z > 0.52) {
        if (id === 1 || id === 3) {
          const [a, b] = point(-4, -5);
          stroke(a, b, a + sin(t * 3) * 3, b - 6, steel);
          dot(a + sin(t * 3) * 3, b - 6, white);
        }
        for (const d of [-1, 1])
          if (sin(t * 7 + d) > 0.31)
            sparkle(...point(-7, d * 6), 3, d > 0 ? red : green);
        if (open > 0.1) {
          box(x - 4, y - 2, 9, 6, steel);
          box(x - 4, y - 2, 9, round(6 * open), navy);
          stroke(x - 4, y - 2, x + 4, y - 2, steel);
          stroke(x - 4, y - 2 + 6 * open, x + 4, y - 2 + 6 * open, amber);
        }
        if (shield) {
          if (state.flash > 0.06)
            sparkle(
              x - 19 * cos(state.angle),
              y - 19 * sin(state.angle),
              6,
              white,
              state.flash,
            );
          halo(x, y, 28, ice, 0.24 * shield);
          for (let j = 0; j < 2; j++)
            ring(x, y, 20 + j, heading, ice, shield * (0.85 - 0.24 * j), 0.85);
        }
        if (!dead) {
          const f = pulse(
            1,
            2.7,
            id === 3 ? 6.26 : 4.35,
            id === 3 ? 7.03 : 5.07,
          );
          if (
            f > 0 &&
            id === 3 &&
            !occluded &&
            ![
              "rings",
              "ocean",
              "binary",
              "whale",
              "gate",
              "spiral",
              "fleet",
            ].includes(name) &&
            name !== "landing" &&
            name !== "failure" &&
            name !== "refuel"
          ) {
            for (const d of id === 3 ? [-1, 1] : [1]) {
              const a = x + d * (25 + sin(t * 2) * 8) * f,
                b = y + d * f * (17 + 3 * cos(t * 4 + d));
              drone(a, b, t * 4);
            }
          }
        }
      }
    }
    return { x, y, z, occluded, pilot, back, front, run, jet: style.jet };
  };
}
