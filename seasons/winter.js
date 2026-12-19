import { models } from "./models.js";
import { citizen } from "./citizen.js";
import { casts } from "./staging.js";

const { sin, cos, PI, round, min, max } = Math;
export function prepare(canvas, make, dark) {
  const { width: w, height: h } = canvas;
  const c = canvas.getContext("2d");
  const actor = models(make, 2, dark, citizen, 12);
  const frost = dark ? "#c4f4ff" : "#ffffff";
  const ink = "#193655";
  const bank = make(w, h);
  const b = bank.getContext("2d");
  const ice = b.createLinearGradient(0, 0, 0, h);
  ice.addColorStop(0, dark ? "#0e264a" : "#69addb");
  ice.addColorStop(0.52, dark ? "#245481" : "#b9edff");
  ice.addColorStop(1, dark ? "#143960" : "#83c7ed");
  b.fillStyle = ice;
  b.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 2) {
    const y = round(15 + 5 * sin(x / 37) + 2 * cos(x / 9));
    b.fillStyle = dark ? "#89b2da" : "#effbff";
    b.fillRect(x, 0, 2, y);
    b.fillStyle = "#699cd1";
    b.fillRect(x, y, 2, 3);
    b.fillStyle = "#ffffff4d";
    b.fillRect(x, h - 4 + 3 * cos(x / 32), 2, 8);
  }
  for (let i = 0; i < w / 6; i++) {
    b.fillStyle = i % 4 ? "#ffffff36" : "#2049751f";
    b.fillRect((i * 197.3) % w, 22 + ((i * 71.2) % (h - 22)), 3 + (i % 16), 2);
  }
  for (let x = 8; x < w; x += 17 + round(7 * cos(x))) {
    const y = round(11 + 5 * sin(x / 37));
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 5; k++) {
        b.fillStyle = k < 2 ? frost : dark ? "#14324c" : "#397286";
        b.fillRect(x - k * 2, y - 25 + j * 7 + k * 2, 4 * k + 2, 2);
      }
    }
  }
  function line(x, y, X, Y, color, width = 2) {
    const steps = max(1, Math.ceil(Math.hypot(X - x, Y - y) / 1.5));
    c.fillStyle = color;
    for (let i = 0; i <= steps; i++)
      c.fillRect(
        round(x + ((X - x) * i) / steps),
        round(y + ((Y - y) * i) / steps),
        width,
        width,
      );
  }
  function oval(x, y, a, d, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, d, 0, 0, PI * 2);
    c.fill();
  }
  function person(id, x, y, dir, u, mode = "walk") {
    const size = min(1, w / 300 + 0.38);
    const sprite = actor(id, dir, u * 5, 0, mode + ":12:5:0", 0);
    oval(x, y, 13 * size, 3, "#122a5555");
    c.drawImage(
      sprite,
      round(x - 30 * size),
      round(y - 48 * size),
      round(62 * size),
      round(62 * size),
    );
  }
  return (time, p, name, clock, breeze, variant) => {
    c.imageSmoothingEnabled = false;
    c.drawImage(bank, 0, 0);
    for (const group of casts(name, clock, variant)) {
      const u = group.u,
        a = (u * PI) / 7.5,
        y = h * 0.7;
      const x = -70 + ((w + 140) * u) / 15;
      const fade = min(1, u / 1.6, (15 - u) / 1.6);
      c.globalAlpha = max(0, fade);
      if (group.name === "ice-hockey") {
        const gap = min(62, w * 0.16);
        const pass = (1 - cos(u * 3.2)) / 2;
        for (const d of [-1, 1]) {
          const px = x + d * gap,
            py = y + d * 14;
          person(d + 1, px, py, (-d * PI) / 2, u, "hold");
          line(px - d * 7, py - 18, px - d * 19, py + 1, ink, 3);
          line(px - d * 19, py + 1, px - d * 24, py + 1, "#e46037", 3);
        }
        oval(
          x + (gap - 23) * (2 * pass - 1),
          y + 14 * (2 * pass - 1) + 2,
          5,
          3,
          ink,
        );
      } else if (group.name === "ice-skating") {
        const path = (v, d) => [
          x + 38 * d * cos(v * 1.6),
          y + 17 * d * sin(v * 1.6),
        ];
        for (const d of [-1, 1]) {
          for (let j = 1; j < 24; j++) {
            const [sx, sy] = path(u - j / 24, d);
            c.fillStyle = "#ffffff99";
            c.fillRect(sx - (j * (w + 140)) / 360, sy, 4, 2);
          }
        }
        for (const d of [1, -1].sort((l, r) => (l - r) * sin(u * 1.6))) {
          person(d + 4, ...path(u, d), PI / 2 + d * sin(u * 1.6), u);
        }
      } else if (group.name === "kite-flying") {
        const k = x + min(92, w * 0.26) + 10 * sin(a * 4),
          z = 34 + 10 * sin(a * 5);
        person(3, x, y, PI / 2, u, "hold");
        line(x + 6, y - 19, k, z, frost);
        for (let i = -11; i < 13; i += 2) {
          const half = round((13 - Math.abs(i)) * 0.7);
          line(k - half, z + i, k, z + i, "#f95255");
          line(k, z + i, k + half, z + i, "#ffbc47");
        }
        for (let j = 0; j < 20; j++)
          line(
            k - j,
            z + 13 + j * 0.75 + 3 * sin(j * 0.4 + u * 5),
            k - j + 1,
            z + 14 + j * 0.75 + 3 * sin(j * 0.4 + u * 5),
            frost,
          );
      } else if (group.name === "ice-fishing") {
        const cx = w * 0.5,
          tug = max(0, sin(u * 2.7)) ** 8;
        oval(cx, y, 20, 7, frost);
        oval(cx, y, 17, 5, ink);
        person(1, cx - 37, y, PI / 2, 0, "hold");
        line(cx - 32, y - 20, cx, y - 30 - 10 * tug, "#a66442", 3);
        line(cx, y - 30 - 10 * tug, cx, y - 4 - 10 * tug, frost);
        oval(cx, y - 3 - 10 * tug, 3, 4, "#ff5b37");
        if (tug > 0.5) oval(cx, y - 5 * tug, 7, 3, "#6deaff");
      }
    }
    c.globalAlpha = 1;
    c.fillStyle = frost;
    for (let i = 0; i < w / 12; i++)
      c.fillRect(
        (i * 97 + time * 8 + 9 * sin(time + i) + w) % w,
        (i * 71 + time * (9 + (i % 9))) % h,
        2,
        2,
      );
    c.fillStyle = dark ? "#142943" : "#deefff";
    c.fillRect(w * p, 0, w, h);
  };
}
