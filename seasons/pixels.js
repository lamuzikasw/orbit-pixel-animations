import { stageEvents } from "./events.js";
// The animation keeps full world units. The final canvas has one sample per
// 2 × 2 cell, including during entry and when two casts share the scene.
export function project(mod, make, width, height, dark, season) {
  const w = Math.ceil(width / 2),
    h = Math.ceil(height / 2);
  const stage = make(w * 2, h * 2),
    source = make(w, h);
  const render = mod.prepare(stage, make, dark);
  const events = stageEvents(stage, make, dark, season);
  const ctx = source.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.globalCompositeOperation = "copy";
  return {
    source,
    draw(...args) {
      render(...args);
      events?.(...args);
      ctx.drawImage(stage, 0, 0, w, h);
    },
  };
}
