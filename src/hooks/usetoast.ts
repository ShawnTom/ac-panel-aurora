import { useCallback, useRef, useState } from 'react';

interface ToastState {
  message: string;
  visible: boolean;
}

/** 轻提示：自动 2.2s 隐藏 */
export function useToast() {
  const [toast, setToast] = useState<ToastState>({ message: '', visible: false });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ message, visible: true });
    timer.current = setTimeout(() => {
      setToast((t) => ({ ...t, visible: false }));
    }, 2200);
  }, []);

  return { toast, showToast };
}
