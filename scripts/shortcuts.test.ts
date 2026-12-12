import { jumps, shortcutAllowed } from "../src/navigation/shortcuts.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("unique route chords and editor/modal suppression", () => {
  assert.deepEqual(
    jumps.map((j) => j.key),
    [..."hdpuma"],
  );
  assert.equal(new Set(jumps.map((j) => j.path)).size, 6);
  const event = { repeat: false, defaultPrevented: false, isComposing: false, altKey: false };
  assert.ok(shortcutAllowed(event, false, false));
  for (const key of Object.keys(event)) assert.ok(!shortcutAllowed({ ...event, [key]: true }, false, false));
  assert.ok(!shortcutAllowed(event, true, false));
  assert.ok(!shortcutAllowed(event, false, true));
});
