// Short-lived disturbances use the same local time as the actors, including pauses.
export function effects(canvas, season, dark) {
  const g = canvas.getContext("2d"),
    { sin, cos, abs, round, random, PI } = Math;
  const colors = {
    universe: ["#fff7e2", "#ffa4df", "#74faff"],
    station: ["#9dfafa", "#699ffb", "#ffb371"],
    plaza: ["#ffeeb4", "#ffa476", "#ff8269"],
    office: ["#ffeeb4", "#ffa476", "#ff8269"],
    hunt: ["#ffedab", "#ffac55", "#ea5345"],
    winter: ["#faffff", "#bde9fd", "#71b5df"],
    spring: ["#fff5ee", "#ffb5bd", "#eb7886"],
    summer: ["#f1ffff", "#afffff", "#4ecadf"],
    autumn: ["#fff5a5", "#ffab23", "#c74023"],
  }[season];
  let time = 0,
    last = null,
    next = 2 + random() * 3;
  const waves = [],
    motes = [];
  const pixel = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(
      2 * round(x / 2),
      2 * round(y / 2),
      2 * Math.ceil(w / 2),
      2 * Math.ceil(h / 2),
    );
  };
  function ring(x, y, r, c) {
    for (let j = 0; j < 28; j++) {
      let a = (j * PI) / 14;
      pixel(x + r * cos(a), y + r * 0.32 * sin(a), 2, 1, c);
    }
  }
  function mote(x, y, vx, vy, life, kind) {
    motes.push({
      x,
      y,
      vx,
      vy,
      born: time,
      life,
      kind,
      phase: random() * 6.28,
    });
    if (motes.length > 64) motes.shift();
  }
  function move(x, y) {
    const dx = last ? x - last.x : 0,
      dy = last ? y - last.y : 0;
    if (last && time - last.t < 0.055) return;
    if (last && Math.hypot(dx * canvas.width, dy * canvas.height) < 3) return;
    const dir = dx < 0 ? -1 : 1;
    last = { x, y, dir, t: time };
    waves.push(last);
    if (waves.length > 12) waves.shift();
    if (
      season === "office" ||
      season === "plaza" ||
      season === "station" ||
      season === "universe"
    )
      return;
    if (season === "summer" && y < 0.51) return;
    for (let i = 0; i < 3; i++)
      mote(
        x,
        y,
        dir * (8 + random() * 42),
        -(10 + random() * 32),
        0.45 + random() * 0.45,
        "near",
      );
  }
  function breeze(x, y) {
    if (!last || time - last.t > 0.9) return 0;
    const a = ((x - last.x) * canvas.width) / 76,
      b = ((y - last.y) * canvas.height) / 52;
    return (
      last.dir * Math.max(0, 1 - a * a - b * b) * (1 - (time - last.t) / 0.9)
    );
  }
  function draw(t, progress, scene) {
    time = t;
    const w = canvas.width,
      h = canvas.height;
    g.clearRect(0, 0, w, h);
    if (progress < 0.7) return;
    g.save();
    if (
      t > next &&
      season !== "office" &&
      season !== "plaza" &&
      season !== "station" &&
      season !== "universe"
    ) {
      const x = 0.14 + random() * 0.72,
        y = 0.22 + random() * 0.55;
      next = t + 4 + random() * 5;
      for (let k = 0; k < 8; k++) {
        if (season === "summer")
          mote(
            x + random() * 0.1,
            0.08 + random() * 0.23,
            6,
            0,
            0.8 + random() * 1.7,
            "spark",
          );
        else if (season === "winter" || season === "hunt")
          mote(
            x + random() * 0.12,
            y + random() * 0.09,
            5,
            -4,
            1 + random() * 1.8,
            "spark",
          );
        else
          mote(
            x + random() * 0.08,
            y * 0.43,
            20 + random() * 55,
            9 + random() * 20,
            1.8 + random() * 1.9,
            "gust",
          );
      }
    }
    if (season === "winter") {
      // Bubbles travel under the ice, even when the fishing party stays on one bank.
      const life = (t % 9) / 9;
      for (let i = 0; i < (scene === "ice-fishing" ? 16 : 6); i++) {
        const q = life - i * 0.016;
        if (q <= 0) continue;
        g.globalAlpha = sin(q * PI) * 0.74;
        const x = w * (1.02 - 0.96 * q),
          y = h * (0.57 + 0.14 * sin(q * 9) + 0.055 * cos(i * 2.7));
        pixel(x - 1, y, 3, 2, dark ? "#357091" : "#8ec9e9");
        pixel(x, y - 1, 2, 2, colors[0]);
      }
    }
    while (waves.length && t - waves[0].t > 1) waves.shift();
    for (const a of waves) {
      const f = t - a.t,
        x = w * a.x,
        y = h * a.y;
      g.globalAlpha = (1 - f) ** 2 * 0.83;
      // Universe pointer feedback stays on the transparent overlay.
      if (season === "universe") {
        if (f >= 0.42) continue;
        const age = f / 0.42;
        g.globalAlpha = 0.69 * (1 - age) ** 2;
        pixel(x, y, 1, 1, colors[0]);
        if (age < 0.48) {
          pixel(x - 1, y, 3, 1, colors[2]);
          pixel(x, y - 1, 1, 3, colors[0]);
        }
        pixel(x - 3 * a.dir, y - 2 - age * 4, 1, 1, colors[1]);
        continue;
      }
      if (season === "office" || season === "plaza" || season === "station") {
        pixel(x - 1, y - 2, 1, 5, colors[0]);
        pixel(x - 3, y, 5, 1, colors[0]);
      }
      if (season === "hunt") {
        g.globalAlpha *= 0.35;
        ring(x, y, 5 + f * 21, colors[1]);
      }
      if (season === "summer" && a.y < 0.51) ring(x, y, 3 + f * 32, colors[0]);
      if (season === "winter") {
        pixel(x - 3, y, 7, 1, colors[0]);
        pixel(x, y - 2, 1, 5, colors[0]);
        pixel(x - 1, y + 1, 4, 1, colors[1]);
      }
      if (season === "autumn" && a.y < 0.35) ring(x, y, 2 + f * 24, "#ffdfb4");
    }
    for (let j = motes.length - 1; j >= 0; j--) {
      const a = motes[j],
        age = t - a.born,
        k = age / a.life;
      if (k >= 1) {
        motes.splice(j, 1);
        continue;
      }
      const x = a.x * w + age * a.vx + 4 * sin(age * 5 + a.phase),
        y =
          a.y * h +
          age * a.vy +
          (a.kind === "near" ? age * age * 49 : 3 * cos(age * 5 + a.phase));
      g.globalAlpha = Math.min(1, k * 8, (1 - k) * 3);
      if (a.kind === "spark") {
        const l = round(2.5 * sin(PI * k) ** 5);
        pixel(x - l, y, 2 * l + 1, 1, colors[0]);
        pixel(x, y - l, 1, 2 * l + 1, colors[0]);
      } else if (season === "autumn" || season === "spring") {
        const d = cos(age * 8 + a.phase) > 0 ? 1 : -1;
        pixel(x - 1, y, 4, 2, colors[2]);
        pixel(x + d, y - 1, 2, 2, colors[1]);
        pixel(x - d, y + 1, 1, 1, colors[0]);
        if (season === "autumn") pixel(x - 2 * d, y + 2, 2, 1, "#983a2d");
      } else
        pixel(
          x,
          y,
          2,
          1,
          season === "summer"
            ? "#e3944b"
            : season === "hunt"
              ? colors[j % 3]
              : colors[0],
        );
    }
    g.restore();
  }
  return { draw, move, breeze };
}
