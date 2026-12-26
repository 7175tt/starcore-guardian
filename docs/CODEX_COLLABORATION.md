# Codex CLI 協作與美術驗收紀錄

## 現況

**尚未產出任何圖像。** 沒有以其他方式製作的圖混充。

## 嘗試經過（2026-12-26，雲端容器）

| 步驟 | 結果 |
|---|---|
| 在容器安裝 `@openai/codex` 0.180.0 | 成功；功能清單顯示 `image_generation` 為 stable、已啟用 |
| 實際執行 `codex exec` | 失敗：`Not logged in. Run codex login or set CODEX_API_KEY.` |
| 連線 api.openai.com、auth.openai.com、chatgpt.com | 被容器網路政策擋下（403） |
| 使用者電腦上已安裝的 Codex | 該電腦目前沒有可供雲端工作階段使用的資料夾，無法連線 |

受影響資源：`ASSET_MANIFEST.md` 全部 393 項。

## 已備妥的流程

`scripts/codex-art.ts`：產生完整提示詞 → 呼叫 `codex exec`（附參考圖）→ 去背、切格、縮放 → 自動檢查 → 記錄於 `docs/art/codex-log.jsonl` → 更新清單。自動檢查失敗會帶原因重畫一次；連續三項失敗會停止。

此流程以**替身執行檔**在專案副本中測過 6 種資源（立繪、精靈圖、敵人、背景、道具），確認尺寸與切格正確。**真正的 Codex 尚未跑過**，第一次使用請先以 `--limit 1` 試產。
