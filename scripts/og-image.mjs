// Render the share image (scripts/og-image.html) to public/og.png, 1200×630,
// with a locally installed Chrome or Chromium in headless mode. Not part of the
// build: run `npm run og-image` after editing the template and commit the PNG.
// Set CHROME_PATH if Chrome is not in a usual place.
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const template = fileURLToPath(new URL('./og-image.html', import.meta.url));
const out = fileURLToPath(new URL('../public/og.png', import.meta.url));

const candidates = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) {
  console.error('og-image: no Chrome found. Set CHROME_PATH to a Chrome or Chromium binary.');
  process.exit(1);
}

execFileSync(
  chrome,
  [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    // Give the self-hosted fonts time to load before the capture.
    '--virtual-time-budget=3000',
    `--screenshot=${out}`,
    `file://${template}`,
  ],
  { stdio: 'inherit' },
);
console.log(`og-image: wrote ${out} (${Math.round(statSync(out).size / 1024)} KB)`);
