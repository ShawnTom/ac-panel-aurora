import { useEffect, useState } from 'react';
import type { Room, GlobalSettings, ACMode, ThemeName, FanMode } from './types';
import { mockRooms, mockSettings } from './mock';
import { useSwipe } from './hooks/useswipe';
import { useToast } from './hooks/usetoast';
import { useBrightness } from './hooks/usebrightness';
import { Aurora } from './components/aurora';
import { HomeView } from './components/views/homeview';
import { ControlView } from './components/views/controlview';
import { RoomsView } from './components/views/roomsview';
import { SettingsView } from './components/views/settingsview';
import './styles/tokens.css';
import './styles/base.css';
import './app.css';

type HView = 'home' | 'control' | 'rooms';
type OView = 'room' | 'settings';

const ORDER: HView[] = ['home', 'control', 'rooms'];

/** 演示/截图用：支持 URL 参数初始化状态，如 ?view=control&mode=heat&theme=ember&fan=auto&overlay=settings */
function readInitialState() {
  const p = new URLSearchParams(window.location.search);
  const mode = p.get('mode') as ACMode | null;
  const theme = p.get('theme') as ThemeName | null;
  const view = p.get('view') as HView | null;
  const overlay = p.get('overlay') as OView | null;
  const fan = p.get('fan') as FanMode | null;
  const powerOff = p.get('power') === 'off';
  const screenshot = p.get('screenshot') === '1';
  return { mode, theme, view, overlay, fan, powerOff, screenshot };
}

export default function App() {
  const [initial] = useState(readInitialState);
  const [rooms, setRooms] = useState<Room[]>(() =>
    mockRooms.map((r) => ({
      ...r,
      power: initial.powerOff ? false : r.power,
      fanMode: initial.fan ?? r.fanMode,
    }))
  );
  const [settings, setSettings] = useState<GlobalSettings>(() => ({
    ...mockSettings,
    theme: initial.theme ?? mockSettings.theme,
    currentMode: initial.mode ?? mockSettings.currentMode,
    power: initial.powerOff ? false : mockSettings.power,
  }));
  const [hView, setHView] = useState<HView>(initial.view ?? 'control');
  const [oView, setOView] = useState<OView | null>(initial.overlay);
  const [oState, setOState] = useState<'enter' | 'exit' | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(
    initial.overlay === 'room' ? 'master-bedroom' : null
  );

  const { toast, showToast } = useToast();
  const brightness = useBrightness(settings.brightness);

  // 主题挂载
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  // 覆盖层：先挂载 exit 态，下一帧切 enter 触发过渡
  // 截图模式（?screenshot=1）跳过 rAF 延迟，直接进入 enter 态，便于 headless 截图
  useEffect(() => {
    if (!oView) {
      setOState(null);
      return;
    }
    if (initial.screenshot) {
      setOState('enter');
      return;
    }
    setOState('exit');
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setOState('enter'))
    );
    return () => cancelAnimationFrame(id);
  }, [oView, initial.screenshot]);

  const swipe = useSwipe({
    onSwipeLeft: oView
      ? undefined
      : () => {
          if (hView === 'home') setHView('control');
          else if (hView === 'control') setHView('rooms');
        },
    onSwipeRight: oView
      ? undefined
      : () => {
          if (hView === 'rooms') setHView('control');
          else if (hView === 'control') setHView('home');
        },
  });

  const updateRoom = (updated: Room) =>
    setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));

  const updateSettings = (patch: Partial<GlobalSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  /** 总控电源：一键开关所有房间 */
  const handleMasterPower = () => {
    const next = !settings.power;
    updateSettings({ power: next });
    setRooms((prev) => prev.map((r) => ({ ...r, power: next })));
  };

  /** 校验：总控关闭时不允许单独开房间 */
  const guardMasterPower = (nextPower: boolean): boolean => {
    if (!settings.power && nextPower) {
      showToast('请先打开总控开关');
      return false;
    }
    return true;
  };

  const handleRoomPowerToggle = (room: Room) => {
    const next = !room.power;
    if (!guardMasterPower(next)) return;
    updateRoom({ ...room, power: next });
  };

  const handleModeChange = (mode: ACMode) => {
    updateSettings({ currentMode: mode });
    if (mode === 'vent') {
      setRooms((prev) =>
        prev.map((r) => ({
          ...r,
          fanAdjustable: true,
          fanSpeed: r.fanSpeed ?? 3,
          fanMode: r.fanMode ?? 'manual',
        }))
      );
    }
  };

  const openOverlay = (view: OView) => setOView(view);

  const closeOverlay = () => {
    if (!oView) return;
    setOState('exit');
    setTimeout(() => {
      if (oView === 'room') setSelectedRoomId(null);
      setOView(null);
      setOState(null);
    }, 300);
  };

  const handleBrightnessChange = (day: number, night: number) => {
    brightness.updateConfig({ day, night });
    updateSettings({ brightness: { day, night } });
  };

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) ?? null;
  const mainRoom = rooms.find((r) => r.id === 'living-room') ?? rooms[0];
  const hIndex = ORDER.indexOf(hView);

  return (
    <div
      className="app"
      data-mode={settings.currentMode}
      data-power={settings.power ? 'on' : 'off'}
      style={{
        filter: `brightness(${brightness.effective / 100})`,
      }}
      {...swipe}
    >
      {/* 环境光背景：随模式变色，全局共享 */}
      <Aurora power={settings.power} />

      <div className="app__track" style={{ transform: `translateX(-${hIndex * (100 / 3)}%)` }}>
        <div className={`app__view ${hView === 'home' ? 'app__view--active' : ''}`}>
          <HomeView
            rooms={rooms}
            settings={settings}
            onPowerToggle={handleMasterPower}
            onSettingsClick={() => openOverlay('settings')}
          />
        </div>
        <div className={`app__view ${hView === 'control' ? 'app__view--active' : ''}`}>
          <ControlView
            variant="main"
            room={mainRoom}
            settings={settings}
            globalPower={settings.power}
            onModeChange={handleModeChange}
            onPowerToggle={handleMasterPower}
            onSettingsClick={() => openOverlay('settings')}
            onRoomUpdate={updateRoom}
          />
        </div>
        <div className={`app__view ${hView === 'rooms' ? 'app__view--active' : ''}`}>
          <RoomsView
            rooms={rooms}
            onRoomSelect={(id) => {
              setSelectedRoomId(id);
              openOverlay('room');
            }}
            onRoomPowerToggle={handleRoomPowerToggle}
            onBack={() => setHView('control')}
            onSettingsClick={() => openOverlay('settings')}
          />
        </div>
      </div>

      {/* 覆盖层：房间详情 */}
      {oView === 'room' && selectedRoom && (
        <div className={`app__overlay app__overlay--${oState ?? 'enter'}`}>
          <Aurora power={settings.power && selectedRoom.power} />
          <ControlView
            variant="room"
            room={selectedRoom}
            settings={settings}
            globalPower={settings.power}
            onBack={closeOverlay}
            onModeChange={handleModeChange}
            onPowerToggle={() => handleRoomPowerToggle(selectedRoom)}
            onRoomUpdate={updateRoom}
          />
        </div>
      )}

      {/* 覆盖层：设置 */}
      {oView === 'settings' && (
        <div className={`app__overlay app__overlay--${oState ?? 'enter'}`}>
          <Aurora power={settings.power} />
          <SettingsView
            settings={settings}
            brightnessConfig={brightness.config}
            isNight={brightness.isNight}
            previewValue={brightness.previewValue}
            previewCountdown={brightness.countdown}
            onThemeChange={(theme) => updateSettings({ theme })}
            onBrightnessChange={handleBrightnessChange}
            onBrightnessPreview={brightness.preview}
            onBack={closeOverlay}
          />
        </div>
      )}

      {/* 页面指示点 */}
      {!oView && (
        <div className="app__dots" aria-hidden="true">
          {ORDER.map((v) => (
            <span key={v} className={`app__dot ${hView === v ? 'app__dot--active' : ''}`} />
          ))}
        </div>
      )}

      <div className={`toast ${toast.visible ? 'toast--visible' : ''}`}>{toast.message}</div>
    </div>
  );
}
