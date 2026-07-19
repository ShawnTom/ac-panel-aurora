import { useCallback, useEffect, useRef, useState } from 'react';

interface BrightnessConfig {
  day: number;
  night: number;
}

/** 白天 8:00-18:00 用 day 值，其余用 night 值 */
function computeIsNight(): boolean {
  const h = new Date().getHours();
  return h < 8 || h >= 18;
}

/**
 * 亮度管理：
 * - 当前时段直接生效
 * - 跨时段调节 → 3 秒预览（倒计时后恢复原值）
 */
export function useBrightness(initial: BrightnessConfig) {
  const [config, setConfig] = useState(initial);
  const [isNight, setIsNight] = useState(computeIsNight);
  const [previewValue, setPreviewValue] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // 每分钟检查时段切换
  useEffect(() => {
    const id = setInterval(() => setIsNight(computeIsNight()), 60_000);
    return () => clearInterval(id);
  }, []);

  const clearPreview = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setPreviewValue(null);
    setCountdown(0);
  }, []);

  const preview = useCallback(
    (value: number) => {
      if (timer.current) clearInterval(timer.current);
      setPreviewValue(value);
      setCountdown(3);
      timer.current = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) {
            clearPreview();
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    },
    [clearPreview]
  );

  const updateConfig = useCallback((next: Partial<BrightnessConfig>) => {
    setConfig((c) => ({ ...c, ...next }));
  }, []);

  const effective = previewValue ?? (isNight ? config.night : config.day);

  return { config, updateConfig, isNight, preview, cancelPreview: clearPreview, previewValue, countdown, effective };
}
