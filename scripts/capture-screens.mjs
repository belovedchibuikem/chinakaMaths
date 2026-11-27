import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const outDir = path.resolve("..", "docs", "frontend", "screenshots");
await mkdir(outDir, { recursive: true });

const routes = [
  ["l01-splash", "/"],
  ["l02-welcome", "/welcome"],
  ["l03-role", "/role"],
  ["l04-profile", "/setup/profile"],
  ["l05-class", "/setup/class"],
  ["p01-login", "/auth/login"],
];

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

for (const [name, route] of routes) {
  await page.goto(`http://localhost:3000${route}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, `${name}.png`) });
  console.log(name);
}

await browser.close();
