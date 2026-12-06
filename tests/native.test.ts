import { afterEach, describe, expect, it } from 'vitest';
import { isNative } from '../src/native';
import { buzz, buzzFx, canVibrate, nativeHaptics, resetFelt, withHaptics } from '../src/haptics';

const g = globalThis as any;
afterEach(() => { delete g.window; resetFelt(); });

describe('native (Android app) detection', () => {
  it('is false in a browser or in tests', () => {
    expect(isNative()).toBe(false);
    g.window = {};
    expect(isNative()).toBe(false);
    g.window = { Capacitor: { isNativePlatform: () => false } };
    expect(isNative()).toBe(false);
  });
  it('is true inside the Capacitor app', () => {
    g.window = { Capacitor: { isNativePlatform: () => true } };
    expect(isNative()).toBe(true);
    expect(canVibrate()).toBe(true);
  });
  it('haptics use the native plugin in the app, and still respect the setting', () => {
    g.window = { Capacitor: { isNativePlatform: () => true } };
    let web = 0;
    const nav = { vibrate: () => { web++; return true; } };
    expect(buzz('pick', false, nav)).toBe(false);
    expect(buzz('pick', true, nav)).toBe(true);
    expect(web).toBe(0);
  });
});

describe('native haptics when the plugin is missing', () => {
  const flush = () => new Promise((r) => setTimeout(r, 0));
  it('an app without the Haptics plugin uses the web vibration (or nothing) instead', () => {
    g.window = { Capacitor: { isNativePlatform: () => true, isPluginAvailable: (n: string) => n !== 'Haptics' } };
    expect(nativeHaptics()).toBe(false);
    const got: unknown[] = [];
    expect(buzz('pick', true, { vibrate: (p) => { got.push(p); return true; } })).toBe(true);
    expect(got).toEqual([10]);
    // the iPhone app: no plugin and no web vibration, nothing breaks and nothing is promised
    expect(buzz('pick', true, {})).toBe(false);
    expect(buzzFx({ kind: 'pop', x: 0, y: 0 }, true, 1000, {})).toBe(false);
  });
  it('a plugin that fails (not implemented, module missing) is not asked again', async () => {
    g.window = { Capacitor: { isNativePlatform: () => true, isPluginAvailable: () => true } };
    expect(nativeHaptics()).toBe(true);
    withHaptics(() => Promise.reject(new Error('"Haptics" plugin is not implemented on ios')), () => Promise.resolve({} as any));
    await flush(); await flush();
    expect(nativeHaptics()).toBe(false);
    resetFelt();
    withHaptics(() => 0, () => Promise.reject(new Error('chunk missing')));
    await flush(); await flush();
    expect(nativeHaptics()).toBe(false);
    resetFelt();
    expect(() => withHaptics(() => 0, () => { throw new Error('sync'); })).not.toThrow();
    expect(nativeHaptics()).toBe(false);
  });
});
