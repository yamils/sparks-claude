import { afterEach, describe, expect, it } from 'vitest';
import { isNative } from '../src/native';
import { buzz, canVibrate } from '../src/haptics';

const g = globalThis as any;
afterEach(() => { delete g.window; });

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
