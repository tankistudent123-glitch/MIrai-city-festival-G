import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("JavaScript entry files pass node syntax checks", () => {
  for (const file of ["script.js", "scene3d.js", "sw.js"]) {
    const result = spawnSync(process.execPath, ["--check", file], {
      cwd: root,
      encoding: "utf8"
    });
    assert.equal(result.status, 0, `${file}: ${result.stderr}`);
  }
});

test("index contains the core gameplay and PWA surfaces", () => {
  const html = read("index.html");
  assert.match(html, /id="gameCanvas"/);
  assert.match(html, /id="startButton"/);
  assert.match(html, /id="playAgainButton"/);
  assert.match(html, /manifest\.webmanifest/);
  assert.match(html, /id="installButton"/);
  assert.match(html, /id="profileModal"/);
  assert.match(html, /id="onlineRoomPanel"/);
});

test("city atmosphere options persist and render without changing the default", () => {
  const html = read("index.html");
  const script = read("script.js");
  const scene = read("scene3d.js");
  assert.match(html, /id="weatherButton"/);
  assert.match(script, /return "sakura";/);
  assert.match(script, /WEATHER_SAVE_KEY/);
  assert.match(script, /weatherMode, player/);
  assert.match(scene, /weatherMode === "snow"/);
  assert.match(scene, /weatherMode === "rain"/);
  assert.match(scene, /snowAttribute\.needsUpdate = true/);
  assert.match(scene, /rainAttribute\.needsUpdate = true/);
});

test("resonance burst is charged, upgradeable, persisted, and available in co-op", () => {
  const html = read("index.html");
  const script = read("script.js");
  assert.match(html, /id="ultimateButton"/);
  assert.match(html, /data-upgrade="ultimate"/);
  assert.match(script, /function addUltimateCharge/);
  assert.match(script, /function activateUltimate/);
  assert.match(script, /ultimateCharge = clampInteger\(snapshot\.ultimateCharge, 0, 100/);
  assert.match(script, /action === "ultimate"/);
  assert.match(script, /key === "r"/);
});

test("manifest and offline service worker are valid", () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.id, "./");

  const sw = read("sw.js");
  assert.match(sw, /CACHE_VERSION/);
  assert.match(sw, /event\.request\.mode\s*===\s*"navigate"/);
  assert.match(sw, /Offline asset unavailable/);
});

test("save/load guards cover versions and malformed run checks", () => {
  const script = read("script.js");
  assert.match(script, /PROFILE_VERSION/);
  assert.match(script, /RUN_VERSION/);
  assert.match(script, /normalizeProfile/);
  assert.match(script, /savedAt/);
  assert.match(script, /validGameStates/);
  assert.match(script, /clearRunProgress/);
});

test("retry, unlock, and multiplayer authority guards exist", () => {
  const script = read("script.js");
  assert.match(script, /startAtQuestLevel\(selectedQuestLevel\)/);
  assert.match(script, /playerProfile\.unlockedLevel/);
  assert.match(script, /targetPlayer\.health/);
  assert.match(script, /onlineRole !== "guest"/);
  assert.match(script, /cleanupOnlineConnection/);
  assert.match(script, /lastRoomSnapshotSeq/);
});

test("pause, modal, and mobile stability hooks exist", () => {
  const script = read("script.js");
  assert.match(script, /document\.hidden/);
  assert.match(script, /lostpointercapture/);
  assert.match(script, /if \(locationModalOpen\)/);
  assert.match(script, /!running \|\| ended \|\| paused \|\| locationModalOpen/);

  const css = read("style.css");
  assert.match(css, /safe-area-inset-left/);
  assert.match(css, /safe-area-inset-right/);
  assert.match(css, /max-width:360px/);
  assert.match(css, /orientation:landscape/);
});
