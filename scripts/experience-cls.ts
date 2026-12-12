import { chromium } from "playwright";

import { cacheCaptureFonts } from "./screenshot-assets.ts";

const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 } });
    await cacheCaptureFonts(context);
    await context.addInitScript(() => {
      let score = 0;
      new PerformanceObserver((list) => {
        for (const item of list.getEntries()) {
          const shift = item as PerformanceEntry & { value: number; hadRecentInput: boolean };
          if (!shift.hadRecentInput) score += shift.value;
        }
        document.documentElement.dataset.cls = String(score);
      }).observe({ type: "layout-shift", buffered: true });
    });
    const page = await context.newPage();
    for (const route of ["default", "home", "users"]) {
      const response = await page.goto(
        new URL(`/dashboard/${route}`, process.argv[2] ?? "http://127.0.0.1:3000").href,
        { waitUntil: "networkidle" },
      );
      if (!response?.ok() || !page.url().endsWith(`/dashboard/${route}`)) throw Error("Unexpected route");
      await page.waitForTimeout(600);
      const score = await page.evaluate(() => Number(document.documentElement.dataset.cls ?? 0));
      console.log(route, width, score);
      if (score >= 0.05) process.exitCode = 1;
    }
    await context.close();
  }
} finally {
  await browser.close();
}
