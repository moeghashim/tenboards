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

import { captureRoutes, projectRouteTitle, routeCatalog } from "../src/navigation/route-catalog.ts";
import { sidebarItems } from "../src/navigation/sidebar/sidebar-items.ts";

test("catalog sections follow the visible sidebar, including primary and nested destinations", () => {
  const sections = new Map<string, string>();
  for (const group of sidebarItems) {
    for (const item of group.items) {
      const primary = ["home", "projects", "email", "chat", "assistant"].includes(item.id);
      for (const link of item.subItems ?? [item])
        sections.set(link.url, primary ? "Workspace" : (group.label ?? "More"));
    }
  }
  for (const { path } of captureRoutes) {
    if (projectRouteTitle(path)) {
      assert.equal(routeCatalog.find((row) => row.path === "/dashboard/projects")?.group, "Workspace");
      continue;
    }
    assert.equal(
      routeCatalog.find((row) => row.path === path)?.group,
      sections.get(path.replace(/\/$/, "")) ?? "Other screens",
      path,
    );
  }
});
