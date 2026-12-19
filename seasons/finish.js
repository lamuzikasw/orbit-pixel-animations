// Resolve a 3x3 group by visible depth. Keep the winning surface's colour,
// so highlights don't blur together with the background or an adjacent limb.
export function resolve(make, rgba, depth, size) {
  const n = size / 3,
    out = make(n, n),
    ctx = out.getContext("2d"),
    im = ctx.createImageData(n, n);
  const z = new Float32Array(n * n).fill(-999),
    color = new Int32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const j = y * n + x,
        m = (3 * y + 1) * size + 3 * x + 1;
      let count = 0,
        p = m;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const i = m + a * size + b;
          if (depth[i] > -999) {
            count++;
            if (depth[p] === -999 || depth[i] > depth[p] + 4) p = i;
          }
        }
      if (count < 4) continue;
      z[j] = depth[p];
      color[j] = p * 4;
    }
  for (let i = n; i < n * n - n; i++) {
    const p = color[i],
      u = z[i - n],
      l = z[i - 1],
      r = z[i + 1],
      d = z[i + n],
      s = z[i];
    if (s === -999) {
      if (Math.max(l, r, u, d) > -999) im.data.set([22, 15, 37, 255], 4 * i);
      continue;
    }
    const edge = u === -999 || (l === -999 && r !== -999);
    const occluded = Math.max(l, r, u, d) - s > 5;
    const k = occluded ? 0.58 : edge ? 1.26 : d === -999 ? 0.72 : 1;
    const add = edge ? 23 : 0;
    for (let c = 0; c < 3; c++) {
      let v = rgba[p + c];
      im.data[i * 4 + c] = Math.max(
        14,
        Math.round((v * k + add * (c === 2 ? 0.35 : 1)) / 12) * 12,
      );
    }
    im.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
  return out;
}
export function carved(B, id, pose, mode, arms, g, k) {
  const { sin, cos } = Math;
  const ginger = "ff8432",
    fur = "ffa838",
    cream = "fff1bb",
    amber = "b94724",
    ink = "33162c";
  const sitting = mode === "sit",
    y = sitting ? 1 : 3.3,
    z = sitting ? 6.4 : 4.7;
  B(0, 0, 1.5, 4.6, sitting ? 4.8 : 7, 3.8, ginger);
  B(0, -1.7, 2, 4, 3, sitting ? 4.8 : 3.6, fur);
  B(0, y - 0.9, 1, 3.7, 2.1, z - 1, cream);
  for (const i of [-1, 1]) {
    B(i * 1.35, y - 0.4, 0, 1.5, 1.6, 2.2, cream);
    B(i * 1.45, -2 + i * g * (sitting ? 0 : 1.55), 0, 1.6, 2, 2.8, ginger);
    B(i * 1.45, -1.75 + i * g * (sitting ? 0 : 1.55), 0, 1.55, 2, 0.78, cream);
  }
  B(0, y, z - 2.1, 5.8, 4.3, 4.3, fur);
  B(0, y + 1.93, z - 1.95, 4.6, 0.9, 1.8, cream);
  for (const i of [-1, 1]) {
    B(i * 2, y, z + 1.9, 1.65, 2.3, 1.25, ginger);
    B(i * 2.35, y, z + 3.1, 0.94, 1.65, 0.91, amber);
    B(i * 1.58, y + 2.17, z - 0.45, 0.85, 0.67, 1.35, ink);
  }
  B(0, y + 2.43, z - 0.95, 0.85, 0.54, 0.67, "c54051");
  B(0, y, z + 2, 1.1, 4.22, 0.33, amber);
  for (let i = 0; i < 10; i++)
    B(
      -i * 0.42 + sin(g + i * 0.37),
      -2.5 - i * 0.45,
      2 + i * 0.55,
      1.26,
      1.32,
      1.4,
      i > 7 ? cream : i % 3 === 0 ? amber : ginger,
    );
}
