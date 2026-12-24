// Browser check for a board drawing page: layer toggles, tooltips, label bounds, console.
// usage: node tests/viz_check.mjs <page.html> <screenshot-dir>   (exit code 0 = pass)
// Needs Google Chrome at the path below and Node 22 or newer.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [file, outDir] = process.argv.slice(2);
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9300 + Math.floor(Math.random() * 600);
const profile = mkdtempSync(join(tmpdir(), "vizchk-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--window-size=1100,2600", "about:blank",
], { stdio: "ignore" });

const result = { page: file, checks: {}, failures: [], warnings: [], console: [] };
const fail = (name, detail) => { result.failures.push(`${name}: ${detail}`); };

let ws;
try {
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) {
    try { ready = !!(await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; }
    catch { await sleep(200); }
  }
  if (!ready) throw new Error("Chrome debugging endpoint did not come up");

  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent("file://" + resolve(file))}`, { method: "PUT" })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0; const pending = new Map();
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === "Runtime.exceptionThrown") result.console.push({ level: "error", text: msg.params.exceptionDetails.text + " " + (msg.params.exceptionDetails.exception?.description || "") });
    if (msg.method === "Runtime.consoleAPICalled") result.console.push({ level: msg.params.type, text: msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ") });
    if (msg.method === "Log.entryAdded" && ["error", "warning"].includes(msg.params.entry.level)) result.console.push({ level: msg.params.entry.level, text: msg.params.entry.text + " " + (msg.params.entry.url || "") });
  };
  const send = (method, params = {}) => new Promise((res) => { const id = ++seq; pending.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error("page script error: " + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text) + " | script: " + expression.slice(0, 160));
    return r.result?.result?.value;
  };
  const shot = async (name, clip) => {
    const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
    writeFileSync(join(outDir, name), Buffer.from(r.result.data, "base64"));
  };

  await send("Runtime.enable"); await send("Log.enable"); await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 2600, deviceScaleFactor: 2, mobile: false });
  for (let i = 0; i < 50 && (await evaluate("document.readyState")) !== "complete"; i++) await sleep(100);
  await sleep(300);

  // ---- page identity
  result.checks.title = await evaluate("document.title");
  result.checks.h1 = await evaluate("document.querySelector('h1').textContent.trim()");
  result.checks.tables = await evaluate("document.querySelectorAll('table').length");
  result.checks.openRows = await evaluate("document.querySelectorAll('td.open').length");
  if (!/art r\d+/.test(result.checks.title)) fail("identity", "title does not name a drawing iteration: " + result.checks.title);

  // ---- five layers toggle
  const layers = ["copper", "comps", "silk", "vias", "keep"];
  const layerResult = {};
  for (const id of layers) {
    const state = await evaluate(`(() => {
      const g = document.getElementById(${JSON.stringify(id)}), cb = document.getElementById("lyr-" + ${JSON.stringify(id)});
      if (!g || !cb) return { missing: true };
      return { opacity: getComputedStyle(g).opacity, checked: cb.checked, elements: g.querySelectorAll('*').length };
    })()`);
    if (state.missing) { fail("layer " + id, "group or checkbox missing"); continue; }
    if (state.opacity !== "1" || !state.checked || state.elements === 0) fail("layer " + id, `unexpected initial state ${JSON.stringify(state)}`);
    await evaluate(`document.getElementById("lyr-" + ${JSON.stringify(id)}).click()`);
    await sleep(400);
    const off = await evaluate(`(() => { const g = document.getElementById(${JSON.stringify(id)}); return { opacity: getComputedStyle(g).opacity, hidden: g.classList.contains("hidden") }; })()`);
    if (off.opacity !== "0" || !off.hidden) fail("layer " + id, `did not hide: ${JSON.stringify(off)}`);
    await shot(`top-${id}-off.png`, { x: 0, y: 60, width: 1100, height: 820 });
    await evaluate(`document.getElementById("lyr-" + ${JSON.stringify(id)}).click()`);
    await sleep(400);
    const on = await evaluate(`getComputedStyle(document.getElementById(${JSON.stringify(id)})).opacity`);
    if (on !== "1") fail("layer " + id, `did not come back: opacity ${on}`);
    layerResult[id] = { elements: state.elements, hides: off.opacity === "0", returns: on === "1" };
  }
  result.checks.layers = layerResult;
  await shot("top-all-on.png", { x: 0, y: 60, width: 1100, height: 820 });

  // ---- tooltips: every component has a title, is hoverable on a visible part, and highlights on hover
  const comps = await evaluate(`[...document.querySelectorAll('g.comp')].map((g, i) => {
    const b = g.querySelector('.body'); const r = b.getBoundingClientRect(); let pt = null;
    for (let fy = 0.15; fy < 1 && !pt; fy += 0.2) for (let fx = 0.15; fx < 1 && !pt; fx += 0.2) {
      const x = r.x + r.width * fx, y = r.y + r.height * fy;
      if ((document.elementFromPoint(x, y)?.closest('g.comp') || null) === g) pt = { cx: x, cy: y };
    }
    return { i, title: g.querySelector('title')?.textContent.trim() || '', pt: pt || { cx: 0, cy: 0 }, hoverable: !!pt, w: r.width, h: r.height };
  })`);
  const tips = [];
  for (const c of comps) {
    if (!c.title) { fail("tooltip", `component ${c.i} has no title`); continue; }
    if (!c.hoverable) { fail("tooltip", `component ${c.i} ("${c.title.slice(0, 30)}…") has no visible point to hover (${c.w.toFixed(1)}x${c.h.toFixed(1)} px on screen)`); continue; }
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c.pt.cx, y: c.pt.cy });
    await sleep(150);
    const state = await evaluate(`(() => { const g = document.querySelectorAll('g.comp')[${c.i}]; const hit = document.elementFromPoint(${c.pt.cx}, ${c.pt.cy}); return { stroke: getComputedStyle(g.querySelector('.body')).stroke, hover: g.matches(':hover'), hit: hit ? hit.tagName + '.' + (hit.getAttribute('class') || '') : 'none', chain: [...document.querySelectorAll(':hover')].map(e => e.tagName).join('>'), scrollY: window.scrollY, inner: [window.innerWidth, window.innerHeight], dpr: window.devicePixelRatio }; })()`);
    if (!state.hover || state.stroke !== "rgb(255, 255, 255)") fail("tooltip", `component ${c.i} ("${c.title.slice(0, 30)}…") not highlighted on hover: ${JSON.stringify(state)}`);
    tips.push({ title: c.title.slice(0, 28), hoverable: c.hoverable, highlights: state.hover && state.stroke === "rgb(255, 255, 255)" });
  }
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 5 });
  result.checks.tooltips = tips;

  // ---- text stays inside the top drawing and labels do not overlap each other
  const geo = await evaluate(`(() => {
    const out = [], boxes = [];
    for (const id of ['top', 'bottom']) {
      const svg = document.getElementById(id); if (!svg) { out.push({ text: 'MISSING SVG ' + id }); continue; }
      const vb = svg.viewBox.baseVal;
      for (const t of svg.querySelectorAll('text')) {
        const b = t.getBBox();
        if (b.x < vb.x || b.y < vb.y || b.x + b.width > vb.x + vb.width || b.y + b.height > vb.y + vb.height) out.push({ svg: id, x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), text: t.textContent.trim().slice(0, 24) });
        if (id === 'top' && t.closest('#silk')) boxes.push({ x: b.x, y: b.y, w: b.width, h: b.height, text: t.textContent.trim().slice(0, 24) });
      }
    }
    const overlaps = [];
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (w > 0.5 && h > 0.5) overlaps.push([a.text, b.text, +w.toFixed(1), +h.toFixed(1)]);
    }
    return { outside: out, labelOverlaps: overlaps, labels: boxes.length };
  })()`);
  result.checks.textOutsideDrawing = geo.outside;
  result.checks.labelOverlaps = geo.labelOverlaps;
  result.checks.labelsChecked = geo.labels;
  if (geo.outside.length) fail("text", `${geo.outside.length} text element(s) extend beyond the drawing: ${JSON.stringify(geo.outside)}`);
  if (geo.labelOverlaps.length) result.warnings.push(`${geo.labelOverlaps.length} overlapping label pair(s): ${JSON.stringify(geo.labelOverlaps)}`);

  await shot("full-page.png");
} catch (e) {
  fail("harness", String(e?.message || e));
} finally {
  try { ws?.close(); } catch {}
  chrome.kill("SIGTERM");
}
const errors = result.console.filter((c) => c.level === "error" || c.level === "assert");
if (errors.length) fail("console", JSON.stringify(errors));
result.checks.consoleMessages = result.console;
console.log(JSON.stringify(result, null, 1));
process.exit(result.failures.length ? 1 : 0);
