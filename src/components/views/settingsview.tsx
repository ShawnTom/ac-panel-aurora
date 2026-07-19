import { useEffect, useState } from 'react';
import type { GlobalSettings, ThemeName } from '../../types';
import { ChevronLeftIcon } from '../icons';
import './settingsview.css';

interface SettingsViewProps {
  settings: GlobalSettings;
  brightnessConfig: { day: number; night: number };
  isNight: boolean;
  previewValue: number | null;
  previewCountdown: number;
  onThemeChange: (t: ThemeName) => void;
  onBrightnessChange: (day: number, night: number) => void;
  onBrightnessPreview: (v: number) => void;
  onBack: () => void;
}

const THEMES: { name: ThemeName; label: string; en: string; swatch: string }[] = [
  { name: 'abyss', label: '深空', en: 'ABYSS', swatch: 'linear-gradient(135deg, #04060c 20%, #3ec6ff 130%)' },
  { name: 'ember', label: '熔岩', en: 'EMBER', swatch: 'linear-gradient(135deg, #0d0906 20%, #ff9a56 130%)' },
  { name: 'paper', label: '宣纸', en: 'PAPER', swatch: 'linear-gradient(135deg, #f2efe7 30%, #c9bfa8 130%)' },
];

export function SettingsView({
  settings,
  brightnessConfig,
  isNight,
  previewValue,
  previewCountdown,
  onThemeChange,
  onBrightnessChange,
  onBrightnessPreview,
  onBack,
}: SettingsViewProps) {
  // 跨时段滑块本地虚拟值（预览期间不回弹）
  const [daySlider, setDaySlider] = useState<number | null>(null);
  const [nightSlider, setNightSlider] = useState<number | null>(null);

  useEffect(() => {
    if (previewValue === null) {
      setDaySlider(null);
      setNightSlider(null);
    }
  }, [previewValue]);

  const handleDay = (v: number) => {
    if (isNight) {
      setDaySlider(v);
      onBrightnessPreview(v);
    } else {
      onBrightnessChange(v, brightnessConfig.night);
    }
  };

  const handleNight = (v: number) => {
    if (isNight) {
      onBrightnessChange(brightnessConfig.day, v);
    } else {
      setNightSlider(v);
      onBrightnessPreview(v);
    }
  };

  return (
    <div className="settings-view">
      <header className="settings-view__header">
        <button className="icon-btn icon-btn--bordered" onClick={onBack} aria-label="返回">
          <ChevronLeftIcon />
        </button>
        <h1 className="settings-view__title">设置</h1>
      </header>

      <div className={`toast ${previewValue !== null ? 'toast--visible' : ''}`}>
        {previewCountdown}秒后退出预览
      </div>

      <section className="settings-view__section">
        <span className="label">外观 · Ambiance</span>
        <div className="settings-view__themes">
          {THEMES.map((t) => (
            <button
              key={t.name}
              className={`settings-view__theme ${settings.theme === t.name ? 'is-active' : ''}`}
              onClick={() => onThemeChange(t.name)}
              aria-pressed={settings.theme === t.name}
            >
              <span className="settings-view__swatch" style={{ background: t.swatch }} />
              <span className="settings-view__theme-name">{t.label}</span>
              <span className="settings-view__theme-en">{t.en}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="settings-view__section">
        <div className="settings-view__section-head">
          <span className="label">亮度 · Brightness</span>
          <span className="settings-view__hint">非当前时段预览 3 秒后恢复</span>
        </div>

        <div className="settings-view__slider-row">
          <span className="settings-view__slider-label">
            白天 {!isNight && <i className="settings-view__now" />}
          </span>
          <input
            type="range"
            min={50}
            max={100}
            value={daySlider ?? brightnessConfig.day}
            onChange={(e) => handleDay(Number(e.target.value))}
            className="settings-view__slider"
          />
          <span className="settings-view__slider-value num">{daySlider ?? brightnessConfig.day}%</span>
        </div>

        <div className="settings-view__slider-row">
          <span className="settings-view__slider-label">
            夜间 {isNight && <i className="settings-view__now" />}
          </span>
          <input
            type="range"
            min={30}
            max={80}
            value={nightSlider ?? brightnessConfig.night}
            onChange={(e) => handleNight(Number(e.target.value))}
            className="settings-view__slider"
          />
          <span className="settings-view__slider-value num">{nightSlider ?? brightnessConfig.night}%</span>
        </div>
      </section>

      <footer className="settings-view__footer">
        <span className="settings-view__about">源知电器</span>
      </footer>
    </div>
  );
}
