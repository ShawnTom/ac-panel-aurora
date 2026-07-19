import type { Room, GlobalSettings } from './types';

export const mockRooms: Room[] = [
  { id: 'living-room', name: '客厅', power: true, acTemp: 24, indoorTemp: 25.5, humidity: 52, fanSpeed: 3, fanMode: 'manual', fanAdjustable: true },
  { id: 'master-bedroom', name: '主卧', power: true, acTemp: 25, indoorTemp: 26, humidity: 55, fanSpeed: 2, fanMode: 'auto', fanAdjustable: true },
  { id: 'study', name: '书房', power: false, acTemp: 23, indoorTemp: 27, humidity: 50, fanSpeed: 1, fanMode: 'manual', fanAdjustable: true },
  { id: 'kids-room', name: '儿童房', power: true, acTemp: 26, indoorTemp: 26.5, humidity: 58, fanSpeed: 2, fanMode: 'manual', fanAdjustable: true },
];

export const mockSettings: GlobalSettings = {
  theme: 'abyss',
  power: true,
  currentMode: 'cool',
  brightness: { day: 90, night: 50 },
};
