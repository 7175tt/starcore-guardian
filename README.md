# 星核孤衛 Starcore Guardian

2D 橫向科幻動作冒險＋解謎遊戲。突擊艇墜毀後，四名守護者中只有你醒來——獨自深入宇宙堡壘，奪回永恆星核。

> **狀態：0.9.0-rc.1（候選版，尚非正式版）**
> 程式、關卡、劇情、介面與音訊可由主選單完整玩到結局；**第一階段正式美術 414／414 完成並通過驗收**，第二階段 185 項待產製。標為 1.0 前尚待真人試玩與實機測試。

![主選單](docs/screenshots/title.webp)
![第一關](docs/screenshots/level1.webp)
![守衛戰](docs/screenshots/boss.webp)


## 功能

- 四名角色：雷恩、艾莉亞、凱洛、諾瓦，各有獨立連段、重攻擊與四種技能
- 八大關卡、15 種敵人、7 名守衛，以及最終魔王奧米伽（三階段＋狂暴）
- 八類機關：電路、密碼、供電、符號序列、雷射反射、重力、限時、相位
- 等級、八項能力、五個裝備欄、五級稀有度、強化站
- 三種難度、隱藏區域、劇情紀錄、完成度統計
- 自動／手動存檔、毀損偵測與備份復原、匯出匯入
- 鍵盤、滑鼠、多點觸控；按鍵可自訂；減弱閃光、震動強度、文字速度
- 15 首原創配樂與全部音效皆由 WebAudio 即時合成

## 安裝、啟動、建置

需要 Node.js 22 以上。

```bash
npm install
npm run dev           # 開發伺服器
npm run build         # 網站版 → dist/（可放任何靜態主機）
npm run build:single  # 單檔版 → dist-single/index.html（雙擊即可玩）
npm run package       # 打包到 release/
```

## 操作

| 動作 | 按鍵 | 動作 | 按鍵 |
|---|---|---|---|
| 移動 | A／D 或方向鍵 | 技能 | 1–4 直接施放（可改為只選取）；L 施放目前選取 |
| 跳躍 | W／空白鍵 | 防禦 | Q |
| 蹲下、穿越平台 | S（＋跳躍） | 互動 | E |
| 閃避 | Shift | 治療 | R |
| 普通攻擊 | J | 能量恢復／緊急護盾 | F／G |
| 重攻擊（可蓄力） | K | 地圖・背包／暫停 | Tab／Esc |

手機與平板會自動顯示搖桿與按鈕，建議橫向握持。支援標準配置的手把，配置見遊戲內「操作說明」。

## 架構

`src/core` 與 `src/entities` 是固定 1/60 秒步長的純 TypeScript 模擬，不依賴 Phaser，可無畫面測試；`src/scenes/GameScene.ts` 只負責把模擬畫出來。詳見 [GAME_DESIGN.md](GAME_DESIGN.md)。

| 目錄 | 內容 |
|---|---|
| `src/core` | 世界、關卡流程、型別 |
| `src/entities` | 角色、敵人、守衛與魔王 |
| `src/systems` | 物理、成長、存檔、設定、完成度 |
| `src/puzzles` | 謎題模型 |
| `src/data` | 角色、敵人、物品、關卡、對話設定 |
| `src/ui` `src/input` `src/audio` | 介面、輸入、音訊 |
| `src/art` | 美術目錄、載入與佔位圖 |

## 美術協作流程

`src/art/catalog.ts` 與 `catalogVfx.ts` 定義全部 599 項資源。安裝並登入 [Codex CLI](https://github.com/openai/codex) 後：

```bash
codex login
npm run art -- status              # 確認登入與進度
npm run art -- gen --group 2       # 依序產製：2 立繪 → 3 主角動畫 → … → 10 封面與結局
npm run art -- accept 'portrait_.*'
npm run art -- reject rayne_run "第 3 格劍的比例太大"   # 下次 gen 會帶著原因重畫
```

圖檔存入 `assets/` 後遊戲會自動採用。規範見 [ART_STYLE_GUIDE.md](ART_STYLE_GUIDE.md)，清單見 [ASSET_MANIFEST.md](ASSET_MANIFEST.md)。

## 測試

```bash
npm test             # 單元與關卡結構（85 項）
npm run test:play    # 4 角色 × 3 難度全程通關（12 組）
npm run build && npm run build:single && npm run test:e2e   # 瀏覽器端對端（需 Playwright 與 Chromium）
```

結果見 [TEST_REPORT.md](TEST_REPORT.md)。

## 已知限制

見 [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md)。
