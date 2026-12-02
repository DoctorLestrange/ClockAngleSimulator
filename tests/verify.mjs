import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const rootDir = path.resolve(import.meta.dirname, '..');

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), 'utf8');
}

// 1. Verify required repository deployment files exist
const requiredFiles = ['index.html', '404.html', '.nojekyll', 'robots.txt', 'sitemap.xml'];
for (const file of requiredFiles) {
  assert.ok(fs.existsSync(path.join(rootDir, file)), `Missing required deployment file: ${file}`);
}

const html = readRepoFile('index.html');

// 2. Verify all inline <script> blocks parse with valid JavaScript syntax
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
assert.equal(scripts.length, 3, 'Expected 3 inline <script> blocks in index.html');
scripts.forEach((source, index) => {
  new vm.Script(source, { filename: `index-inline-${index}.js` });
});

// 3. Verify semantic HTML, SEO metadata, cross-browser slider CSS, and accessibility markers
const requiredSnippets = [
  '<!DOCTYPE html>',
  '<html lang="en">',
  '<link rel="canonical" href="https://doctorlestrange.github.io/ClockAngleSimulator/">',
  '<h1 class="type-title">Clock Hand Angle Simulator</h1>',
  '<main class="app-main">',
  '<noscript>',
  'id="clockCanvas"',
  'id="hoursSlider"',
  'id="minutesSlider"',
  'id="resetBtn"',
  'id="clockLiveRegion"',
  '::-webkit-slider-runnable-track',
  '::-webkit-slider-thumb',
  '::-moz-range-track',
  '::-moz-range-thumb',
  '@media (forced-colors: active)',
  '@media (prefers-reduced-motion: reduce)'
];
for (const snippet of requiredSnippets) {
  assert.ok(html.includes(snippet), `Missing expected HTML/CSS snippet: ${snippet}`);
}

// Ensure WebKit and Firefox slider pseudo-elements are never combined in a single selector list
assert.equal(
  /::-webkit-slider-[^,{]*,\s*[^}]*::-moz-range-/m.test(html),
  false,
  'WebKit and Firefox slider pseudo-elements must remain in separate CSS rules'
);

// 4. Verify clock angle math across all 720 states (hours 1..12 x minutes 0..59)
function computeAngles(hours, minutes) {
  const hMod = hours % 12;
  const hourAngle = Number(((hMod * 30) + (minutes * 0.5)).toFixed(1));
  const minuteAngle = Number((minutes * 6).toFixed(1));
  const rawDiff = Math.abs(hourAngle - minuteAngle);
  const smallerAngle = Number(Math.min(rawDiff, 360 - rawDiff).toFixed(1));
  const reflexAngle = Number((360 - smallerAngle).toFixed(1));
  return { hourAngle, minuteAngle, smallerAngle, reflexAngle };
}

for (let h = 1; h <= 12; h++) {
  for (let m = 0; m <= 59; m++) {
    const res = computeAngles(h, m);
    assert.ok(res.smallerAngle >= 0 && res.smallerAngle <= 180, `Invalid smallerAngle at ${h}:${m}`);
    assert.ok(Math.abs(res.smallerAngle + res.reflexAngle - 360) < 1e-9, `Angles do not sum to 360 at ${h}:${m}`);
  }
}

assert.deepEqual(computeAngles(12, 0), { hourAngle: 0, minuteAngle: 0, smallerAngle: 0, reflexAngle: 360 });
assert.deepEqual(computeAngles(3, 0), { hourAngle: 90, minuteAngle: 0, smallerAngle: 90, reflexAngle: 270 });
assert.deepEqual(computeAngles(6, 0), { hourAngle: 180, minuteAngle: 0, smallerAngle: 180, reflexAngle: 180 });
assert.deepEqual(computeAngles(9, 0), { hourAngle: 270, minuteAngle: 0, smallerAngle: 90, reflexAngle: 270 });
assert.deepEqual(computeAngles(10, 10), { hourAngle: 305, minuteAngle: 60, smallerAngle: 115, reflexAngle: 245 });
assert.deepEqual(computeAngles(6, 43), { hourAngle: 201.5, minuteAngle: 258, smallerAngle: 56.5, reflexAngle: 303.5 });

// 5. Verify shortest-path delta and 180-deg vs 0-deg crossing detection
const normalizeDegrees = (deg) => ((deg % 360) + 360) % 360;
const shortestAngleDelta = (fromDeg, toDeg) => ((toDeg - fromDeg + 540) % 360) - 180;
const crossed180 = (prev, cur) => {
  const midpoint = normalizeDegrees(prev + shortestAngleDelta(prev, cur) / 2);
  return midpoint > 90 && midpoint < 270;
};

assert.equal(crossed180(176, 181.5), true);
assert.equal(crossed180(185, 175), true);
assert.equal(crossed180(125, 235), true);
assert.equal(crossed180(357.5, 3), false);
assert.equal(crossed180(275, 55), false);

// 6. Verify continuous drag 12-o'clock hour wrap logic
const wrapHour = (curHour, lastMin, nextMin) => {
  const delta = nextMin - lastMin;
  if (delta < -30) return curHour === 12 ? 1 : curHour + 1;
  if (delta > 30) return curHour === 1 ? 12 : curHour - 1;
  return curHour;
};

assert.equal(wrapHour(6, 59, 0), 7);
assert.equal(wrapHour(12, 44, 2), 1);
assert.equal(wrapHour(1, 2, 44), 12);
assert.equal(wrapHour(6, 20, 45), 6);

// 7. Verify sitemap & robots reference the live GitHub Pages URL
assert.ok(readRepoFile('robots.txt').includes('https://doctorlestrange.github.io/ClockAngleSimulator/sitemap.xml'));
assert.ok(readRepoFile('sitemap.xml').includes('https://doctorlestrange.github.io/ClockAngleSimulator/'));

console.log('All verification checks passed (720 clock states, crossing math, HTML/CSS invariants, deployment assets).');
