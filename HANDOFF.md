# 交接文件

## 一句話現況

遊戲可由主選單完整玩到結局，測試通過。正式美術 599／599 到位並已接入；27 張重畫也已驗收，見 `docs/ART_REVIEW_2.md`；凱洛 7 張待重畫為冰藍色，指令見 `docs/CODEX_REDRAW.md`。標為 1.0.0 前尚待真人試玩與實機測試。

## 產製第二階段美術（群組 11–18）

```bash
git pull && npm install
npm run art -- gen --only "scene_(op5|end2)_"   # 三名角色的 6 張劇情圖
npm run art -- gen --pri P0                     # 其餘最優先
npm run art -- gen --group 11                   # 之後逐組 11–18
npm run art -- status
git add -A && git commit -m "第二階段美術" && git push
```

放入圖檔即自動採用，不必改程式。清單與規格見 `docs/CODEX_ART_REQUESTS.md`；用 `npm run lab` 驗收。

## 重畫既有美術

在已安裝並登入 Codex CLI 的電腦上：

```bash
git clone https://github.com/7175tt/starcore-guardian.git
cd starcore-guardian
git checkout claude/funny-mendel-59d01l
npm install
npm run art -- status
npm run dev                              # 看實際效果
npm run art -- accept 'nova_.*'
```

圖檔產出後請 commit `assets/`、`src/art/fit.json`（大小與腳底校正，`gen` 會自動更新）、`docs/art/codex-log.jsonl` 與 `ASSET_MANIFEST.md`。414 張圖會消耗 Codex 額度，建議逐組進行。

若要改由雲端工作階段產製，需開放網路至 api.openai.com 並在環境中設定 OpenAI 金鑰（勿寫進儲存庫）。

## 重要檔案

| 檔案 | 用途 |
|---|---|
| `src/art/catalog.ts` | 美術資源唯一來源 |
| `scripts/codex-art.ts` | 產圖、後製、驗收 |
| `src/art/catalogVfx.ts` | 第二階段目錄 |
| `src/vfx/`、`src/data/vfx/` | 特效系統與各角色、敵人、守衛的演出資料 |
| `tests/lab/` | 演練場、連續影格、效能量測 |
| `src/core/World.ts` | 遊戲核心 |
| `tests/bot.ts` | 只用玩家輸入的測試機器人 |
| `scripts/e2e.mjs` | 瀏覽器測試 |

## 品質提升的關鍵設計

- **戰鬥回饋**：數值全在 `src/data/feedback.ts`，由 `World.feel()` 與 `hurtEnemy()` 套用。停頓屬於模擬；震動、閃光、推近只影響畫面。停頓有冷卻，多段攻擊不會卡住。
- **輸入**：停頓中新按下的鍵會保留到恢復的第一步。調整緩衝請改 `src/config/constants.ts`。
- **加速度**：`moveAccel()` 由遊戲與測試機器人共用。空中下限 2100 不可調低，否則第 6 關會有跳不出來的位置；`tests/reach/` 會以四名角色各自驗證八關。
- **攝影機**：`src/systems/camera.ts` 只讀世界狀態，參數在 `src/data/camera.ts`。`h` 是可見高度，越小角色越大；有警戒中的敵人時不得低於 720，否則會看不到遠程攻擊。
- **教學**：`src/data/tutorial.ts` 為文字、`src/systems/tutorial.ts` 判斷完成；進度以 `tut.*` 記在 `profile.seen`。只觀察、不阻擋。
- **敵人協調**：數值在 `src/data/tactics.ts`；`FAIR` 是預備時間下限，任何難度與挑戰都不可低於它。
- **關卡附加內容**：地標、訊標、通訊由 `src/data/levels/extras.ts` 加上，不改原本的地形。
- **詞條**：`src/data/items/affixes.ts` 為資料、`src/systems/procs.ts` 為觸發；觸發型必須有冷卻、層數或時限。
- **角色核心機制**：`src/data/characters/core.ts` 與 `Player.gainCore／onHit`。
- **專屬被動**：數值在 `core.ts` 的 `PASSIVE`，名稱與說明在 `characters/index.ts`，判定在 `Player.passiveCrit／passiveHit`；改數值時說明文字要一起改（有測試比對）。
- **技能直放**：`InputManager.read()` 只在數字鍵按下的那一步送出 `skill`；模擬層不知道這個設定，測試機器人仍使用 `sel`＋`skill`。
- **手把**：按鍵編號與門檻在 `src/data/gamepad.ts`，`src/input/PadReader.ts` 負責輪詢與邊緣偵測；遊玩由 `InputManager.read()` 讀取，選單由 `App.padMenu()` 轉為鍵盤事件。換畫面時按著的鍵須先放開。
- **裝備比較**：`profile.ts` 的 `compareGear()` 是唯一計算處，`gear.ts` 的 `compare()` 只做顯示格式。
- **配樂悶音**：視窗設 `muffle: true` 即生效，由 `App.sync()` 統一開關。
- **兩種連擊數**：`Combo.n` 供評級，受擊時依難度保留一部分；`Combo.hits` 供 `N HIT`，受擊或逾時歸零。
- **試玩統計**：`profile.s.perLevel／skillCasts／perfect*`，報告文字在 `src/systems/report.ts`。
- **美術切片**：`src/art/slice.ts`，由關卡資料推算，不需手列清單。
- **特效貼圖**：每幀由 `FrameBudget.ts` 的物件池發放；播放方式在 `catalogVfx.ts` 與 `src/data/vfx`，改完跑 `npx tsx scripts/vfx-audit.ts`。正式圖到位前用 `node tests/lab/formal.mjs <輸出資料夾> [案例]` 以替身圖驗證接入。
- **貼圖記憶體**：`src/art/budget.ts` 定上限、`src/art/need.ts` 決定每關需要哪些圖；奧米伽後續型態在戰鬥中才載入，`formOk` 到齊才切換。
- **貼圖載入**：`GameScene` 每次載入或卸載都換一個工作；新增任何 `await` 後必須先以 `valid(j)` 確認才可碰場景狀態。建立或替換貼圖一律走 `commit()`。物件的縮放請以 `setDisplaySize` 或影格尺寸換算，不可假設貼圖解析度固定。改動後跑 `node tests/lab/loading.mjs`；說明見 `docs/LOADING_REVIEW.md`。
- **半解析度圖檔**：由 `vite.config.ts` 於建置時產生，不進版本庫；Codex 只需放入原規格圖檔。
- **存檔**：程式中的槽為 0–2（畫面顯示 1–3）；槽 0 沿用舊單一存檔的 `starcore.save`，槽 1、2 為 `save2`、`save3`，`starcore.slot` 仍存 1–3。不可改鍵名，否則舊進度會消失。`starcore.meta` 存成就、挑戰成績與已讀。讀不出來的原檔在覆寫前會另存為 `.broken`。
- **挑戰模式**：`src/core/Trial.ts`，使用獨立角色資料；`App.write()` 在挑戰中不寫檔。
- **新周目**：`src/systems/ngplus.ts`；一周目時 `diffOf()` 與 `remix()` 原樣回傳，不影響平衡。
- **切格**：`scripts/cut.ts` 自動辨識原始圖的實際排列，圖案相連時會拒絕。未通過檢查的圖無法 `accept`。`src/art/hold.json` 由 `manifest` 產生，列出暫時改播待機圖的動作。
- **`src/art/fit.json`**：`k` 大小、`f` 腳底、`x` 身體中線、`c` 命中影格，由 `npm run art -- fit` 產生，勿手改。

## 其他待辦

見 [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) 與 [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md)。
