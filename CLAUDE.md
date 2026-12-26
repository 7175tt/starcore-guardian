# 開發須知（Claude）

- 先讀 `HANDOFF.md`（現況與下一步）與 `DEVELOPMENT_PLAN.md`。
- 分工：Claude 負責程式、整合與美術驗收；**所有圖像必須由 Codex CLI 產製**（`npm run art`），不得以 SVG、CSS、Canvas 圖形充當正式美術。
- `src/core`、`src/entities`、`src/systems`、`src/puzzles`、`src/data` 不得匯入 Phaser 或 DOM。
- 模擬固定步長 1/60；數值放在 `src/data`。
- 新增資源只改 `src/art/catalog.ts`；`ASSET_MANIFEST.md` 由腳本產生，勿手改。
- 測試鉤子只能放在 `tests/`；`src/` 不得有除錯或作弊入口（有測試把關）。
- 改關卡、數值或物理後必跑 `npm test` 與 `npm run test:play`；改介面後跑 `npm run test:e2e`。可用 `FILTER=rayne` 或 `node scripts/e2e.mjs ui` 分批平行。
- 不得將金鑰或個人資訊寫入儲存庫。未測試的項目不得宣稱完成。
