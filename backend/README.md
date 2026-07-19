# Aurora Climate · 后端（待实现）

本目录为后端服务预留。实现请以 **`../docs/接口规范.md`** 为唯一准绳：

- 数据模型：`Room` / `GlobalSettings` / `Environment`（与前端 `../src/types.ts` 一致）
- 端点：`/api/rooms`、`/api/system/*`、`/api/settings`、`/api/environment`、`/api/health`
- 响应信封：`{ code, msg, data }`（与旧版 ac-panel 后端一致，`workspace/ac-panel/backend` 可作骨架参考）
- 业务规则：R1 总控校验、R2 模式全局唯一（通风切换补默认风量）、R4 温度 16–30°C 越界返回 400

技术建议：Express 4 + TypeScript（与旧版一致），内存 Mock 起步，后续再接数据库与 WebSocket 推送。
