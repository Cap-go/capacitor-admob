import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const startup = Promise.withResolvers();
const pending = Promise.withResolvers();
const entered = Promise.withResolvers();
const listeners = new Set();
let width = 640;
let attempts = 0;
let active = false;
const bridge = {
  async mountNativeView({ rect, options }) {
    assert.equal(rect.width, 320);
    assert.equal(options.width, undefined);
    attempts++;
    if (attempts === 1) throw new Error('Rejected by native host');
    if (attempts === 2) {
      entered.resolve();
      await pending.promise;
    }
    active = true;
    return { resolvedPlacement: 'overlay' };
  },
  async unmountNativeView() {
    active = false;
  },
};

const context = {
  DOMException,
  window: {
    addEventListener: (event) => listeners.add(event),
    removeEventListener: (event) => listeners.delete(event),
  },
  capacitorExports: {
    Capacitor: { isNativePlatform: () => true },
    WebPlugin: class {},
    registerPlugin: (name) =>
      name === 'NativeSurface' ? bridge : { start: () => startup.promise, adIsLoaded() {}, feedAdIsLoaded() {} },
  },
};

// Script-tag consumers only provide Capacitor.
runInNewContext(readFileSync(new URL('../dist/plugin.js', import.meta.url), 'utf8'), context);
const banner = new context.capacitorAdmobPlus.AdMobBannerSurface(
  { getBoundingClientRect: () => ({ width, height: 100, left: 0, top: 0 }) },
  { adId: 'test' },
);
const cancelled = banner.mount();
await banner.unmount();
width = 320;
startup.resolve();
await assert.rejects(cancelled, { name: 'AbortError' });
assert.equal(attempts, 0);
await assert.rejects(banner.mount(), /Rejected by native host/);

const mounting = banner.mount();
await entered.promise;
const cleanup = banner.unmount();
pending.resolve();
await assert.rejects(mounting, { name: 'AbortError' });
await cleanup;
assert.equal(active, false);
assert.equal(listeners.size, 0);
assert.equal(await banner.mount(), 'overlay');
assert.equal(await banner.mount(), 'overlay');
assert.equal(attempts, 3);
assert.equal(active, true);
await banner.unmount();
assert.equal(listeners.size, 0);
assert.equal(active, false);

assert.equal(await banner.mount(), 'overlay');
assert.equal(attempts, 4);
await banner.unmount();
assert.equal(listeners.size, 0);
assert.equal(active, false);
