# 交接文件

## 一句話現況

遊戲可由主選單完整玩到結局，測試通過；**唯一的正式交付阻礙是 393 項正式美術尚未由 Codex 產製**，因此版本停在 0.9.0-rc.1，不標為 1.0.0。

## 接手第一步：產製美術

在已安裝並登入 Codex CLI 的電腦上：

```bash
git clone https://github.com/7175tt/starcore-guardian.git
cd starcore-guardian
git checkout claude/funny-mendel-59d01l
npm install
npm run art -- status
npm run art -- gen --group 2 --limit 1   # 先試一張
npm run art -- gen --group 2             # 滿意後產製整組，可中斷續跑
npm run dev                              # 看實際效果
npm run art -- accept 'portrait_.*'
```

圖檔產出後請 commit `assets/`、`src/art/fit.json`（大小與腳底校正，`gen` 會自動更新）、`docs/art/codex-log.jsonl` 與 `ASSET_MANIFEST.md`。393 張圖會消耗 Codex 額度，建議逐組進行。

若要改由雲端工作階段產製，需開放網路至 api.openai.com 並在環境中設定 OpenAI 金鑰（勿寫進儲存庫）。

## 重要檔案

| 檔案 | 用途 |
|---|---|
| `src/art/catalog.ts` | 美術資源唯一來源 |
| `scripts/codex-art.ts` | 產圖、後製、驗收 |
| `src/core/World.ts` | 遊戲核心 |
| `tests/bot.ts` | 只用玩家輸入的測試機器人 |
| `scripts/e2e.mjs` | 瀏覽器測試 |

## 其他待辦

見 [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) 與 [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md)。
