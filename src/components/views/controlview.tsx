import { useEffect, useState } from 'react';
import type { Room, GlobalSettings, ACMode, FanMode } from '../../types';
import { RingDial } from '../ringdial/ringdial';
import { FanRing } from '../ringdial/fanring';
import { GearIcon, ChevronLeftIcon, PowerIcon, SnowIcon, FlameIcon, WindIcon, FanBladesIcon } from '../icons';
import { useToast } from '../../hooks/usetoast';
import './controlview.css';

interface ControlViewProps {
  room: Room;
  settings: GlobalSettings;
  globalPower: boolean;
  variant: 'main' | 'room';
  onBack?: () => void;
  onSettingsClick?: () => void;
  onModeChange: (mode: ACMode) => void;
  onPowerToggle: () => void;
  onRoomUpdate: (room: Room) => void;
}

const MODES: { key: ACMode; label: string; Icon: typeof SnowIcon }[] = [
  { key: 'cool', label: '制冷', Icon: SnowIcon },
  { key: 'heat', label: '制热', Icon: FlameIcon },
  { key: 'vent', label: '通风', Icon: WindIcon },
];

const FAN_DUR = [0, 1.8, 1.4, 1.1, 0.85, 0.6]; // 档位 → 扇叶周期（秒）

export function ControlView({
  room,
  settings,
  globalPower,
  variant,
  onBack,
  onSettingsClick,
  onModeChange,
  onPowerToggle,
  onRoomUpdate,
}: ControlViewProps) {
  const [now, setNow] = useState(new Date());
  const { toast, showToast } = useToast();

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const on = globalPower && room.power;
  const mode = settings.currentMode;
  const isVent = mode === 'vent' && room.fanAdjustable !== false;
  const fanMode: FanMode = room.fanMode ?? 'manual';
  const fanSpeed = room.fanSpeed ?? 3;

  const modeLabel = MODES.find((m) => m.key === mode)?.label ?? '';

  const handleModeClick = (m: ACMode) => {
    if (variant === 'room') {
      showToast('房间不支持模式调节');
      return;
    }
    onModeChange(m);
  };

  return (
    <div className="control-view">
      <div className={`toast ${toast.visible ? 'toast--visible' : ''}`}>{toast.message}</div>

      <header className="control-view__header">
        {variant === 'room' && (
          <button className="icon-btn icon-btn--bordered" onClick={onBack} aria-label="返回">
            <ChevronLeftIcon />
          </button>
        )}
        <div className="control-view__title">
          <div className="control-view__title-row">
            <h1 className="control-view__name">{room.name}</h1>
            <span className="control-view__time num">{time}</span>
          </div>
          <span className="control-view__status">
            {on ? (isVent ? `${modeLabel}中` : `${modeLabel}中 · 设定 ${room.acTemp}°`) : '已关闭'}
          </span>
        </div>
        {variant === 'main' && (
          <button className="icon-btn" onClick={onSettingsClick} aria-label="设置">
            <GearIcon />
          </button>
        )}
      </header>

      <section className="control-view__stage">
        {/* 开机：温度环 / 风量环 */}
        <div className={`control-view__dial ${on ? 'control-view__dial--visible' : ''}`}>
          {isVent ? (
            <FanRing
              value={fanSpeed}
              onChange={(v) => onRoomUpdate({ ...room, fanSpeed: v, fanMode: 'manual' })}
              autoMode={fanMode === 'auto'}
              disabled={!on}
            >
              <span
                className="control-view__fan-icon"
                style={{ ['--fan-dur' as string]: fanMode === 'auto' ? '1.6s' : `${FAN_DUR[fanSpeed]}s` }}
              >
                <FanBladesIcon size={40} />
              </span>
              {fanMode === 'auto' ? (
                <>
                  <span className="control-view__fan-auto">AUTO</span>
                  <span className="control-view__fan-auto-hint label">自动调速中</span>
                </>
              ) : (
                <span className="control-view__fan-readout num">{fanSpeed}<small>档</small></span>
              )}
            </FanRing>
          ) : (
            <RingDial
              value={room.acTemp}
              min={16}
              max={30}
              disabled={!on}
              onChange={(v) => onRoomUpdate({ ...room, acTemp: v })}
            >
              <span className="control-view__temp num">
                {room.acTemp}
                <small>°C</small>
              </span>
              <span className="control-view__temp-mode label">{modeLabel}</span>
            </RingDial>
          )}
        </div>

        {/* 关机：大时钟 */}
        <div className={`control-view__idle ${!on ? 'control-view__idle--visible' : ''}`}>
          <span className="control-view__idle-time num">{time}</span>
          <span className="label">轻触电源开启空调</span>
        </div>

        {/* 通风：自动/手动切换 — 悬浮于圆环底部缺口区，不占用舞台高度，
            保证风量环与温度环尺寸/位置完全一致 */}
        {on && isVent && (
          <div className="control-view__fan-toggle">
            {(['auto', 'manual'] as FanMode[]).map((m) => (
              <button
                key={m}
                className={`control-view__fan-chip ${fanMode === m ? 'is-active' : ''}`}
                onClick={() => onRoomUpdate({ ...room, fanMode: m })}
                aria-pressed={fanMode === m}
              >
                {m === 'auto' ? '自动' : '手动'}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 室内状态行：发丝线 + 点分隔 */}
      {on && (
        <div className="control-view__stats">
          <span>室内 <b className="num">{room.indoorTemp}°C</b></span>
          <i />
          <span>湿度 <b className="num">{room.humidity}%</b></span>
        </div>
      )}

      <footer className="control-view__footer">
        <button
          className={`power-orb ${on ? 'power-orb--on' : ''}`}
          onClick={onPowerToggle}
          aria-label={on ? '关闭' : '开启'}
        >
          <PowerIcon size={18} />
        </button>

        <div className={`control-view__mode-capsule ${on ? '' : 'control-view__mode-capsule--off'} ${variant === 'room' ? 'control-view__mode-capsule--readonly' : ''}`}>
          {MODES.map(({ key, label, Icon }) => (
            <button
              key={key}
              className={`control-view__mode ${mode === key ? 'is-active' : ''}`}
              data-mode={key}
              onClick={() => handleModeClick(key)}
              aria-pressed={mode === key}
              aria-disabled={variant === 'room'}
              aria-label={label}
              tabIndex={on ? 0 : -1}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
}
