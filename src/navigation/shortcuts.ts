export const jumps = [
  ["h", "home"],
  ["d", "default"],
  ["p", "projects"],
  ["u", "users"],
  ["m", "mail"],
  ["a", "assistant"],
].map(([key, slug]) => ({ key, path: `/dashboard/${slug}` as const, hint: `g ${key}` }));
export const controls = { search: "⌘ / Ctrl K", sidebar: "[", help: "?", legacySidebar: "⌘ / Ctrl B" };
export function shortcutAllowed(
  event: Pick<KeyboardEvent, "repeat" | "defaultPrevented" | "isComposing" | "altKey">,
  editing: boolean,
  overlay: boolean,
) {
  return !editing && !overlay && !event.repeat && !event.defaultPrevented && !event.isComposing && !event.altKey;
}
