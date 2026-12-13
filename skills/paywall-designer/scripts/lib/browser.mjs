/**
 * Finds a Chromium browser already on the machine (Chrome, Edge, Chromium,
 * Brave). Nothing is downloaded: playwright-core drives the one you have.
 * Set PAYWALL_DESIGNER_CHROME to point at a specific one.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

export function findChrome() {
  const home = os.homedir();
  const pf = process.env["PROGRAMFILES"] || "C:/Program Files";
  const pf86 = process.env["PROGRAMFILES(X86)"] || "C:/Program Files (x86)";
  const local = process.env["LOCALAPPDATA"] || path.join(home, "AppData/Local");
  const found = [
    process.env.PAYWALL_DESIGNER_CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    path.join(home, "Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    path.join(pf, "Google/Chrome/Application/chrome.exe"),
    path.join(pf86, "Google/Chrome/Application/chrome.exe"),
    path.join(local, "Google/Chrome/Application/chrome.exe"),
    path.join(pf86, "Microsoft/Edge/Application/msedge.exe"),
    path.join(pf, "Microsoft/Edge/Application/msedge.exe"),
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium",
    "/usr/bin/microsoft-edge",
  ].find((p) => p && fs.existsSync(p));
  if (!found) {
    console.error("No Chrome, Edge or Chromium found. Install Chrome, or set PAYWALL_DESIGNER_CHROME to the browser's path.");
    process.exit(2);
  }
  return found;
}

/** playwright-core from the project you are in, else from the skill folder. */
export function loadPlaywright() {
  for (const base of [process.cwd(), path.join(here, "..", "..")]) {
    try { return createRequire(path.join(base, "package.json"))("playwright-core").chromium; } catch {}
  }
  console.error("playwright-core not found. Run once:\n  npm install\nin " + path.join(here, "..", ".."));
  process.exit(2);
}
