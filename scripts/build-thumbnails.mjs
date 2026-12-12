import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import SIZE from "../lib/thumbnail-size.json" with { type: "json" };

const [base = "http://localhost:3000", only] = process.argv.slice(2);
const DEVICE_SCALE = 2;
const SETTLE_MS = { default: 5000, "knit-image-preview": 18000 };
const BROWSERS = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

const browser = BROWSERS.find((candidate) => candidate && existsSync(candidate));
if (!browser) throw new Error("Chrome or Edge not found. Set the CHROME environment variable to its path.");

const root = path.join(import.meta.dirname, "..");
const out = path.join(root, "public/thumbnails");
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(path.join(tmpdir(), "offset-thumbnails-"));
const chrome = spawn(browser, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const { host } = await new Promise((resolve) => chrome.stderr.on("data", (data) => {
  const url = /ws:\/\/\S+/.exec(data);
  if (url) resolve(new URL(url[0]));
}));
const targets = await (await fetch(`http://${host}/json/list`)).json();
const socket = new WebSocket(targets.find((target) => target.type === "page").webSocketDebuggerUrl);
await new Promise((resolve) => (socket.onopen = resolve));

const pending = new Map();
let id = 0;
socket.onmessage = ({ data }) => {
  const reply = JSON.parse(data);
  pending.get(reply.id)?.(reply.result);
};
const send = (method, params) => new Promise((resolve) => {
  pending.set(++id, resolve);
  socket.send(JSON.stringify({ id, method, params }));
});

await send("Emulation.setDeviceMetricsOverride", { ...SIZE, deviceScaleFactor: DEVICE_SCALE, mobile: false });
await send("Emulation.setFocusEmulationEnabled", { enabled: true });

for (const file of readdirSync(path.join(root, "components/ui")).filter((name) => name.endsWith(".tsx") && (!only || name === `${only}.tsx`))) {
  const slug = file.replace(".tsx", "");
  await send("Page.navigate", { url: `${base}/thumbnail/${slug}` });
  await sleep(1000);
  await send("Runtime.evaluate", { expression: "document.documentElement.style.scrollbarGutter = 'auto'" });
  await sleep(SETTLE_MS[slug] ?? SETTLE_MS.default);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  await sharp(Buffer.from(data, "base64")).webp({ quality: 82 }).toFile(path.join(out, `${slug}.webp`));
  console.log(slug);
}

await send("Browser.close");
socket.close();
chrome.stderr.destroy();
