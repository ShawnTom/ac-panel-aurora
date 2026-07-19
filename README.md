# Aurora Climate · 智能空调控制面板

**400×400px（90×90mm）** 家庭中控触控屏前端，React 18 + TypeScript + Vite 6。
以"环境光即界面"为设计语言：极光背景随运行模式变色（制冷冰蓝 / 制热琥珀 / 通风青绿）。

## 项目结构（前后端分离）

```
ac-panel-aurora/
├── src/                        # 前端源码（本仓库主体）
│   ├── api/client.ts           # ★ 后端 API 客户端桩（开发团队对接入口）
│   ├── mock.ts                 # Mock 数据（对接后端后可删除）
│   ├── types.ts                # 数据模型（与 docs/接口规范.md 一致）
│   ├── app.tsx                 # 视图路由/滑动/覆盖层/模式色注入/亮度
│   ├── styles/                 # 设计 tokens（主题/墨色/模式色）
│   ├── hooks/                  # useswipe / usetoast / usebrightness
│   └── components/
│       ├── aurora.tsx          # 极光环境光背景
│       ├── ringdial/           # 270° 温度环 + 风量环 + 几何工具
│       └── views/              # 首页/主控(房间)/房间列表/设置
├── backend/                    # ★ 后端（待开发团队实现，见 backend/README.md）
├── docs/
│   ├── 产品需求文档.md / .html  # PRD：功能、交互、场景、规范
│   ├── 接口规范.md             # ★ 后端接口定义（对接以此为准）
│   ├── 新手使用说明.html        # 用户向说明书（含真实运行效果图、模式 / 主题切换）
│   ├── 新手使用指南.md          # Markdown 版
│   └── screenshots/            # 真实运行效果图（400×400 PNG）
├── index.html / vite.config.ts / tsconfig.json / package.json
└── README.md                   # 本文件
```

## 快速开始

```bash
npm install        # 安装依赖（首次 / 拉新依赖时执行；仓库已附 node_modules，可直接跳过）
npm run dev        # 开发模式（Mock 数据），默认 http://localhost:5173/
npm run build      # 生产构建 → dist/
npm run preview    # 本地预览生产构建
```

> 启动后可用深链接直接打开指定状态，便于演示 / 截图 / QA：
> `http://localhost:5174/?view=control&mode=heat&theme=ember&power=on`
>
> 可用参数：`view`(home/control/rooms) · `mode`(cool/heat/vent) · `theme`(abyss/ember/paper) · `fan`(auto/manual) · `power`(on/off) · `overlay`(room/settings)

## 数据对接（给开发团队）

1. 阅读 `docs/接口规范.md`（端点、模型、业务规则 R1–R4、前端动作映射表）。
2. 在 `src/api/client.ts` 设置 `API_BASE`，文件内已封装全部接口函数。
3. 将 `src/app.tsx` 中的 `mockRooms/mockSettings` 初始化替换为 `fetchRooms()/fetchSettings()`；
   各操作回调中调用对应 API（建议先乐观更新 UI，拖拽类操作做 300ms 防抖）。
4. 对接完成后删除 `src/mock.ts`。

## 硬件目标

- 物理尺寸 90×90mm，400×400 物理像素（1px = 0.225mm，约 113 PPI）
- 设计按 400 CSS px 与物理像素 1:1；字号梯度 12/14/16px；触摸目标 ≥ 28px

## 用户向文档

- `docs/新手使用说明.html` — 含真实运行效果图、可双击直接在浏览器打开
- `docs/新手使用指南.md` — Markdown 版本，便于在 IDE / 仓库中查看
- `docs/screenshots/cover-*.png` — 11 张 400×400 真实运行效果图（home / control-cool / control-heat / control-vent / control-vent-auto / rooms / room-detail / settings / off / theme-ember-heat / theme-paper-cool）
