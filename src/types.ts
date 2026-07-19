export type ThemeName = 'abyss' | 'ember' | 'paper';
export type ACMode = 'cool' | 'heat' | 'vent';
export type FanMode = 'auto' | 'manual';

export interface Room {
  id: string;
  name: string;
  power: boolean;
  /** 设定温度 */
  acTemp: number;
  /** 室内温度 */
  indoorTemp: number;
  humidity: number;
  /** 风量档 1..5 */
  fanSpeed: number;
  fanMode: FanMode;
  fanAdjustable: boolean;
}

export interface GlobalSettings {
  theme: ThemeName;
  power: boolean;
  currentMode: ACMode;
  brightness: { day: number; night: number };
}
