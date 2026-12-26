# 遊戲設計與系統架構

## 核心循環

探索 → 戰鬥 → 解謎 → 強化 → 守衛戰 → 下一區。數值全部在 `src/data` 與 `src/config/constants.ts`，不寫死在邏輯裡。

## 戰鬥

- 三段連擊、空中攻擊、可蓄力重攻擊、四技能（EP＋冷卻）
- 閃避有無敵時間；命中前一刻閃避或防禦會觸發「完美」，強化下一擊
- 防禦只擋正面、消耗能量；背後攻擊擋不住
- 敵人流程：接近 → 預備（有紅色範圍與「!」）→ 攻擊 → 破綻；同時進攻人數依難度限制
- 每種敵人有各自弱點，命中顯示「◎」，被裝甲抵擋顯示「▣」

## 關卡

| 關 | 主題 | 玩法重點 |
|---|---|---|
| 1 | 破碎的降落區 | 教學、電池、電路 |
| 2 | 鋼鐵防禦走廊 | 密碼、電路、守備兵 |
| 3 | 失控的生物研究中心 | 供電、電路、孢子序列、研究紀錄 |
| 4 | 零重力能源區 | 重力切換、雷射反射 |
| 5 | 機甲軍團要塞 | 密碼、序列、供電、輸送帶 |
| 6 | 異次元空間 | 相位方塊、雷射、符號序列、浮動平台 |
| 7 | 遠古文明核心 | 三重封印：電路、符號、限時同步 |
| 8 | 最終守護者之殿 | 奧米伽 |

奧米伽：裝甲守衛 → 高速獵殺 → 星核防禦（須在戰鬥中破解三座控制台）→ 生命低於 10% 進入狂暴。控制台開啟時有 12 秒守護力場。

## 防止卡關

關卡測試以真實物理算出可達圖，驗證任何可達位置都能前往下一目標。死亡後補給回到難度基準，同處連敗會追加。

## 程式架構

```
輸入 InputManager ──► World.update（固定 1/60 秒）──► events ──► GameScene／AudioManager／HUD
                         │ Player / Enemy / Boss / physics / puzzles
                         └► modal（對話、謎題、強化站、結算…）──► App 視窗堆疊
Session（關卡切換、重試、完成度）──► profile ──► Save（主檔＋備份＋校驗）
```

| 規格模組 | 實作 |
|---|---|
| Game Engine、Quest | `core/World.ts`、`core/Session.ts` |
| Scene Manager | `scenes/GameScene.ts`、`ui/App.ts` |
| Player Controller、Combat | `entities/players/Player.ts` |
| Enemy AI／Boss AI | `entities/enemies`／`entities/bosses` |
| Physics | `systems/physics.ts` |
| Puzzle | `puzzles/models.ts`、`ui/puzzle.ts` |
| Inventory、Equipment、Progression | `systems/profile.ts`、`data/items` |
| Dialogue、Level Data | `data/dialogue`、`data/levels` |
| Audio、Save、Input、UI | `audio/`、`systems/save.ts`、`input/`、`ui/` |
