// Geometry shared by the pixel renderer and the flight controller.
const { sin, cos, hypot, min, max, sign, sqrt, exp, PI } = Math;
const clamp = (x) => max(0, min(1, x));
export function pair(u, seed, r) {
  const a = (u - 6) * 0.17 + seed * 0.033;
  return [cos(a) * r * 1.82, sin(a - 0.2) * r * 0.61];
}
export function fragments(u, w, h) {
  const v = clamp(u / 12.46),
    a = clamp((u - 3.43) / 2.03),
    split = a * a * (3 - 2 * a);
  return [-1, 0, 1]
    .filter((j) => !j || split)
    .map((j) => ({
      j,
      x: w + 90 - (w + 245) * v + Math.abs(j) * split * 54,
      y: h * (0.23 + v * 0.5 + j * split * 0.27),
      r: j ? 5 : 10 - Math.round(4 * split),
    }));
}
export function waveRadius(u, w, r) {
  return max(4.54 * r, w * 0.63) * sqrt(clamp((u - 4.1) / 7.8));
}
export function belt(w, h, seed) {
  let state = 778 + seed;
  const rng = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: 65 }, (_, i) => {
    const a = rng(),
      b = rng(),
      v = rng(),
      r = Math.round(2 + v ** 5 * 13);
    return {
      i,
      r,
      speed: 36 + 182 * v,
      depth: r >= 8,
      at(u, t) {
        return [
          ((((a * (w + 70) - u * (36 + 182 * v)) % (w + 70)) + w + 70) %
            (w + 70)) -
            35,
          b * h + sin(t * 0.7 + i) * 8,
        ];
      },
    };
  });
}
// Closest approach of two moving objects on this integration step.
// Testing the segment also catches fragments that cross the shield between frames.
function nearest(a, b, x, y) {
  const dx = x - a,
    dy = y - b;
  const k = clamp(-(a * dx + b * dy) / (dx * dx + dy * dy || 1));
  return hypot(a + k * dx, b + k * dy);
}
export function controller(w, h) {
  let old,
    run,
    ox = 0,
    oy = 0,
    vx = 0,
    vy = 0,
    flash = 0,
    angle = 0;
  const mass = [0.8, 1, 1.55, 1.12, 0.92];
  return function step({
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
    tempo,
  }) {
    let dt = old ? t - old.t : 0;
    if (!old || dt <= 0 || dt > 0.3) {
      old = { x, y, t, vx: 0, vy: 0 };
      dt = 0;
      run = null;
      ox = oy = vx = vy = flash = 0;
    }
    if (!run || slot !== run.slot || name !== run.name)
      run = {
        slot,
        name,
        rocks: name === "rocks" ? belt(w, h, seed) : [],
        contacts: new Map(),
        spent: new Set(),
        shots: [],
        debris: [],
        wave: null,
      };
    const { contacts, spent, rocks } = run;
    const dx = dt ? (x - old.x) / dt : 0,
      dy = dt ? (y - old.y) / dt : 0;
    const hull = 15 * z;
    flash *= exp(-dt * 5.7);
    const hit = (nx, ny, power) => {
      const l = hypot(nx, ny) || 1;
      angle = Math.atan2(ny, nx);
      flash = 1;
      vx += ((nx / l) * power) / mass[id];
      vy += ((ny / l) * power) / mass[id];
    };
    function contact(key, a, b, range, impulse) {
      const rx = x + ox - a,
        ry = y + oy - b;
      const prev = contacts.get(key);
      contacts.set(key, [rx, ry]);
      if (spent.has(key)) return;
      const d =
        prev && Math.abs(prev[0] - rx) < w * 0.5
          ? nearest(...prev, rx, ry)
          : hypot(rx, ry);
      if (d <= range) {
        hit(rx, ry, impulse);
        spent.add(key);
      }
    }
    let steer = 0;
    if (name === "rocks" && u > 1 && u < 10.8) {
      // Forecast seven candidate lanes. Only the near layer can hit the hull.
      const near = rocks.filter((a) => a.depth);
      if (u > 2.55 && u < 9.76 && (!run.laser || t - run.laser.time > 1.3)) {
        let target,
          range = Math.min(170, w * 0.3);
        for (const rock of near) {
          const [a, b] = rock.at(u, t);
          const rx = a - x - ox,
            ry = b - y - oy,
            d = hypot(rx, ry);
          if (
            d < range &&
            d > hull + rock.r &&
            rx * dx + ry * dy > 0 &&
            a > 0 &&
            a < w
          ) {
            range = d;
            target = { a, b, time: t, rock };
          }
        }
        if (target) {
          run.laser = target;
          rocks.splice(rocks.indexOf(target.rock), 1);
          near.splice(near.indexOf(target.rock), 1);
        }
      }
      let best = Infinity;
      for (const offset of [0, -19, 19, -37, 37, -56, 56]) {
        let score = Math.abs(offset) * 0.12 + Math.abs(offset - oy) * 0.11;
        for (const ahead of [0.12, 0.26, 0.4, 0.55]) {
          const future = u + ahead * tempo;
          const shipX = w * (0.5 - 0.398 * cos((future - 1.1) * 0.674));
          const shipY =
            h * (0.5 + 0.32 * sin(future * 2.13 + seed * 1.43)) + offset;
          if (shipY < 16 || shipY > h - 16) score += 28;
          for (const rock of near) {
            const [ax, ay] = rock.at(future, t + ahead);
            score +=
              max(0, hull + rock.r + 7 - hypot(shipX - ax, shipY - ay)) *
              (1 - ahead);
          }
        }
        if (score < best) {
          steer = offset;
          best = score;
        }
      }
      for (const rock of near) {
        const [a, b] = rock.at(u, t);
        contact(rock.i, a, b, rock.r + hull + 4, 87);
      }
    }
    if (name === "comets" && u > 3.43 && u < 10)
      for (const obj of fragments(u, w, h))
        contact(obj.j, obj.x, obj.y, hull + obj.r + 5, 118);
    if (name === "nova" && u > 4.1) {
      const a = x + ox - cx,
        b = y + oy - cy;
      const distance = hypot(a, b / 0.46) - waveRadius(u, w, r) - hull;
      if (
        !spent.has("nova") &&
        distance <= 0 &&
        (run.wave === null || run.wave > 0)
      ) {
        hit(a, b / (0.46 * 0.46), min(455, w * 0.66));
        spent.add("nova");
      }
      run.wave = distance;
    }
    if (name === "pirates") {
      const foes = [-1, 1].map((d) => {
        const sweep = clamp((u - 1) / 4);
        return d < 0
          ? [
              w * (0.18 + 0.34 * sweep + 0.18 * cos(u * 1.17)),
              h * (0.53 + 0.27 * sin(u * 1.96)),
            ]
          : [
              w * (0.84 - 0.38 * sweep + 0.1 * cos(u * 0.94)),
              h * (0.31 + 0.14 * cos(u * 2.7)),
            ];
      });
      for (const [i, [a, b]] of foes.entries()) {
        const end = i ? 7.4 : 9.61;
        if (u > end) {
          if (!run.debris[i]) run.debris[i] = [a, b];
          continue;
        }
        const period = i ? 2.16 : 1.41;
        const cycle = Math.floor((u - 1.5) / period);
        const key = i + ":" + cycle;
        if (cycle >= 0 && !spent.has(key)) {
          spent.add(key);
          const aim = i ? 0.31 : 0.04,
            speed = w * (i ? 0.69 : 0.93);
          const tx = x + dx * aim - a,
            ty = y + dy * aim - b,
            len = hypot(tx, ty) || 1;
          run.shots.push({
            a,
            b,
            v: (tx * speed) / len,
            q: (ty * speed) / len,
            key,
            born: t,
          });
        }
      }
      run.foes = foes;
      run.shots = run.shots.filter((s) => {
        s.a += dt * s.v;
        s.b += dt * s.q;
        contact("shot" + s.key, s.a, s.b, hull + 5, 86);
        return (
          !spent.has("shot" + s.key) &&
          t - s.born < 1.6 &&
          s.a > 0 &&
          s.a < w &&
          s.b > 0 &&
          s.b < h
        );
      });
    }
    const omega = name === "rocks" ? 11 : 6.4;
    // Critically damped return to the intended path after a contact impulse.
    const steps = max(1, Math.ceil(dt * 120)),
      ds = dt / steps;
    for (let n = 0; n < steps; n++) {
      vx += (-omega * omega * ox - 2 * omega * vx) * ds;
      vy += (omega * omega * (steer - oy) - 2 * omega * vy) * ds;
      ox += vx * ds;
      oy += vy * ds;
    }
    old = { x, y, t, vx: dx, vy: dy };
    return {
      x: max(19, min(w - 19, x + ox)),
      y: max(17, min(h - 17, y + oy)),
      flash,
      angle,
      run,
    };
  };
}
