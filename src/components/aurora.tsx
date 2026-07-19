import './aurora.css';

interface AuroraProps {
  power: boolean;
}

/**
 * 环境光背景：三团缓慢漂移的色雾，颜色取自 --a1/--a2（随模式变化），
 * background-color 可过渡，模式切换时 1.2s 平滑变色。
 * 关机时整体去饱和、压暗，进入"休眠"状态。
 */
export function Aurora({ power }: AuroraProps) {
  return (
    <div className={`aurora ${power ? '' : 'aurora--off'}`} aria-hidden="true">
      <i className="aurora__blob aurora__blob--1" />
      <i className="aurora__blob aurora__blob--2" />
      <i className="aurora__blob aurora__blob--3" />
      <div className="aurora__scrim" />
      <div className="aurora__veil" />
    </div>
  );
}
