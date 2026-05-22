# Chronos Flow（时间聚落）

基于 SMART 原则的游戏化时间任务管理应用。

## 本地开发

**前置条件：** Node.js

1. 安装依赖：`npm install`
2. 复制环境变量：把 `.env.example` 复制为 `.env.local`，填写 Supabase 与 RevenueCat 配置
3. 启动前端：`npm run dev`

可选：启动本地 SQLite 后端（含 Gemini AI 接口）：

```bash
npm run server
```

需在 `.env.local` 中配置 `GEMINI_API_KEY`（仅本地 server 使用）。

## Build iOS/Android (Capacitor)

### 1) 安装依赖并构建 Web

```bash
npm install
npm run build
```

### 2) 初始化/同步 Capacitor

（本工程已初始化完成，一般只需要 sync）

```bash
npx cap sync
```

### 3) 运行 Android

```bash
npx cap open android
```

> 注意：RevenueCat 官方建议 Android `MainActivity` 的 `launchMode` 使用 `standard` 或 `singleTop`，本工程已设置为 `singleTop` 以避免支付验证跳转导致取消。

### 4) 运行 iOS（需要 macOS）

```bash
npx cap open ios
```

在 Xcode 中确保打开：
- `Signing & Capabilities` -> `In-App Purchase`
- `Swift Language Version` >= 5.0

## VIP / RevenueCat 接入说明

### 环境变量

把 `.env.example` 复制为 `.env.local`，并填写：
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_REVENUECAT_IOS_API_KEY`
- `VITE_REVENUECAT_ANDROID_API_KEY`
- `VITE_REVENUECAT_ENTITLEMENT_ID`（建议 `vip`）

### 价格配置（可手动改数字）

你要改“价格锚点 UI 展示数字”，在这里改：
- `src/vip/priceConfig.ts`

> 真实扣费金额必须以 App Store / Google Play 后台配置为准；这里用于 UI 的“划线价/折扣价/闪购”展示。
