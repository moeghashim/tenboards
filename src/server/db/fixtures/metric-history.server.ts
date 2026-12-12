import { selectSource } from "../../data/source-config";
import { runtimeEnvironment } from "../../runtime.server";

// Indexed sample observations only. Never imply history for a connected database.
const samples = [
  [88, 92, 89, 95, 96, 94, 99, 98, 104, 102, 108, 112],
  [100, 98, 102, 96, 94, 95, 88, 92, 86, 85, 87, 80],
  [92, 96, 98, 96, 103, 101, 106, 104, 105, 109, 107, 111],
  [96, 98, 97, 99, 95, 101, 98, 102, 101, 104, 103, 105],
  [100, 101, 103, 99, 105, 103, 104, 105, 107, 106, 108, 110],
];
export function metricHistory(renderedAt: string, directions: readonly number[]) {
  if (selectSource(runtimeEnvironment()) !== "demo") return [];
  const phase = Math.floor(Date.parse(renderedAt) / 86400000);
  return directions.map((direction, i) =>
    samples[Math.abs(direction)].map(
      (v, j) => (direction < 0 ? 200 - v : v) + (j === 0 || j === 11 ? 0 : Math.sin(phase + i + j) * 1.5),
    ),
  );
}
