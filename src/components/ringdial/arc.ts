/** 圆弧工具：270° 环形刻度盘几何计算（缺口朝下，90°） */

export const DIAL = {
  cx: 150,
  cy: 150,
  r: 128,
  /** 起始角（SVG 坐标系，y 向下，顺时针为正）：左下 135° */
  startDeg: 135,
  sweepDeg: 270,
};

export function polar(deg: number, r: number = DIAL.r) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: DIAL.cx + r * Math.cos(rad),
    y: DIAL.cy + r * Math.sin(rad),
  };
}

/** 生成从 fromDeg 到 toDeg（顺时针）的圆弧 path */
export function arcPath(fromDeg: number, toDeg: number, r: number = DIAL.r) {
  const s = polar(fromDeg, r);
  const e = polar(toDeg, r);
  const largeArc = toDeg - fromDeg > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 1 ${e.x} ${e.y}`;
}

/** 比例(0..1) → 表盘角度 */
export function ratioToDeg(ratio: number) {
  return DIAL.startDeg + ratio * DIAL.sweepDeg;
}

/** 指针坐标 → 比例(0..1)。以表盘中心为原点，atan2 得角，映射进 270° 量程 */
export function pointToRatio(clientX: number, clientY: number, rect: DOMRect) {
  const x = clientX - rect.left - DIAL.cx;
  const y = clientY - rect.top - DIAL.cy;
  let deg = (Math.atan2(y, x) * 180) / Math.PI; // -180..180
  // 归一化到 startDeg 起点的顺时针量程
  deg = deg - DIAL.startDeg;
  while (deg < 0) deg += 360;
  while (deg >= 360) deg -= 360;
  // 缺口区（270..360）吸附到最近端点
  if (deg > DIAL.sweepDeg) {
    deg = deg > (DIAL.sweepDeg + 360) / 2 ? 0 : DIAL.sweepDeg;
  }
  return deg / DIAL.sweepDeg;
}
