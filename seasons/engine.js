import { additions, linkBag } from "./encounters.js";
import { project } from "./pixels.js";
import { effects } from "./effects.js";

export const stories = {
  winter: ["ice-hockey", "ice-skating", "kite-flying", "ice-fishing"],
  spring: ["garden", "fetch", "kite", "rain"],
  summer: ["surf", "volley", "kayak", "castle"],
  universe: [
    "rings",
    "whale",
    "hole",
    "comets",
    "ocean",
    "binary",
    "fleet",
    "eclipse",
    "rocks",
    "spiral",
    "nova",
    "gate",
    "pirates",
    "sos",
    "refuel",
    "contact",
    "failure",
    "race",
    "mine",
    "wreck",
    "jelly",
    "landing",
  ],
  station: [
    "volley",
    "rescue",
    "miss",
    "freight",
    "escape",
    "breakfast",
    "blackout",
    "tricks",
    "selfie",
    "saucer",
    "eva",
    "nap",
    "dock",
    "tool",
    "catfloat",
    "meteor",
    "probe",
    "drops",
    "repair",
    "ball",
  ],
  plaza: [
    "photo",
    "bike",
    "dog",
    "busker",
    "rain",
    "lamps",
    "balloons",
    "juggle",
  ],
  office: [
    "sleep",
    "coffee",
    "crash",
    "cat",
    "deploy",
    "pizza",
    "bug",
    "outage",
    "pair",
    "meeting",
  ],
  hunt: ["vampire", "wolf", "ghost", "gargoyle"],
  autumn: ["pile", "boats", "acorn", "pumpkins"],
};
for (const [theme, extra] of Object.entries(additions))
  stories[theme].push(...Object.keys(extra));
const loads = {
  winter: () => import("./winter.js"),
  spring: () => import("./spring.js"),
  summer: () => import("./summer.js"),
  universe: () => import("./universe.js"),
  station: () => import("./station.js"),
  plaza: () => import("./plaza.js"),
  office: () => import("./office.js"),
  hunt: () => import("./hunt.js"),
  autumn: () => import("./autumn.js"),
};
const make = (width, height) =>
  Object.assign(document.createElement("canvas"), { width, height });
let cachedPark;
function prepare(mod, season, width, height, dark) {
  const key = [width, height, dark].join("/");
  if (season === "autumn" && cachedPark?.key === key) {
    const park = cachedPark;
    cachedPark = undefined;
    return park;
  }
  return { key, ...project(mod, make, width, height, dark, season) };
}
const nextScene = new Map();
// An interrupted wait must not exhaust the bag before any action is visible.
const queues = {
  winter: { bag: [] },
  spring: { bag: [] },
  summer: { bag: [] },
  autumn: { bag: [] },
  hunt: { bag: [] },
  universe: { bag: [] },
  station: { bag: [] },
  office: { bag: [] },
  plaza: { bag: [] },
};
function pickStory(season, queue) {
  const { bag } = queue;
  if (!bag.length) {
    bag.push(...stories[season]);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    if (additions[season]) linkBag(bag, queue.last);
    if (bag.at(-1) === queue.last) {
      const j = Math.floor(Math.random() * (bag.length - 1));
      [bag[j], bag[bag.length - 1]] = [bag[bag.length - 1], bag[j]];
    }
  }
  return bag.at(-1);
}

export function calendar(date = new Date()) {
  return ["winter", "spring", "summer", "autumn"][
    Math.floor(((date.getMonth() + 1) % 12) / 3)
  ];
}
// Dispose synchronously, including while a lazy import is in flight.
export function mount(
  host,
  {
    season,
    theme = "light",
    scene = "all",
    craft,
    onScene,
    onBoundary,
    entryMs = 2000,
    paused = false,
  },
) {
  const dark = theme === "dark",
    names = stories[season];
  const first =
    scene === "all" ? nextScene.get(season) || 0 : names.indexOf(scene);
  const queue = queues[season];
  const vessel =
    season === "universe"
      ? (craft ?? Math.floor(Math.random() * 5))
      : undefined;
  let legStart = 0,
    legDuration = 0,
    leg = 0;
  let slot = -1,
    randomName,
    variant;
  const order = names.slice(first).concat(names.slice(0, first));
  const surface = document.createElement("div"),
    fx = make(1, 1);
  for (const layer of [surface, fx])
    layer.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;border-radius:inherit";

  host.append(surface, fx);
  const wind = effects(fx, season, dark);
  let frame = 0,
    dead = false,
    mod,
    paint,
    last = 0,
    elapsed = 0,
    current = "",
    resizeTimer = 0,
    visible = true;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const notify = (name) => {
    if (dead) return;
    current = name;
    if (scene === "all")
      nextScene.set(season, (names.indexOf(name) + 1) % names.length);
    host.dataset.scene = name;
    onScene?.(name);
  };
  function draw(dt) {
    const t = elapsed / 1000,
      p = entryMs ? Math.min(1, elapsed / entryMs) : 1;
    {
      if (!paint) return;
      const clock = Math.max(0, (elapsed - entryMs * 0.62) / 1000);
      // Real time drives the environment. Only choreography has a local phase.
      // Let the departing cast finish their routes while the next group enters.
      if (legDuration && clock - legStart >= legDuration) {
        // Hand off before selecting another story from this theme's bag.
        if (onBoundary) {
          onBoundary();
          return;
        }
        legStart += legDuration;
        leg++;
      }
      if (slot !== leg) {
        const previous = variant && {
          name: randomName,
          ending: variant.ending,
          rare: variant.rare,
          start: legStart - legDuration,
          rate: variant.rate,
        };
        slot = leg;
        randomName =
          scene !== "all"
            ? scene
            : queue
              ? pickStory(season, queue)
              : order[leg % order.length];
        const overlap = ["winter", "spring", "summer", "autumn"].includes(
          season,
        )
          ? 2.4
          : 0;
        const span = ["station", "office", "plaza"].includes(season)
          ? 12.46
          : 15;
        const rate = 0.87 + Math.random() * 0.18;
        legDuration =
          season === "universe"
            ? 12.8 + Math.random() * 3.6
            : (span - overlap) / rate;
        variant = {
          ...(additions[season]
            ? {
                ending: Math.floor(Math.random() * 3),
                rare: Math.random() < 0.04,
              }
            : {}),
          craft: vessel,
          legStart,
          legDuration,
          leg,
          rate,
          previous,
          worker: Math.floor(Math.random() * 7),
        };
      }
      const name = randomName;
      variant.age = (clock - legStart) * variant.rate;
      if (
        queue &&
        scene === "all" &&
        p > 0.78 &&
        current !== name &&
        queue.bag.at(-1) === name
      )
        queue.last = queue.bag.pop();
      if (p > 0.78 && current !== name) notify(name);
      paint.draw(t, p, name, clock, wind.breeze, variant);
    }
    wind.draw(t, p, current);
  }
  function size() {
    if (dead || !mod || media.matches) return;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    // Keep the seven workstations on a square pixel grid even on a narrow panel.
    const logicalHeight = Math.max(
        112,
        Math.min(152, h),
        season === "office"
          ? Math.min(230, Math.ceil((578 * h) / w))
          : season === "station"
            ? Math.min(220, Math.ceil((426 * h) / w))
            : 0,
      ),
      height = logicalHeight + (logicalHeight % 2),
      logicalWidth = Math.max(
        season === "office"
          ? 578
          : season === "station"
            ? 426
            : season === "universe"
              ? 150
              : 390,
        Math.min(1800, Math.round((w * height) / h)),
      );
    const width = logicalWidth + (logicalWidth % 2);
    if (paint && fx.width === width && fx.height === height) return;
    fx.width = width;
    fx.height = height;
    {
      paint = prepare(mod, season, width, height, dark);
      paint.source.style.cssText = fx.style.cssText;
      surface.replaceChildren(paint.source);
    }
    draw(0);
  }
  function resized() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!dead) size();
    }, 135);
  }
  function tick(now) {
    if (dead) return;
    if (!last || now - last >= 31) {
      const ms = last ? Math.min(50, now - last) : 0;
      elapsed += ms;
      last = now;
      try {
        draw(ms / 1000);
      } catch (error) {
        destroy();
        console.warn("Orbit animations", error);
        return;
      }
    }
    if (!paused && !dead) frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (dead) return;
    surface.hidden = fx.hidden = media.matches;
    if (media.matches || !mod || !visible || document.hidden || paused) return;
    if (!paint) size();
    frame = requestAnimationFrame(tick);
  }
  function pointer(e) {
    if (paused || !visible || media.matches || e.pointerType === "touch")
      return;
    const r = host.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) wind.move(x, y);
  }
  const parent = host.parentElement;
  const ro = new ResizeObserver(resized);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  ro.observe(host);
  io.observe(host);
  parent.addEventListener("pointermove", pointer, { passive: true });
  media.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  function destroy() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(frame);
    clearTimeout(resizeTimer);
    io.disconnect();
    ro.disconnect();
    media.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    parent.removeEventListener("pointermove", pointer);
    if (season === "autumn" && paint) {
      paint.source.remove();
      cachedPark = paint;
    }
    surface.remove();
    fx.remove();
    delete host.dataset.scene;
  }
  loads[season]()
    .then((module) => {
      if (dead) return;
      mod = module;
      size();
      sync();
    })
    .catch((error) => {
      destroy();
      console.warn("Orbit animations", error);
    });
  return {
    destroy,
    pause(value) {
      paused = value;
      sync();
    },
  };
}
