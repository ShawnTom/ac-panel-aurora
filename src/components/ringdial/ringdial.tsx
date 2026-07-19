import { useCallback, useRef, type ReactNode } from 'react';
import { DIAL, arcPath, polar, ratioToDeg, pointToRatio } from './arc';
import './ringdial.css';

interface RingDialProps {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  disabled?: boolean;
  /** 中心内容（温度读数/时钟等） */
  children: ReactNode;
}

const TICKS = 41; // 刻度数量

/**
 * 270° 环形温度旋钮（缺口朝下）：
 * - 发丝轨道 + 渐变进度弧 + 端点光珠
 * - 41 枚刻度随温度逐个点亮
 * - 中心区域不消费指针事件（交给外层滑页手势），仅轨道热区可拖拽
 */
export function RingDial({ value, min, max, onChange, disabled, children }: RingDialProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const endDeg = ratioToDeg(ratio);

  const apply = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const r = pointToRatio(clientX, clientY, svg.getBoundingClientRect());
      onChange(Math.round(min + r * (max - min)));
    },
    [min, max, onChange]
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (disabled) return;
      e.preventDefault();
      e.stopPropagation();
      dragging.current = true;
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
      apply(e.clientX, e.clientY);
    },
    [disabled, apply]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging.current || disabled) return;
      e.preventDefault();
      e.stopPropagation();
      apply(e.clientX, e.clientY);
    },
    [disabled, apply]
  );

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    dragging.current = false;
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  }, []);

  const trackPath = arcPath(DIAL.startDeg, DIAL.startDeg + DIAL.sweepDeg);
  const progressPath = ratio > 0.001 ? arcPath(DIAL.startDeg, endDeg) : '';
  const knob = polar(endDeg);

  return (
    <div className={`ring-dial ${disabled ? 'ring-dial--disabled' : ''}`}>
      <svg ref={svgRef} className="ring-dial__svg" viewBox="0 0 300 300">
        <defs>
          <linearGradient id="ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--a1)" />
            <stop offset="100%" stopColor="var(--a2)" />
          </linearGradient>
        </defs>

        {/* 刻度：内侧发丝，已到达的点亮 */}
        {Array.from({ length: TICKS }, (_, i) => {
          const t = i / (TICKS - 1);
          const deg = ratioToDeg(t);
          const p1 = polar(deg, DIAL.r - 19);
          const p2 = polar(deg, DIAL.r - 7);
          return (
            <line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              className={`ring-dial__tick ${t <= ratio + 1e-9 ? 'ring-dial__tick--on' : ''}`}
            />
          );
        })}

        {/* 轨道只保留透明热区，不再绘制灰色底环 */}

        {/* 进度弧 */}
        {progressPath && <path d={progressPath} className="ring-dial__progress" />}

        {/* 端点光珠 + 呼吸光晕 */}
        {progressPath && (
          <g className="ring-dial__knob">
            <circle cx={knob.x} cy={knob.y} r={15} className="ring-dial__knob-halo" />
            <circle cx={knob.x} cy={knob.y} r={7} className="ring-dial__knob-dot" />
          </g>
        )}

        {/* 拖拽热区：只覆盖轨道一带 */}
        <path
          d={trackPath}
          className="ring-dial__hotzone"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </svg>
      <div className="ring-dial__center">{children}</div>
    </div>
  );
}
