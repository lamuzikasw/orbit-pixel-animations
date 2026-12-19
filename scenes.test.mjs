import test from "node:test";
import assert from "node:assert/strict";
import { stories } from "./seasons/engine.js";
import { additions, linkBag } from "./seasons/encounters.js";

test("136 stories, unique identifiers within each world", () => {
  assert.equal(Object.values(stories).flat().length,136);
  for (const [season, list] of Object.entries(stories)) {
    assert.equal(new Set(list).size,list.length,season);
    if (season==="station" || season==="universe") {
      assert.equal(list.length,season==="station"?20:22);
      assert.equal(additions[season],undefined);
    } else assert.equal(Object.keys(additions[season]).length,8);
  }
});
test("chaining related events never loses a story or repeats the last one", () => {
  for (const theme of Object.keys(additions)) {
    const original=stories[theme];
    for (const last of original) {
      const i=original.indexOf(last)+1;
      const bag=[...original.slice(i), ...original.slice(0,i)];
      linkBag(bag,last);
      assert.notEqual(bag.at(-1),last);
      assert.deepEqual(bag.sort(),[...original].sort());
    }
  }
});
