/** Isolated real-browser checks: synthetic API, neutral fields, no vendor/account data. */
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {createServer} from "node:net";
import {once} from "node:events";
import {mkdtemp, readFile, readdir, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {setTimeout as delay} from "node:timers/promises";
import {chromium} from "playwright";
import {build} from "vite";
import react from "@vitejs/plugin-react";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const temporary = await mkdtemp(path.join(tmpdir(), "satinlore-experience-browser-"));
const socket = createServer(); socket.listen(0, "127.0.0.1"); await once(socket, "listening");
const port = socket.address().port; await new Promise(resolve => socket.close(resolve));
const origin = `http://127.0.0.1:${port}`;
let child, browser;
const isolatedServerGroup = process.platform !== "win32";
let currentPhase = "initialising";
const phase = name => { currentPhase = name; console.log(`Experience browser phase: ${name}.`); };
async function bounded(promise, timeoutMs) {
  let timer;
  try { return await Promise.race([Promise.resolve(promise).then(() => true, () => false), new Promise(resolve => { timer = setTimeout(() => resolve(false), timeoutMs); })]); }
  finally { clearTimeout(timer); }
}
async function stopOwnedServer() {
  const owned = child; child = undefined;
  if (!owned) return;
  const closed = new Promise(resolve => { owned.once("close", resolve); owned.once("error", resolve); });
  const signal = name => {
    try {
      // A detached POSIX child starts its own group. Only this test's Wrangler
      // and descendants are signalled, never the runner or an unrelated server.
      if (isolatedServerGroup && owned.pid) process.kill(-owned.pid, name);
      else owned.kill(name);
    } catch (error) { if (error.code !== "ESRCH") console.warn("The isolated test server could not receive a cleanup signal."); }
  };
  signal("SIGTERM");
  if (!await bounded(closed, 3000)) { signal("SIGKILL"); await bounded(closed, 2000); }
  // Descendants must not keep this Node process alive through inherited pipes.
  owned.stdout?.destroy(); owned.stderr?.destroy(); owned.unref();
}
async function closeOwnedBrowser() {
  const owned = browser; browser = undefined;
  if (owned) await bounded(owned.close(), 5000);
}
const watchdog = setTimeout(() => {
  console.error(`Experience browser check exceeded its three-minute deadline during ${currentPhase}.`);
  process.exitCode = 1;
  const forcedExit = setTimeout(() => process.exit(1), 6000); forcedExit.unref();
  void Promise.allSettled([closeOwnedBrowser(), stopOwnedServer()]).finally(() => process.exit(1));
}, 180000);
watchdog.unref();
let serverLog = "";
const errors = [];
const requests = [];
const sessions = new Map();
const sid = "a83531b0-483e-4f14-bf5f-170db3542f37";
const token = "a".repeat(64); // Synthetic only, accepted by the isolated API fixture.
const privateCanary = "PRIVATE_FORM_CANARY_20261102";
const publicMarker = "A neutral public page change for replay verification.";

async function eventually(predicate, message, attempts = 100) {
  for (let i = 0; i < attempts; i++) { if (await predicate()) return; await delay(100); }
  assert.fail(message);
}
async function api(route) {
  const body = route.request().postDataJSON(); requests.push(body);
  if (body.action === "start") {
    sessions.set(sid, {numeric: [], visual: []});
    return route.fulfill({json: {ok: true, sid, token, format: "rrweb-v1", maxDurationMs: 600000,
      maxVisualBytes: 3145728, maxVisualEvents: 5000, maxVisualBatchBytes: 262144}});
  }
  if (body.action === "withdraw") { sessions.delete(body.sid); return route.fulfill({json: {ok: true, deleted: true}}); }
  const session = sessions.get(body.sid);
  assert.ok(session, "A batch needs an admitted synthetic session.");
  if (body.action === "append") session.numeric.push(...body.events);
  else if (body.action === "visual") {
    assert.equal(route.request().headers()["x-satinlore-replay"], "rrweb-v1");
    session.visual.push(...body.events);
  } else assert.fail("Unknown optional recording operation.");
  return route.fulfill({json: {ok: true, accepted: true, seq: body.seq}});
}
async function privacyChoice(page, name) {
  await page.getByRole("button", {name, exact: true}).click();
}
async function cookieSettings(page) {
  const button = page.getByRole("button", {name: /Cookie choices|Manage cookies|Privacy choices/i});
  await button.first().click();
}
async function listFiles(directory, prefix = "") {
  const result = [];
  for (const item of await readdir(directory, {withFileTypes: true})) {
    const name = path.posix.join(prefix, item.name);
    if (item.isDirectory()) result.push(...await listFiles(path.join(directory, item.name), name));
    else result.push(name);
  }
  return result;
}
const mime = name => name.endsWith(".js") ? "text/javascript" : name.endsWith(".css") ? "text/css" : name.endsWith(".webp") ? "image/webp" : name.endsWith(".svg") ? "image/svg+xml" : "text/html";

async function startWebsite(launch) {
  child = spawn(process.execPath, [path.join(ROOT, "node_modules/wrangler/bin/wrangler.js"),
    "dev", "--local", "--config", path.join(ROOT, "dist/server/wrangler.json"),
    "--var", `MARKETING_LAUNCH_ENABLED:${launch}`,
    "--persist-to", path.join(temporary, "state"), "--ip", "127.0.0.1", "--port", String(port), "--inspector-port", "0"],
    {cwd: ROOT, detached: isolatedServerGroup, env: {...process.env, WRANGLER_SEND_METRICS: "false"}, stdio: ["ignore", "pipe", "pipe"]});
  let spawnFailed = false; child.once("error", () => { spawnFailed = true; });
  const log = chunk => { serverLog = (serverLog + chunk).slice(-8000); };
  child.stdout.on("data", log); child.stderr.on("data", log);
  await eventually(async () => {
    if (spawnFailed || child.exitCode !== null) throw Error("Isolated website server stopped: " + serverLog);
    try { return (await fetch(origin, {signal: AbortSignal.timeout(500)})).ok; } catch { return false; }
  }, "The isolated website server did not become ready.");
}
async function checkFirstSampleActivation() {
  const context = await browser.newContext({viewport: {width: 390, height: 844}});
  let release;
  const scriptsReady = new Promise(resolve => { release = resolve; });
  try {
    const page = await context.newPage();
    await page.route("**/*", async route => {
      if (route.request().resourceType() === "script") await scriptsReady;
      await route.continue();
    });
    await page.goto(origin, {waitUntil: "commit"});
    const historyLength = await page.evaluate(() => history.length);
    const notice = page.locator(".cookie-popup");
    await notice.getByRole("button", {name: /Close and use essential/}).click();
    await notice.waitFor({state: "hidden"});
    const stars = page.locator('.story-card[data-sample="stars"]');
    await stars.click();
    const first = page.locator("#sample-opening-stars");
    await first.waitFor({state: "visible"});
    assert.match(await first.textContent(), /In the roof of the observatory/);
    await first.getByRole("button", {name: "Close sample"}).click();
    await first.waitFor({state: "hidden"});

    await stars.click();
    await first.waitFor({state: "visible"});
    release();
    const interactive = page.locator("#sample-dialog");
    await interactive.waitFor({state: "visible"});
    assert.equal(await interactive.getByRole("heading", {name: "Under Glass Stars"}).count(), 1);
    await first.waitFor({state: "hidden"});
    await interactive.getByRole("button", {name: "Next passage"}).click();
    assert.match(await page.locator("#sample-count").textContent(), /2 of 3/);
    await page.keyboard.press("Escape");
    await interactive.waitFor({state: "hidden"});
    assert.equal(await stars.evaluate(el => el === document.activeElement), true);
    assert.equal(page.url(), origin + "/");
    assert.equal(await page.evaluate(() => history.length), historyLength);
    assert.equal(await notice.count(), 0, "A notice closed before hydration should stay closed.");
    assert.equal((await context.cookies()).find(c => c.name === "satinlore_consent")?.value, "v2.0.0");
  } finally { release(); await context.close(); }
}

async function checkShortScreen(page) {
  await page.evaluate(() => document.fonts.ready);
  const visible = await page.evaluate(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    const popup = box(".cookie-popup");
    const controls = [".login", ".small-cta", ".hero-actions .primary", ".hero-actions .secondary",
      ".cookie-popup .experience-close", ".cookie-options > button[value=reject]", ".cookie-options > button[value=accept]", ".cookie-options summary"];
    return {
      width: document.documentElement.scrollWidth,
      clear: popup.top >= box(".topbar").bottom && popup.bottom <= box(".hero-kicker").top && popup.bottom < box("#hero-title").top,
      blocked: controls.filter(selector => {
        const r = box(selector);
        return r.height < 44 || r.top < 0 || r.bottom > innerHeight ||
          !document.querySelector(selector).contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }),
    };
  });
  assert.deepEqual(visible, {width: 320, clear: true, blocked: []});
}

async function checkCookieForms() {
  const context = await browser.newContext({viewport: {width: 320, height: 568}, javaScriptEnabled: false});
  try {
    const page = await context.newPage();
    const notice = page.getByRole("dialog", {name: "Cookies on SatinLore"});
    for (const [action, value] of [["reject", "v2.0.0"], ["accept", "v2.1.1"], ["save", "v2.1.0"]]) {
      await context.clearCookies();
      await page.goto(origin);
      await notice.waitFor();
      await checkShortScreen(page);
      await page.locator(".login").click({trial: true, timeout: 4000});
      await page.locator('[data-metric-cta="hero"]').click({trial: true, timeout: 4000});
      if (action === "save") {
        await notice.locator("summary").click();
        assert.equal(await notice.locator('[name="analytics"]').isChecked(), false);
        assert.equal(await notice.locator('[name="experience"]').isChecked(), false);
        await notice.locator('[name="analytics"]').check();
      }
      await notice.locator(`[value="${action}"]`).click();
      await notice.waitFor({state: "hidden"});
      assert.equal(page.url(), origin + "/");
      assert.equal((await context.cookies()).find(c => c.name === "satinlore_consent")?.value, value);
    }
    await context.clearCookies();
    await context.setExtraHTTPHeaders({DNT: "1"});
    await page.goto(origin);
    await checkShortScreen(page);
    assert.equal(await notice.locator('[value="accept"]').isDisabled(), true);
    const aliases = {
      help: "help", faq: "help", login: "login", "sign-in": "login", signin: "login",
      signup: "signup", "sign-up": "signup", register: "signup",
    };
    for (const [route, destination] of Object.entries(aliases)) {
      const result = await context.request.get(origin + "/" + route + "?next=https://example.invalid/&code=example", {maxRedirects: 0});
      assert.equal(result.status(), 302);
      // Wrangler dev rewrites the configured host in Location to its local address.
      assert.ok([`https://app.satinlore.com/${destination}`, `https://app.127.0.0.1:${port}/${destination}`].includes(result.headers().location), route);
    }
    const missing = await page.goto(origin + "/unknown-page");
    assert.equal(missing.status(), 404);
    assert.equal(await page.getByRole("heading", {name: "Page not found"}).count(), 1);
    assert.equal(await page.getByRole("link", {name: "Go to homepage"}).getAttribute("href"), "/");
    assert.equal(await page.getByRole("link", {name: "contact us"}).getAttribute("href"), "/contact");
    await page.goto(origin + "/waitlist");
    const brands = page.getByRole("link", {name: "SatinLore home", exact: true});
    assert.deepEqual(await brands.evaluateAll(links => links.map(link => link.getAttribute("href"))), ["/", "/"]);
    assert.equal(await page.getByRole("link", {name: "Start reading for free"}).getAttribute("href"), "https://app.satinlore.com/signup");
    assert.equal(await page.getByRole("link", {name: "Sign in", exact: true}).getAttribute("href"), "https://app.satinlore.com/login");
    assert.equal(await page.locator(".hero a.button").getAttribute("href"), "#waitlist");
  } finally { await context.close(); }
}

async function checkLaunchHome() {
  const context = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 2, reducedMotion: "reduce"});
  try {
    const page = await context.newPage();
    const response = await page.goto(origin);
    assert.equal(response.status(), 200);
    const consent = page.getByRole("dialog", {name: "Cookies on SatinLore"});
    const reject = consent.getByRole("button", {name: "Reject all optional cookies"});
    await reject.waitFor();
    const signIn = page.getByRole("link", {name: "Sign in", exact: true});
    assert.equal(await signIn.getAttribute("href"), "https://app.satinlore.com/login");
    await signIn.click({trial: true, timeout: 4000});
    assert.equal(await page.getByRole("link", {name: "Sign up", exact: true}).getAttribute("href"), "https://app.satinlore.com/signup");
    assert.equal(await page.getByRole("link", {name: "Reader help"}).getAttribute("href"), "https://app.satinlore.com/help");
    const primary = page.getByRole("link", {name: "Start reading for free"}).first();
    assert.equal(await primary.getAttribute("href"), "https://app.satinlore.com/signup");
    await primary.click({trial: true, timeout: 4000});
    assert.equal(await page.locator(".hero-art img").evaluate(image => new URL(image.currentSrc).pathname), "/images/reading-room/hero-960.avif");
    for (const [width, height] of [[390, 770], [375, 812], [667, 375], [812, 375], [1280, 720], [1680, 855]]) {
      await page.setViewportSize({width, height});
      const covered = await consent.evaluate(dialog => {
        const popup = dialog.getBoundingClientRect();
        return [".topbar", ".hero-kicker", "#hero-title", ".deck", ".hero-actions", ".control-note", ".hero-feature"].filter(selector => {
          const r = document.querySelector(selector).getBoundingClientRect();
          return r.right > popup.left && r.left < popup.right && r.top < popup.bottom && r.bottom > popup.top;
        });
      });
      assert.deepEqual(covered, [], `Cookie popup at ${width} × ${height}`);
    }
    await page.setViewportSize({width: 320, height: 568});
    await checkShortScreen(page);
    await page.getByRole("button", {name: "Open navigation"}).focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator(":focus").textContent(), "Reading room");
    await page.locator("#site-nav a").first().click({trial: true, timeout: 4000});
    await page.keyboard.press("Tab");
    assert.equal(await page.locator(":focus").textContent(), "How it works");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(":focus").getAttribute("aria-label"), "Open navigation");
    await consent.waitFor({state: "visible", timeout: 4000});
    assert.equal((await context.cookies()).some(c => c.name === "satinlore_consent"), false);
    await reject.click();
    await consent.waitFor({state: "hidden"});
    await page.setViewportSize({width: 390, height: 844});
    const sample = page.getByRole("button", {name: /Gothic romance The Midnight Garden Read sample/i});
    await sample.click();
    const dialog = page.locator("#sample-dialog");
    await dialog.getByRole("button", {name: "Next beat"}).click();
    assert.match(await dialog.getByRole("status").textContent(), /1 of 8 seconds/);
    await page.keyboard.press("Escape");
    await dialog.waitFor({state: "hidden"});
    assert.equal(await sample.evaluate(el => el === document.activeElement), true);
    await page.emulateMedia({reducedMotion: "no-preference"});
    await sample.click();
    await dialog.getByRole("button", {name: "Play pattern"}).click();
    const wave = dialog.locator("#sample-scroll");
    const start = await wave.getAttribute("transform");
    await eventually(async () => (await wave.getAttribute("transform")) !== start, "The pattern trace should move.");
    await dialog.getByRole("button", {name: "Pause pattern"}).click();
    const paused = await wave.getAttribute("transform");
    await delay(100);
    assert.equal(await wave.getAttribute("transform"), paused);
    await dialog.getByRole("button", {name: "Close sample"}).click();
    await page.reload();
    assert.equal(await consent.count(), 0);
    const choices = page.getByRole("link", {name: "Privacy choices"});
    await choices.click();
    const settings = page.getByRole("dialog", {name: "Cookie settings"});
    await settings.waitFor();
    await page.keyboard.press("Escape");
    await settings.waitFor({state: "hidden"});
    assert.equal(await choices.evaluate(el => el === document.activeElement), true);
    await context.clearCookies();
    await page.reload();
    await reject.focus();
    await page.keyboard.press("Escape");
    await consent.waitFor({state: "hidden"});
    await eventually(async () => (await context.cookies()).find(c => c.name === "satinlore_consent")?.value === "v2.0.0", "Escape should leave optional cookies off.");
  } finally { await context.close(); }
}

try {
  phase("checking public launch navigation and sample playback");
  await startWebsite(true);
  browser = await chromium.launch({headless: true});
  await checkCookieForms();
  await checkFirstSampleActivation();
  await checkLaunchHome();
  await stopOwnedServer();
  phase("starting isolated waitlist website");
  await startWebsite(false);
  phase("checking cookie consent and capture");
  console.log(`Experience browser verification: Chromium ${browser.version()}.`);
  const context = await browser.newContext({viewport: {width: 1360, height: 940}});
  await context.route("**/api/experience", api);
  await context.route("**/api/metrics", route => route.fulfill({status: 204}));
  const page = await context.newPage();
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin);
  await page.getByRole("button", {name: "Accept all cookies", exact: true}).waitFor();
  const liveBackground = await page.locator("body").evaluate(element => getComputedStyle(element).backgroundColor);
  assert.equal(liveBackground, "rgb(23, 18, 23)", "The waitlist uses the dark site background.");
  assert.equal(requests.length, 0, "No recording request precedes a cookie choice.");
  await privacyChoice(page, "Reject non-essential cookies");
  await page.locator('details[data-experience-faq="1"] > summary').click();
  await page.mouse.wheel(0, 400);
  await page.locator("#waitlist-name").fill(privateCanary);
  await page.locator("#waitlist-email").fill("synthetic-replay@example.invalid");
  await delay(600);
  assert.equal(requests.length, 0, "Rejection must leave recording off.");
  await cookieSettings(page);
  await privacyChoice(page, "Accept all cookies");
  await eventually(() => requests.some(body => body.action === "start"), "Opt-in did not admit a recording.");
  const admission = requests.find(body => body.action === "start");
  assert.equal(admission.v, 2); assert.equal(admission.format, "rrweb-v1");
  await eventually(() => sessions.get(sid)?.visual.some(event => event.type === 2), "A detailed page snapshot was not retained.");
  await page.locator("#waitlist-name").fill(privateCanary + "_CHANGED");
  await page.evaluate(marker => {
    const node = document.createElement("p"); node.id = "synthetic-public-change"; node.textContent = marker;
    document.querySelector('[data-experience-section="hero"]').append(node);
  }, publicMarker);
  await page.locator('details[data-experience-faq="2"] > summary').click();
  await page.mouse.move(400, 300); await page.mouse.click(450, 350);
  await page.mouse.wheel(0, 350);
  await eventually(() => sessions.get(sid)?.visual.some(event => event.type === 3 && event.data?.source === 0 && JSON.stringify(event).includes(publicMarker)), "A public DOM mutation after the snapshot did not appear in visual recording.");
  const recording = {format: "rrweb-v1", events: structuredClone(sessions.get(sid).visual), incomplete: false};
  for (const event of recording.events) assert.ok(Buffer.byteLength(JSON.stringify(event)) <= 262144, "The captured event exceeds the bounded visual batch.");
  const captured = JSON.stringify(requests);
  assert.ok(!captured.includes(privateCanary), "Typed private form text leaked into a recording payload.");
  assert.ok(!captured.includes("synthetic-replay@example.invalid"), "An email field leaked into a recording payload.");
  const walk = node => { if (!node || typeof node !== "object") return; assert.ok(!["form", "input", "textarea", "select", "script", "iframe"].includes(node.tagName), "Private/active DOM was retained."); for (const child of node.childNodes || []) walk(child); };
  for (const event of recording.events) if (event.type === 2) walk(event.data.node);
  await cookieSettings(page); await privacyChoice(page, "Reject non-essential cookies");
  await eventually(() => requests.some(body => body.action === "withdraw"), "Withdrawal did not remove the current recording.");
  assert.equal(sessions.size, 0);
  const stoppedAt = requests.length;
  await page.mouse.move(200, 200); await page.mouse.wheel(0, -350); await delay(800);
  assert.equal(requests.length, stoppedAt, "Capture continued after withdrawal.");
  await page.setViewportSize({width: 390, height: 844});
  await cookieSettings(page);
  assert.ok(await page.locator("body").evaluate(el => el.scrollWidth <= el.ownerDocument.documentElement.clientWidth + 1), "Cookie choices overflow a phone viewport.");
  await privacyChoice(page, "Reject non-essential cookies");
  await context.close();
  phase("building isolated admin replay");

  // Compile the real admin player into an isolated fixture. It has no production
  // routing, accounts or auth bypass. The actual protected-shell policy is used.
  const output = path.join(temporary, "replay");
  await build({configFile: false, root: path.join(ROOT, "tests/browser"),
    plugins: [react()], resolve: {alias: {"@": ROOT}}, build: {outDir: output, emptyOutDir: true}});
  const files = new Set(await listFiles(output));
  const shellSource = await readFile(path.join(ROOT, "lib/visual-replay-shell.ts"), "utf8");
  // Node22's native TypeScript stripping is enabled by the CI script invocation.
  const {visualReplayShellResponse} = await import("../lib/visual-replay-shell.ts");
  assert.ok(shellSource.includes("script-src 'none'"));
  const replayContext = await browser.newContext({viewport: {width: 1440, height: 1000}});
  const unexpected = [];
  await replayContext.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== "https://satinlore.com") {unexpected.push(url.origin); return route.abort();}
    if (url.pathname === "/fixture-recording.json") return route.fulfill({json: recording});
    if (url.pathname === "/admin/experience/visual-preview") {
      const response = visualReplayShellResponse();
      return route.fulfill({status: 200, headers: Object.fromEntries(response.headers), body: await response.text()});
    }
    const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (files.has(name)) return route.fulfill({contentType: mime(name), body: await readFile(path.join(output, name))});
    if (/^\/images\/landing\/(?:analysis|reading|rhythms|controls|beta)\.webp$/.test(url.pathname) || url.pathname === "/favicon.svg") {
      return route.fulfill({contentType: mime(url.pathname), body: await readFile(path.join(ROOT, "public", url.pathname.slice(1)))});
    }
    unexpected.push(url.pathname); return route.abort();
  });
  const replay = await replayContext.newPage(); replay.on("pageerror", error => errors.push(error.message));
  await replay.goto("https://satinlore.com/");
  phase("checking recorded layout and sandbox");
  const outer = replay.frameLocator('iframe[title="Protected visual session replay"]');
  const inner = outer.frameLocator('iframe[title="Recorded website page"]');
  await inner.locator("body").waitFor();
  assert.equal(await replay.locator('iframe[title="Protected visual session replay"]').getAttribute("sandbox"), "allow-same-origin");
  assert.equal(await outer.locator('iframe[title="Recorded website page"]').getAttribute("sandbox"), "allow-same-origin");
  assert.equal(await inner.locator("form,input,textarea,select,script").count(), 0);
  assert.ok(!(await inner.locator("body").innerText()).includes(privateCanary));
  const appearance = await inner.locator("body").evaluate(el => ({
    background: getComputedStyle(el).backgroundColor,
    headline: parseFloat(getComputedStyle(el.querySelector(".hero h1")).fontSize),
    font: getComputedStyle(el.querySelector(".hero h1")).fontFamily,
  }));
  assert.equal(appearance.background, liveBackground, "The recorded page must retain its stylesheet and background.");
  assert.ok(appearance.headline > 40, "The headline lost its recorded styling.");
  assert.match(appearance.font, /Georgia/);
  await eventually(() => inner.locator(".hero img").first().evaluate(image => image.complete), "The fixed public hero asset did not finish loading.");
  assert.ok(await inner.locator(".hero img").first().evaluate(image => image.naturalWidth > 0), "The fixed public hero asset did not load.");
  phase("checking replay controls");
  await replay.getByRole("button", {name: "Play", exact: true}).click();
  await replay.getByRole("button", {name: "Pause", exact: true}).click();
  await replay.getByLabel("Speed", {exact: true}).selectOption("2");
  await replay.getByLabel("Replay position", {exact: true}).press("End");
  await inner.getByText(publicMarker, {exact: true}).waitFor();
  phase("checking inherited replay network policy");
  // No async callback or timer may run in the intentionally script-disabled
  // replay frame. Insert synchronously, then observe its result from Node.
  await inner.locator("body").evaluate(el => {
    const image = el.ownerDocument.createElement("img");
    image.id = "synthetic-replay-network-probe";
    image.src = "https://example.invalid/replay-network-probe.png"; el.append(image);
  });
  await eventually(() => inner.locator("#synthetic-replay-network-probe").evaluate(image => image.complete), "The CSP image probe did not finish.");
  assert.equal(await inner.locator("#synthetic-replay-network-probe").evaluate(image => image.naturalWidth), 0, "The inherited replay CSP must deny a foreign image.");
  assert.deepEqual(unexpected, [], "A replay attempted an unapproved network request.");
  assert.deepEqual(errors, [], "Optional recording or replay produced an unhandled page error.");
  await replayContext.close();
  console.log("Experience browser checks passed: consent/rejection, detailed snapshot and DOM changes, masked form canaries, withdrawal, phone cookie choices, actual sandboxed admin playback and closed replay network. No production data, screen capture or external service used.");
} finally {
  phase("cleaning up owned browser and server");
  await Promise.allSettled([closeOwnedBrowser(), stopOwnedServer()]);
  await bounded(rm(temporary, {recursive: true, force: true}), 3000);
  clearTimeout(watchdog);
  phase("cleanup complete");
  // This unreferenced guard does not delay a clean exit. It makes an unexpected
  // leaked handle a bounded failure instead of consuming the full CI job.
  const exitGuard = setTimeout(() => { console.error("Experience browser cleanup left an open process handle."); process.exit(1); }, 15000);
  exitGuard.unref();
}
