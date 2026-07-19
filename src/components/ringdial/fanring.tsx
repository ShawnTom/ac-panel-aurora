import { useCallback, useRef, type ReactNode } from 'react';
import { DIAL, arcPath, ratioToDeg, pointToRatio } from '../ringdial/arc';
import './fanring.css';

interface FanRingProps {
  value: number; // 1..5
  onChange: (v: number) => void;
  autoMode?: boolean;
  disabled?: boolean;
  children: ReactNode;
}

const LEVELS = 5;
const GAP_RATIO = 0.035; // 段间缝隙

/**
 * 通风模式风量环：与温度旋钮同一几何（270°），
 * 5 段弧光依次点亮，可点按/拖拽切换档位；自动模式段光做追逐动画。
 */
export function FanRing({ value, onChange, autoMode, disabled, children }: FanRingProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const level = Math.max(1, Math.min(LEVELS, Math.round(value)));
  // 自动模式下环不可点（仅展示追逐动画），切档需先退出自动
  const inactive = disabled || autoMode;

  const apply = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const r = pointToRatio(clientX, clientY, svg.getBoundingClientRect());
      onChange(Math.max(1, Math.min(LEVELS, Math.ceil(r * LEVELS))));
    },
    [onChange]
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (inactive) return;
      e.preventDefault();
      e.stopPropagation();
      dragging.current = true;
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
      apply(e.clientX, e.clientY);
    },
    [inactive, apply]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging.current || inactive) return;
      e.preventDefault();
      e.stopPropagation();
      apply(e.clientX, e.clientY);
    },
    [inactive, apply]
  );

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    dragging.current = false;
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  }, []);

  // 5 段弧：每段占 1/5 量程，两端留出缝隙
  const segments = Array.from({ length: LEVELS }, (_, i) => {
    const t0 = i / LEVELS + GAP_RATIO / 2;
    const t1 = (i + 1) / LEVELS - GAP_RATIO / 2;
    return {
      d: arcPath(ratioToDeg(t0), ratioToDeg(t1)),
      lit: autoMode || i < level,
      index: i,
    };
  });

  const trackPath = arcPath(DIAL.startDeg, DIAL.startDeg + DIAL.sweepDeg);

  return (
    <div className={`fan-ring ${inactive ? 'fan-ring--inactive' : ''} ${autoMode ? 'fan-ring--auto' : ''}`}>
      <svg ref={svgRef} className="fan-ring__svg" viewBox="0 0 300 300">
        <defs>
          <linearGradient id="fan-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--a1)" />
            <stop offset="100%" stopColor="var(--a2)" />
          </linearGradient>
        </defs>

        {/* 轨道只保留透明热区，不再绘制灰色底环 */}

        {segments.map((s) => (
          <path
            key={s.index}
            d={s.d}
            className={`fan-ring__segment fan-ring__segment--${s.index + 1} ${s.lit ? 'fan-ring__segment--lit' : ''}`}
          />
        ))}

        <path
          d={trackPath}
          className="fan-ring__hotzone"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </svg>
      <div className="fan-ring__center">{children}</div>
    </div>
  );
}
