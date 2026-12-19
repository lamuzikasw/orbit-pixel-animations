import { resolve } from "./finish.js";
// All three voxel sets share camera, z-buffer, key light, cool night fill and contact outlines.
const { sin, cos, min, max, round, floor, abs, PI } = Math,
  tau = 2 * PI;
export function models(make, density, night, costume, precision = 5) {
  // Rasterize each model on the same fine grid as the approved office.
  // Keep the original coordinate system for poses and attachments.
  const D = 3;
  const size = 31 * D,
    stage = make(size, size),
    ctx = stage.getContext("2d"),
    buf = ctx.createImageData(size, size),
    rgba = buf.data;
  const depth = new Float32Array(size * size),
    cached = new Map();
  function tint(hex, k) {
    const n = parseInt(hex, 16);
    return [
      round(((n >> 16) & 255) * k * (night ? 0.92 : 1)),
      round(((n >> 8) & 255) * k * (night ? 0.96 : 1)),
      round((n & 255) * k * (night ? 1.06 : 1) + (night ? 6 : 0)),
    ];
  }
  // Rasterize three visible faces per box. The depth test also resolves moving arms and props.
  function face(p, a, b, color) {
    const det = a[0] * b[1] - a[1] * b[0];
    if (abs(det) < 0.01) return;
    const loX = max(0, Math.ceil(p[0] + min(0, a[0]) + min(0, b[0]))),
      hiX = min(size - 1, floor(p[0] + max(0, a[0]) + max(0, b[0])));
    const loY = max(0, Math.ceil(p[1] + min(0, a[1]) + min(0, b[1]))),
      hiY = min(size - 1, floor(p[1] + max(0, a[1]) + max(0, b[1])));
    for (let j = loY; j <= hiY; j++)
      for (let i = loX; i <= hiX; i++) {
        const x = i - p[0],
          y = j - p[1],
          u = (x * b[1] - y * b[0]) / det,
          v = (y * a[0] - x * a[1]) / det;
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const z = p[2] + a[2] * u + b[2] * v,
          index = j * size + i;
        if (z < depth[index]) continue;
        depth[index] = z;
        const m = index * 4;
        rgba[m] = color[0];
        rgba[m + 1] = color[1];
        rgba[m + 2] = color[2];
        rgba[m + 3] = 255;
      }
  }
  function actor(
    id,
    angle,
    step,
    lean = 0,
    carry = false,
    liftArm = 0,
    roll = 0,
  ) {
    const yaw = round((angle * 36) / tau),
      phase = round((step * 16) / tau) % 16,
      pose = round(lean * precision);
    const raise = round(liftArm * precision) / precision;
    const bank = round(roll * 24);
    const key = [id, yaw, phase, pose, carry, raise, bank].join("/");
    if (cached.has(key)) return cached.get(key);
    depth.fill(-999);
    rgba.fill(0);
    const s = sin((yaw * tau) / 36),
      c = cos((yaw * tau) / 36),
      g = sin((phase * tau) / 16),
      k = cos((phase * tau) / 16);
    const scale = 0.99 * D;
    const X = [c * scale, -s * 0.5 * scale, -s * 0.866 * scale],
      Y = [s * scale, c * 0.5 * scale, c * 0.866 * scale],
      Z = [0, -0.866 * scale, 0.5 * scale];
    const add = (a, b, n) => [
      a[0] + b[0] * n,
      a[1] + b[1] * n,
      a[2] + b[2] * n,
    ];
    // Rotate the camera axes around the torso before rasterization.
    const origin = [15 * D, 24 * D, 0];
    if (bank) {
      const a = cos(bank / 24),
        b = sin(bank / 24);
      for (const axis of [X, Y, Z]) {
        const [x, y] = axis;
        axis[0] = a * x - b * y;
        axis[1] = b * x + a * y;
      }
      origin[0] -= 9 * D * b;
      origin[1] += 9 * D * (a - 1);
    }
    function box(x, y, z, w, d, h, col) {
      const p = add(add(add(origin, X, x - w / 2), Y, y - d / 2), Z, z);
      const axes = [X, Y, Z],
        lens = [w, d, h],
        v = axes.map((a, i) => a.map((n) => n * lens[i]));
      for (let i = 0; i < 3; i++) {
        const n = axes[i],
          sign = n[2] > 0 ? 1 : -1;
        const light =
          0.91 + (sign * (-0.23 * n[0] - 0.38 * n[1] - 0.045 * n[2])) / scale;
        face(
          sign > 0 ? add(p, v[i], 1) : p,
          v[(i + 1) % 3],
          v[(i + 2) % 3],
          tint(col, light),
        );
      }
    }
    const grip = costume(box, id, pose, carry, raise, g, k);
    const sprite = resolve(make, rgba, depth, size);
    const out = make(31 * density, 31 * density);
    const target = out.getContext("2d");
    target.imageSmoothingEnabled = false;
    target.drawImage(sprite, 0, 0, out.width, out.height);
    if (cached.size >= (precision > 5 ? 256 : 96))
      cached.delete(cached.keys().next().value);
    if (grip) {
      const project = ([x, y, z]) =>
        add(add(add(origin, X, x), Y, y), Z, z).map((v) => (v * density) / D);
      actor.grips.set(out, {
        wrist: project(grip.wrist),
        boot: project(grip.boot),
        visor: project(grip.visor),
      });
    }
    cached.set(key, out);
    return out;
  }
  actor.grips = new WeakMap();
  return actor;
}
