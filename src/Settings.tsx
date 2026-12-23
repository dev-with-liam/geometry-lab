import { useEffect, useState } from 'react';

const STORAGE_KEY = 'geometry-lab-settings';
export const defaults = { background: '#fafbf7', text: '#253e33', brightness: 100, textSize: 100, font: 'default', reducedMotion: false };
export type Settings = typeof defaults;
export function loadSettings(): Settings {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const color = (v: unknown, fallback: string) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
    const number = (v: unknown, min: number, max: number, fallback: number) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : fallback;
    return { background: color(value.background, defaults.background), text: color(value.text, defaults.text), brightness: number(value.brightness, 60, 100, 100), textSize: number(value.textSize, 100, 130, 100), font: ['default', 'system', 'serif'].includes(value.font) ? value.font : 'default', reducedMotion: value.reducedMotion === true };
  } catch { return { ...defaults }; }
}
export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--page-background', settings.background);
    if (settings.text === defaults.text) root.style.removeProperty('--reading-color');
    else root.style.setProperty('--reading-color', settings.text);
    root.style.setProperty('--text-scale', String(settings.textSize / 100));
    root.style.setProperty('--page-dim', String(1 - settings.brightness / 100));
    root.dataset.font = settings.font;
    root.dataset.reducedMotion = String(settings.reducedMotion);
  }, [settings]);
  function update(next: Settings) {
    setSettings(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setSaveFailed(false); }
    catch { setSaveFailed(true); }
  }
  return { settings, update, saveFailed };
}
export default function SettingsPage({ settings, update, saveFailed }: { settings: Settings; update: (next: Settings) => void; saveFailed: boolean }) {
  const change = <K extends keyof Settings>(key: K, value: Settings[K]) => update({ ...settings, [key]: value });
  return <section className="settings-page">
    <span className="eyebrow">MAKE YOURSELF AT HOME</span>
    <h1>Settings</h1>
    <p>Make the lab comfortable for you. Changes apply immediately and are saved in this browser.</p>
    {saveFailed && <p role="status">Your preferences work for this visit, but this browser couldn’t save them.</p>}
    <div className="settings-grid">
      <section className="settings-card" aria-labelledby="colors-title">
        <h2 id="colors-title">Colors & brightness</h2>
        <p>Choose a page background and reading color. Cards keep their light backgrounds and diagrams keep their original colors.</p>
        <label className="settings-color">Background color <input type="color" value={settings.background} onChange={e => change('background', e.target.value)} /></label>
        <label className="settings-color">Font color <input type="color" value={settings.text} onChange={e => change('text', e.target.value)} /></label>
        <p className="settings-tip">Choose a dark font color so text stays readable on light cards.</p>
        <label htmlFor="brightness">Website brightness <output>{settings.brightness}%</output></label>
        <input id="brightness" type="range" min="60" max="100" step="5" value={settings.brightness} onChange={e => change('brightness', Number(e.target.value))} aria-describedby="brightness-help" />
        <p id="brightness-help">Dims the website without changing your device settings.</p>
      </section>
      <section className="settings-card" aria-labelledby="reading-title">
        <h2 id="reading-title">Reading & motion</h2>
        <label htmlFor="text-size">Text size <output>{settings.textSize}%</output></label>
        <input id="text-size" type="range" min="100" max="130" step="5" value={settings.textSize} onChange={e => change('textSize', Number(e.target.value))} />
        <label htmlFor="reading-font">Font style</label>
        <select id="reading-font" value={settings.font} onChange={e => change('font', e.target.value)}>
          <option value="default">Original</option><option value="system">Simple sans serif</option><option value="serif">Classic serif</option>
        </select>
        <label className="settings-toggle"><input type="checkbox" checked={settings.reducedMotion} onChange={e => change('reducedMotion', e.target.checked)} />Reduce animations</label>
        <p>Your device’s reduced-motion preference is also respected.</p>
      </section>
    </div>
    <section className="settings-card settings-preview" aria-labelledby="preview-title"><h2 id="preview-title">A little preview</h2><p>A square has four equal sides. Take your time, try an idea, and keep exploring.</p><a href="#/practice">Back to practice →</a></section>
    <button className="settings-reset" onClick={() => update({ ...defaults })}>Reset display settings</button>
    <p>Resetting display settings keeps your learning progress.</p>
  </section>;
}
