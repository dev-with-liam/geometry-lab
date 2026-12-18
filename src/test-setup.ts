import '@testing-library/jest-dom/vitest';
// Vitest can retain Node's native storage global. Bind the jsdom instance explicitly.
const browserWindow = (globalThis as typeof globalThis & {
  jsdom: { window: { localStorage: Storage; Storage: typeof Storage } };
}).jsdom.window;
Object.defineProperty(globalThis, 'localStorage', {value: browserWindow.localStorage, configurable: true});
Object.defineProperty(globalThis, 'Storage', {value: browserWindow.Storage, configurable: true});
