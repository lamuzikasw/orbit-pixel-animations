import test from "node:test";
import assert from "node:assert/strict";
import { stories } from "./seasons/engine.js";
import { additions, linkBag } from "./seasons/encounters.js";

test("136 stories, unique identifiers within each world", () => {
  assert.equal(Object.values(stories).flat().length, 136);
  for (const [season, list] of Object.entries(stories)) {
    assert.equal(new Set(list).size, list.length, season);
    if (season === "station" || season === "universe") {
      assert.equal(list.length, season === "station" ? 20 : 22);
      assert.equal(additions[season], undefined);
    } else assert.equal(Object.keys(additions[season]).length, 8);
  }
});
test("chaining related events never loses a story or repeats the last one", () => {
  for (const theme of Object.keys(additions)) {
    const original = stories[theme];
    for (const last of original) {
      const i = original.indexOf(last) + 1;
      const bag = [...original.slice(i), ...original.slice(0, i)];
      linkBag(bag, last);
      assert.notEqual(bag.at(-1), last);
      assert.deepEqual(bag.sort(), [...original].sort());
    }
  }
});

import { stageEvents } from "./seasons/events.js";

// No renderer is required at the seam. The outgoing actor has already left
// and only the retained prop should be drawn at this point.
test("a stationary snowman keeps its hat through the next scene", () => {
  const rectangles = [];
  const ctx = {
    save() {},
    restore() {},
    resetTransform() {},
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    fillRect(...rect) {
      rectangles.push(rect);
    },
  };
  const make = (width, height) => ({ width, height, getContext: () => ctx });
  const draw = stageEvents(make(780, 132), make, true, "winter");
  draw(16, 1, "ice-hockey", 16, null, {
    age: 3.4,
    previous: { name: "snowman", ending: 0, start: 0, rate: 1 },
  });
  assert.ok(
    rectangles.some(([, , width, height]) => width === 24 && height === 3),
  );
  assert.ok(rectangles.every((rect) => rect.every(Number.isFinite)));
  rectangles.length = 0;
  draw(20, 1, "ice-hockey", 20, null, {
    age: 7.4,
    previous: { name: "snowman", ending: 0, start: 0, rate: 1 },
  });
  assert.equal(rectangles.length, 0);
});
