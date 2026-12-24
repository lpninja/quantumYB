// Render the two board views of a drawing page to PNG files.
// usage: node tests/viz_render.mjs <page.html> <top.png> <bottom.png>
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const [file, topOut, bottomOut] = process.argv.slice(2);
const port = 9800 + Math.floor(Math.random() * 150);
const profile = mkdtempSync(join(tmpdir(), "vizshot-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--window-size=1100,2600", "about:blank"], { stdio: "ignore" });
let ws;
try {
  for (let i = 0; i < 60; i++) { try { if ((await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl) break; } catch { await sleep(200); } }
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent("file://" + resolve(file))}`, { method: "PUT" })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0; const pending = new Map();
  ws.onmessage = (m) => { const msg = JSON.parse(m.data); if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); } };
  const send = (method, params = {}) => new Promise((res) => { const id = ++seq; pending.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.result?.value;
  await send("Runtime.enable"); await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 2600, deviceScaleFactor: 2, mobile: false });
  for (let i = 0; i < 50 && (await ev("document.readyState")) !== "complete"; i++) await sleep(100);
  await ev(`document.querySelectorAll('.toolbar input').forEach(cb => { if (!cb.checked) cb.click(); })`);
  await sleep(600);
  const wraps = await ev(`[...document.querySelectorAll('.boardwrap')].map(w => { const r = w.getBoundingClientRect(); return { x: r.x + window.scrollX, y: r.y + window.scrollY, width: r.width, height: r.height }; })`);
  if (wraps.length !== 2) throw new Error("expected two board views, found " + wraps.length);
  const info = [];
  for (const [i, out] of [topOut, bottomOut].entries()) {
    const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { ...wraps[i], scale: 1 } });
    writeFileSync(out, Buffer.from(r.result.data, "base64"));
    info.push({ out: out.split("/").pop(), css: [Math.round(wraps[i].width), Math.round(wraps[i].height)] });
  }
  console.log(JSON.stringify(info));
} catch (e) { console.log("error", String(e?.message || e)); process.exitCode = 1; }
finally { try { ws?.close(); } catch {} chrome.kill("SIGTERM"); }
