const { sin, cos, min, max, abs, sqrt } = Math;
const mix = (a, b, f) => a + (b - a) * f;
const shirts = [
  "e25849",
  "299f9a",
  "9363bc",
  "edaa39",
  "4789d8",
  "d65895",
  "35465c",
];
// The same local axes are used for every joint, the keyboard and the screen.
// In the seated pose, local +Y points up and right across the desk.

export function citizen(B, id, pose, mode, arms, g, k) {
  const [action, q, stride, air, reflection] = mode.split(":");
  const flight = action === "float" || action === "wave";
  const suited = flight || action === "pilot";
  let gripPoint, boot;
  // Opt in only for scenes that attach props to this pose.
  const sockets = reflection === "props";
  const stand = Number(q) / 12,
    walk = Number(stride) / 8,
    jump = flight ? 0 : Number(air) / 8;
  const bend = pose / 12,
    skin = suited
      ? "e2e8ef"
      : ["ffca98", "c8855e", "ffbc8f", "f5b87d", "b16a4d", "f6c296", "efaf81"][
          id
        ],
    hair = [
      "723633",
      "302738",
      "b4542b",
      "332439",
      "2b2533",
      "4f2635",
      "9592a1",
    ][id];
  const shirt = suited ? "f2f1e7" : shirts[id],
    cuff = [
      "ae352d",
      "187b79",
      "76429d",
      "cb7529",
      "30559b",
      "ab4172",
      "1b2940",
    ][id];
  const hip = 5.1 + 1.85 * stand + 0.45 * abs(g) * walk - 0.65 * jump;
  const headY = bend * 5.45,
    headZ = hip + 6.65 - bend * 3.3;
  const center = (p, r, col) => B(p[0], p[1], p[2] - r / 2, r, r, r, col);
  // Sample overlapping voxels between fixed joint endpoints. No floating caps.
  function bone(a, b, r, color) {
    const count = max(
      1,
      Math.ceil(Math.hypot(...a.map((v, i) => v - b[i])) / (r * 0.54)),
    );
    for (let j = 0; j <= count; j++)
      center(
        a.map((v, i) => mix(v, b[i], j / count)),
        r,
        color,
      );
  }
  for (const d of [-1, 1]) {
    const forward = flight
      ? -1.35 + d * g * 1.7
      : action === "bike"
        ? 2 + d * g * 1.72
        : 3.82 * (1 - stand) + d * g * 2.52 * walk - jump * 1.22;
    const lift = flight
      ? 1.6 + d * k * 1.2
      : action === "bike"
        ? 1.5 + d * k * 1.28
        : 0.48 * (1 - stand) + max(0, d * k) * 1.62 * walk + jump * 1.28;
    const ankle = [1.54 * d, forward, lift + 1.65],
      knee = [
        1.54 * d,
        mix(3.9, 0.45, stand) + d * g * 1.17 * walk + jump * 1.5,
        hip - stand * 2.42 + 0.34 * lift,
      ];
    if ((flight || sockets) && d === -1) boot = ankle;
    bone([d * 1.54, 0, hip], knee, 2.52, suited ? "acbaca" : "424d6b");
    bone(knee, ankle, 2.4, suited ? "d4dfeb" : "30394e");
    B(d * 1.54, forward + 0.66, lift, 2.74, 4, 1, "efe4d4");
    B(d * 1.54, forward + 0.55, lift + 0.93, 2.68, 3.8, 1.14, "333149");
  }
  const shoulderY = bend * 2.84,
    shoulderZ = hip + 5.25 - bend * 1.13;
  for (let j = 0; j <= 5; j++)
    B(
      0,
      bend * j * 0.52,
      hip - 0.16 + j * (1 - bend * 0.19),
      6.65,
      5.25,
      1.52,
      j ? shirt : cuff,
    );
  B(0, shoulderY - 2.1, shoulderZ - 0.66, 6.98, 2.94, 1.94, shirt);
  B(0, headY * 0.7, shoulderZ, 3.2, 3.3, 2.35, skin);
  const top = (x, y, z, a, b, h, col) =>
    B(x, y + headY, z - 12.7 + headZ, a, b, h, col);
  for (const d of [-1, 1]) {
    const shoulder = [d * 3.23, shoulderY, shoulderZ];
    const tap = 0.48 * max(0, d * g) * (1 - bend);
    const typing = [d * 2.88, 7.86 + 0.44 * d * k * (1 - bend), 9.74 + tap];
    const angle = arms * 2.44,
      swing = -d * g * walk;
    let target = [
      d * (4.04 + sin(angle) * 5.45),
      0.95 + 2.7 * swing,
      shoulderZ - 5.83 * cos(angle) + abs(swing) * 0.7,
    ];
    if (action === "bike") target = [d * 3.1, 7.1, 10.6];
    if (action === "photo") target = [d * 2.35, 5.56, 14.4];
    if (action === "accordion") target = [d * (4.4 + arms * 2.5), 4.13, 9.3];
    if (action === "hold" && d === 1) target = [3, 4.6, 11.3];
    if (action === "cup" || action === "reach" || action === "pilot") {
      const grip = action === "cup" ? 1 : arms,
        drink = action === "cup" ? arms : 0;
      target = [
        mix(d * 4, d * 2.12, grip),
        mix(1.55, 5.88, grip) - 0.77 * drink,
        shoulderZ - 5.83 + grip * (10.43 - shoulderZ + 5.83) + drink * 3.42,
      ];
    }
    if (action === "slice" && d === 1)
      typing.splice(
        0,
        3,
        2.88 - arms * 1.7,
        7.9 - 3.19 * arms,
        9.74 + 3.09 * arms,
      );
    if (flight) {
      if (d === Number(air) && action === "wave")
        target = [d * (5.2 + 2 * g), 2.5, 15 + 3 * arms];
      else if (d === Number(air))
        target = [d * 3.1, 2.4 + 5.5 * arms, 7.1 + 5.5 * arms];
      else target = [d * (4.4 + 0.8 * g), -2 + 1.6 * k, 7.6 + 1.3 * g];
    }
    if (action === "throw")
      target = [
        d * 3,
        5.7 * cos(arms * 2.7),
        shoulderZ + 5.6 * sin(arms * 2.7),
      ];
    if (action === "carry") target = [d * 3.4, 6.6, 10.6 + arms * 3];
    if (action === "signal") target = [d * 4.2, 3.8, 9 + arms * 8];
    const wrist = target.map((n, i) => mix(typing[i], n, stand));
    if (sockets && d === 1) gripPoint = wrist;
    // Solve the elbow on the perpendicular bisector, with the bend outward and down.
    const delta = wrist.map((n, i) => n - shoulder[i]);
    const len = Math.hypot(...delta),
      axis = delta.map((n) => n / len);
    const pole = [d * 0.72, -0.74, -1],
      dot = pole.reduce((n, v, i) => n + v * axis[i], 0);
    const normal = pole.map((n, i) => n - axis[i] * dot);
    const radius = sqrt(max(0.05, 4.14 ** 2 - (len * len) / 4));
    const elbow = shoulder.map(
      (n, i) =>
        n +
        delta[i] * 0.5 +
        (radius * normal[i]) / max(0.001, Math.hypot(...normal)),
    );
    bone(shoulder, elbow, 2.54, shirt);
    const sleeve = elbow.map((n, i) => mix(n, wrist[i], 0.69));
    bone(elbow, sleeve, 2.16, shirt);
    center(sleeve, 2.18, cuff);
    bone(sleeve, wrist, 1.83, skin);
    center(wrist, 2.02, skin);
    if (flight) {
      center(wrist, 2.25, "f5eede");
      center(sleeve, 2.36, "35405c");
      if (d === Number(air)) gripPoint = wrist;
    }
    if (action === "bike") target = [d * 3.1, 7.1, 10.6];
    if (action === "photo") target = [d * 2.35, 5.56, 14.4];
    if (action === "accordion") target = [d * (4.4 + arms * 2.5), 4.13, 9.3];
    if (action === "hold" && d === 1) target = [3, 4.6, 11.3];
    if (action === "cup" && d === 1) {
      const [, y, z] = wrist;
      B(0, y + 0.57, z - 1.6, 3.53, 3.43, 3.42, "ffefb9");
      B(0, y + 0.57, z + 1.85, 2.67, 2.66, 0.25, "79382a");
      B(1.95, y + 0.6, z, 1.1, 1.48, 1.6, "e59f65");
    }
    if (action === "slice" && d === 1) {
      const [x, y, z] = wrist;
      for (let j = 0; j < 4; j++)
        B(
          x,
          y + j * 0.74,
          z + 0.6,
          3.92 - j * 0.89,
          1,
          0.75,
          j ? "ffbf39" : "ae4821",
        );
      B(x, y + 0.9, z + 1.35, 0.96, 0.96, 0.35, "d83422");
    }
  }
  if (suited) {
    B(0, -3.3, 6.6, 6.1, 2.6, 6.8, "c7cddd");
    B(0, -4.65, 7, 5, 0.45, 4.7, "536483");
    B(0, -4.97, 10.2, 3.8, 0.4, 0.7, "84ebed");
    B(0, 2.73, 9.3, 4.5, 0.7, 2.8, "e2e8eb");
    B(0, 3.12, 10, 3.6, 0.33, 1.35, "334864");
    B(-0.85, 3.4, 10.5, 1.35, 0.2, 0.6, "83ebe9");
    B(0, 0, 7.5, 7, 5.6, 1, "ece4cd");
  }
  if (suited) {
    const trim = shirts[id];
    const shine =
      ["6992dd", "a0ddff", "fff0bb", "ffb277", "ff6356"][Number(reflection)] ||
      "b7fffb";
    top(0, 0, 11.8, 7.6, 6.6, 1.4, "384960");
    top(0, 0, 12.9, 8.5, 7.6, 7.1, "ecede8");
    top(0, 0, 14.1, 9.5, 6.6, 4.9, "c7d4e0");
    top(0, 0, 19.5, 7.1, 6.4, 1.3, "fff8e9");
    top(0, 0, 20.85, 2.2, 6.35, 0.22, trim);
    top(0, 3.8, 13.65, 7.8, 1.35, 5.55, "29334a");
    top(0, 4.52, 14.1, 6.8, 0.72, 4.55, "102439");
    top(0, 4.94, 17, 6.4, 0.2, 1.34, "377c9d");
    top(-1.1, 5.12, 17.4, 3.6, 0.18, 0.55, shine);
    top(1, 4.98, 14.45, 4, 0.2, 0.53, "397da4");
    for (const d of [-1, 1]) {
      top(d * 4.32, 2.88, 14.1, 1.05, 3, 4.8, "102439");
      top(d * 4.91, 2.8, 17.1, 0.24, 2.35, 0.85, shine);
      top(d * 4.68, -0.6, 14.3, 1, 3.4, 3.9, "5c6982");
      top(d * 5.2, -0.6, 15, 0.36, 2.4, 2.4, trim);
      B(d * 3.57, shoulderY, shoulderZ - 1.6, 2.7, 2.9, 1.32, trim);
    }
    top(0, -3.84, 14.1, 6.2, 0.36, 0.95, trim);
    if (flight) return { wrist: gripPoint, boot, visor: [0, 4.6, headZ + 3.1] };
  }
  top(0, 0, 12.7, 7.2, 6, 6.4, skin);
  top(0, -2.3, 13, 7.68, 3, 6.7, hair);
  top(0, 0, 18, 8, 6.9, 2.05, hair);
  top(-2, 2.65, 17.4, 4.6, 1.6, 1.5, hair);
  for (const d of [-1, 1]) {
    top(d * 1.8, 3.08, 14.7, 1.04, 0.5, 1.7, "261e30");
    top(d * 3.41, 0.7, 16, 1.17, 3.8, 2.6, hair);
    if (id === 1 || id === 3)
      top(d * 1.8, 3.39, 16.3, 3.6, 0.52, 0.62, "29273b");
    if (id === 0) {
      top(d * 3.97, 0.25, 14.7, 1.9, 3.4, 3.72, "273147");
      top(d * 4.86, 0.2, 15.2, 0.6, 2, 2.5, "68dad3");
    }
  }
  if (id === 0) top(0, 0, 20, 8.6, 2.8, 1, "474460");
  if (id === 4) {
    top(0, 0, 19, 8, 7, 2, "36446b");
    top(0, 0, 20.8, 6, 5, 1.4, "486aba");
  }
  if (id === 5) {
    top(0, -3.18, 10, 6, 3, 8, hair);
    top(0, -2.6, 18.3, 8, 2, 1.4, "ff8ba1");
  }
  if (id === 6) {
    top(0, -1.2, 12.3, 7, 5, 1.2, "fff2da");
    top(0, 0, 19.5, 5.3, 5, 1, "bcb9c9");
  }
  if (id === 1) top(0, -2, 19.5, 4.5, 4, 3, "372638");
  if (id === 2) {
    top(0, -4, 12, 4.5, 4, 6, hair);
    top(0, -3.3, 16, 5.2, 3.6, 1.5, "ffc445");
  }
  if (id === 3) {
    top(0, 0, 18, 8.6, 7.5, 2, "4069ad");
    top(0, 0.1, 19.8, 7.4, 6.6, 1.7, "6398df");
    top(0, 4.5, 18, 8, 3.7, 0.67, "79a3d8");
  }
  if (sockets)
    return { wrist: gripPoint, boot, visor: [0, headY, headZ + 7.5] };
}
