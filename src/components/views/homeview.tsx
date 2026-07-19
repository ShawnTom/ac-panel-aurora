import { useEffect, useState } from 'react';
import type { Room, GlobalSettings } from '../../types';
import { GearIcon, PinIcon, PowerIcon, TempIcon, DropIcon } from '../icons';
import './homeview.css';

interface HomeViewProps {
  rooms: Room[];
  settings: GlobalSettings;
  onPowerToggle: () => void;
  onSettingsClick: () => void;
}

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function HomeView({ rooms, settings, onPowerToggle, onSettingsClick }: HomeViewProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const dateLine = `${now.getMonth() + 1}月${now.getDate()}日 ${WEEKDAYS[now.getDay()]}`;

  const avgTemp = rooms.length
    ? Math.round((rooms.reduce((s, r) => s + r.indoorTemp, 0) / rooms.length) * 10) / 10
    : 0;
  const avgHumidity = rooms.length
    ? Math.round(rooms.reduce((s, r) => s + r.humidity, 0) / rooms.length)
    : 0;

  const outdoor = { airIndex: '优', pm25: 21 };
  const air = { pm25: 0, co2: 0, voc: 0 };
  const on = settings.power;

  return (
    <div className="home-view">
      <header className="home-view__header">
        <div className="home-view__location">
          <PinIcon />
          <span>上海 · 海上景庭</span>
        </div>
        <button className="icon-btn" onClick={onSettingsClick} aria-label="设置">
          <GearIcon />
        </button>
      </header>

      <section className="home-view__hero">
        <div className="home-view__hero-text">
          <div className="home-view__time num">{time}</div>
          <div className="home-view__date">
            {dateLine}
            <span className="home-view__outdoor">室外 {outdoor.airIndex} · PM2.5 {outdoor.pm25}</span>
          </div>
        </div>
      </section>

      <section className="home-view__env">
        <div className="home-view__cell home-view__cell--big">
          <span className="label"><TempIcon size={12} /> 平均温度</span>
          <span className="home-view__value num">{avgTemp}<small>°C</small></span>
        </div>
        <div className="home-view__cell home-view__cell--big">
          <span className="label"><DropIcon size={12} /> 平均湿度</span>
          <span className="home-view__value num">{avgHumidity}<small>%</small></span>
        </div>
        <div className="home-view__cell">
          <span className="label">PM2.5</span>
          <span className="home-view__mini num">{air.pm25}<small>μg/m³</small></span>
        </div>
        <div className="home-view__cell">
          <span className="label">CO₂</span>
          <span className="home-view__mini num">{air.co2}<small>ppm</small></span>
        </div>
        <div className="home-view__cell">
          <span className="label">VOC</span>
          <span className="home-view__mini num">{air.voc}<small>级</small></span>
        </div>
      </section>

      {/* 一键总控：底部通栏胶囊（扁形），与房间圆形电源 Orb 形成层级区分 */}
      <footer className="home-view__footer">
        <button
          className={`master-power ${on ? 'master-power--on' : ''}`}
          onClick={onPowerToggle}
          aria-label={on ? '一键关闭' : '一键启动'}
        >
          <PowerIcon size={18} />
          <span>{on ? '一键关闭' : '一键启动'}</span>
        </button>
      </footer>
    </div>
  );
}
