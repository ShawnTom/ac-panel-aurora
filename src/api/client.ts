/**
 * Aurora Climate — 后端 API 客户端（对接桩）
 *
 * 对接步骤（开发团队）：
 * 1. 按部署环境设置 API_BASE（或改用 import.meta.env.VITE_API_BASE）。
 * 2. 本文件每个函数已按 `docs/接口规范.md` 定义好路径/方法/负载，开箱即用。
 * 3. 在 app.tsx 中将 mock 状态初始化改为：
 *      const [rooms, setRooms] = useState<Room[]>([]);
 *      useEffect(() => { Promise.all([fetchRooms(), fetchSettings()]).then(...) }, []);
 * 4. 各操作函数（handleMasterPower 等）先乐观更新 UI，再调用对应 API；
 *    温度/风量拖拽请在 onChange 回调处做 300ms 防抖后再调用 setRoom*。
 *
 * 当前前端未引用本文件（仍走 src/mock.ts），接入后 mock 可删除。
 */

import type { Room, GlobalSettings, ACMode, FanMode, ThemeName } from '../types';

/** TODO: 改为实际后端地址，或 import.meta.env.VITE_API_BASE */
const API_BASE = 'http://localhost:3001';

interface Envelope<T> {
  code: number;
  msg: string;
  data: T;
}

/** 环境数据（首页展示），与 docs/接口规范.md 中 Environment 模型一致 */
export interface EnvironmentData {
  outdoor: { airIndex: string; pm25: number };
  indoor: { pm25: number; co2: number; voc: number };
  location: { city: string; deviceName: string };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = (await res.json()) as Envelope<T>;
  if (body.code !== 0) throw new Error(body.msg || `API error ${body.code}`);
  return body.data;
}

function put<T>(path: string, payload: unknown): Promise<T> {
  return request<T>(path, { method: 'PUT', body: JSON.stringify(payload) });
}

/* ===== 房间 ===== */

export function fetchRooms(): Promise<Room[]> {
  return request<Room[]>('/api/rooms');
}

export function fetchRoom(id: string): Promise<Room> {
  return request<Room>(`/api/rooms/${id}`);
}

export interface RoomPatch {
  power?: boolean;
  acTemp?: number;
  fanSpeed?: number;
  fanMode?: FanMode;
}

export function updateRoom(id: string, patch: RoomPatch): Promise<Room> {
  return put<Room>(`/api/rooms/${id}`, patch);
}

/* ===== 系统（总控） ===== */

export function setSystemPower(power: boolean): Promise<GlobalSettings> {
  return put<GlobalSettings>('/api/system/power', { power });
}

export function setSystemMode(mode: ACMode): Promise<GlobalSettings> {
  return put<GlobalSettings>('/api/system/mode', { mode });
}

/* ===== 设置 ===== */

export function fetchSettings(): Promise<GlobalSettings> {
  return request<GlobalSettings>('/api/settings');
}

export interface SettingsPatch {
  theme?: ThemeName;
  brightness?: { day: number; night: number };
}

export function updateSettings(patch: SettingsPatch): Promise<GlobalSettings> {
  return put<GlobalSettings>('/api/settings', patch);
}

/* ===== 环境数据 ===== */

export function fetchEnvironment(): Promise<EnvironmentData> {
  return request<EnvironmentData>('/api/environment');
}
