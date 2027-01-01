# ASSET_MANIFEST

由 `npm run art -- manifest` 自 `src/art/catalog.ts` 與 `docs/art/codex-log.jsonl` 產生，請勿手動編輯。

**總數 599｜已有正式圖檔 414｜驗收完成 414｜未製作 185**

> ⚠ 正式交付阻礙：pending 的資源在遊戲中以程式備援或沿用既有圖，不屬於正式美術。

音樂與音效為 WebAudio 即時合成，不使用音檔，因此 `assets/audio/` 不含檔案。

## 2. 主角立繪與頭像（8/8）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| portrait_rayne | 雷恩 立繪 | image | 角色選擇、角色介紹 | assets/characters/rayne/portrait.png | 768×1024 | PNG | 完成 | 產製 2 次，最近 2026-12-26 | 通過 | 是 |  |
| avatar_rayne | 雷恩 頭像 | image | 對話、HUD | assets/characters/rayne/avatar.png | 256×256 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| portrait_aria | 艾莉亞 立繪 | image | 角色選擇、角色介紹 | assets/characters/aria/portrait.png | 768×1024 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| avatar_aria | 艾莉亞 頭像 | image | 對話、HUD | assets/characters/aria/avatar.png | 256×256 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| portrait_kairo | 凱洛 立繪 | image | 角色選擇、角色介紹 | assets/characters/kairo/portrait.png | 768×1024 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| avatar_kairo | 凱洛 頭像 | image | 對話、HUD | assets/characters/kairo/avatar.png | 256×256 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| portrait_nova | 諾瓦 立繪 | image | 角色選擇、角色介紹 | assets/characters/nova/portrait.png | 768×1024 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| avatar_nova | 諾瓦 頭像 | image | 對話、HUD | assets/characters/nova/avatar.png | 256×256 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |

## 3. 主角動畫精靈圖（88/88）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| rayne_idle | 雷恩 待機呼吸 | sheet | 全關卡 | assets/characters/rayne/idle.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_walk | 雷恩 行走循環 | sheet | 全關卡 | assets/characters/rayne/walk.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_run | 雷恩 奔跑循環 | sheet | 全關卡 | assets/characters/rayne/run.png | 256×256×8 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_jump | 雷恩 起跳上升 | sheet | 全關卡 | assets/characters/rayne/jump.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_fall | 雷恩 下落 | sheet | 全關卡 | assets/characters/rayne/fall.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_land | 雷恩 落地緩衝 | sheet | 全關卡 | assets/characters/rayne/land.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_crouch | 雷恩 蹲下 | sheet | 全關卡 | assets/characters/rayne/crouch.png | 256×256×1 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_attack1 | 雷恩 普通攻擊一 | sheet | 全關卡 | assets/characters/rayne/attack1.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_attack2 | 雷恩 普通攻擊二 | sheet | 全關卡 | assets/characters/rayne/attack2.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_attack3 | 雷恩 連擊終結 | sheet | 全關卡 | assets/characters/rayne/attack3.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_heavy | 雷恩 重攻擊 | sheet | 全關卡 | assets/characters/rayne/heavy.png | 256×256×7 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_air | 雷恩 空中攻擊 | sheet | 全關卡 | assets/characters/rayne/air.png | 256×256×5 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_charge | 雷恩 蓄力 | sheet | 全關卡 | assets/characters/rayne/charge.png | 256×256×4 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_skill1 | 雷恩 技能一 | sheet | 全關卡 | assets/characters/rayne/skill1.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_skill2 | 雷恩 技能二 | sheet | 全關卡 | assets/characters/rayne/skill2.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_skill3 | 雷恩 技能三 | sheet | 全關卡 | assets/characters/rayne/skill3.png | 256×256×5 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_skill4 | 雷恩 技能四 | sheet | 全關卡 | assets/characters/rayne/skill4.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_guard | 雷恩 防禦 | sheet | 全關卡 | assets/characters/rayne/guard.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_dodge | 雷恩 閃避衝刺 | sheet | 全關卡 | assets/characters/rayne/dodge.png | 256×256×3 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_hurt | 雷恩 受傷 | sheet | 全關卡 | assets/characters/rayne/hurt.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_win | 雷恩 勝利 | sheet | 全關卡 | assets/characters/rayne/win.png | 256×256×6 | PNG | 完成 | 產製 2 次，最近 2026-12-26 | 通過 | 是 |  |
| rayne_die | 雷恩 倒下 | sheet | 全關卡 | assets/characters/rayne/die.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_idle | 艾莉亞 待機呼吸 | sheet | 全關卡 | assets/characters/aria/idle.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_walk | 艾莉亞 行走循環 | sheet | 全關卡 | assets/characters/aria/walk.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_run | 艾莉亞 奔跑循環 | sheet | 全關卡 | assets/characters/aria/run.png | 256×256×8 | PNG | 完成 | 產製 2 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_jump | 艾莉亞 起跳上升 | sheet | 全關卡 | assets/characters/aria/jump.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_fall | 艾莉亞 下落 | sheet | 全關卡 | assets/characters/aria/fall.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_land | 艾莉亞 落地緩衝 | sheet | 全關卡 | assets/characters/aria/land.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_crouch | 艾莉亞 蹲下 | sheet | 全關卡 | assets/characters/aria/crouch.png | 256×256×1 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_attack1 | 艾莉亞 普通攻擊一 | sheet | 全關卡 | assets/characters/aria/attack1.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_attack2 | 艾莉亞 普通攻擊二 | sheet | 全關卡 | assets/characters/aria/attack2.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_attack3 | 艾莉亞 連擊終結 | sheet | 全關卡 | assets/characters/aria/attack3.png | 256×256×6 | PNG | 完成 | 產製 2 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_heavy | 艾莉亞 重攻擊 | sheet | 全關卡 | assets/characters/aria/heavy.png | 256×256×7 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_air | 艾莉亞 空中攻擊 | sheet | 全關卡 | assets/characters/aria/air.png | 256×256×5 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_charge | 艾莉亞 蓄力 | sheet | 全關卡 | assets/characters/aria/charge.png | 256×256×4 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_skill1 | 艾莉亞 技能一 | sheet | 全關卡 | assets/characters/aria/skill1.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_skill2 | 艾莉亞 技能二 | sheet | 全關卡 | assets/characters/aria/skill2.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_skill3 | 艾莉亞 技能三 | sheet | 全關卡 | assets/characters/aria/skill3.png | 256×256×5 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_skill4 | 艾莉亞 技能四 | sheet | 全關卡 | assets/characters/aria/skill4.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_guard | 艾莉亞 防禦 | sheet | 全關卡 | assets/characters/aria/guard.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_dodge | 艾莉亞 閃避衝刺 | sheet | 全關卡 | assets/characters/aria/dodge.png | 256×256×3 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_hurt | 艾莉亞 受傷 | sheet | 全關卡 | assets/characters/aria/hurt.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_win | 艾莉亞 勝利 | sheet | 全關卡 | assets/characters/aria/win.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| aria_die | 艾莉亞 倒下 | sheet | 全關卡 | assets/characters/aria/die.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_idle | 凱洛 待機呼吸 | sheet | 全關卡 | assets/characters/kairo/idle.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_walk | 凱洛 行走循環 | sheet | 全關卡 | assets/characters/kairo/walk.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_run | 凱洛 奔跑循環 | sheet | 全關卡 | assets/characters/kairo/run.png | 256×256×8 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_jump | 凱洛 起跳上升 | sheet | 全關卡 | assets/characters/kairo/jump.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_fall | 凱洛 下落 | sheet | 全關卡 | assets/characters/kairo/fall.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_land | 凱洛 落地緩衝 | sheet | 全關卡 | assets/characters/kairo/land.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_crouch | 凱洛 蹲下 | sheet | 全關卡 | assets/characters/kairo/crouch.png | 256×256×1 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_attack1 | 凱洛 普通攻擊一 | sheet | 全關卡 | assets/characters/kairo/attack1.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_attack2 | 凱洛 普通攻擊二 | sheet | 全關卡 | assets/characters/kairo/attack2.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_attack3 | 凱洛 連擊終結 | sheet | 全關卡 | assets/characters/kairo/attack3.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_heavy | 凱洛 重攻擊 | sheet | 全關卡 | assets/characters/kairo/heavy.png | 256×256×7 | PNG | 完成 | 產製 2 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_air | 凱洛 空中攻擊 | sheet | 全關卡 | assets/characters/kairo/air.png | 256×256×5 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_charge | 凱洛 蓄力 | sheet | 全關卡 | assets/characters/kairo/charge.png | 256×256×4 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_skill1 | 凱洛 技能一 | sheet | 全關卡 | assets/characters/kairo/skill1.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_skill2 | 凱洛 技能二 | sheet | 全關卡 | assets/characters/kairo/skill2.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_skill3 | 凱洛 技能三 | sheet | 全關卡 | assets/characters/kairo/skill3.png | 256×256×5 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_skill4 | 凱洛 技能四 | sheet | 全關卡 | assets/characters/kairo/skill4.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_guard | 凱洛 防禦 | sheet | 全關卡 | assets/characters/kairo/guard.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_dodge | 凱洛 閃避衝刺 | sheet | 全關卡 | assets/characters/kairo/dodge.png | 256×256×3 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_hurt | 凱洛 受傷 | sheet | 全關卡 | assets/characters/kairo/hurt.png | 256×256×2 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_win | 凱洛 勝利 | sheet | 全關卡 | assets/characters/kairo/win.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| kairo_die | 凱洛 倒下 | sheet | 全關卡 | assets/characters/kairo/die.png | 256×256×6 | PNG | 完成 | 產製 1 次，最近 2026-12-26 | 通過 | 是 |  |
| nova_idle | 諾瓦 待機呼吸 | sheet | 全關卡 | assets/characters/nova/idle.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_walk | 諾瓦 行走循環 | sheet | 全關卡 | assets/characters/nova/walk.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_run | 諾瓦 奔跑循環 | sheet | 全關卡 | assets/characters/nova/run.png | 256×256×8 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_jump | 諾瓦 起跳上升 | sheet | 全關卡 | assets/characters/nova/jump.png | 256×256×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_fall | 諾瓦 下落 | sheet | 全關卡 | assets/characters/nova/fall.png | 256×256×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_land | 諾瓦 落地緩衝 | sheet | 全關卡 | assets/characters/nova/land.png | 256×256×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_crouch | 諾瓦 蹲下 | sheet | 全關卡 | assets/characters/nova/crouch.png | 256×256×1 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_attack1 | 諾瓦 普通攻擊一 | sheet | 全關卡 | assets/characters/nova/attack1.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_attack2 | 諾瓦 普通攻擊二 | sheet | 全關卡 | assets/characters/nova/attack2.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_attack3 | 諾瓦 連擊終結 | sheet | 全關卡 | assets/characters/nova/attack3.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_heavy | 諾瓦 重攻擊 | sheet | 全關卡 | assets/characters/nova/heavy.png | 256×256×7 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_air | 諾瓦 空中攻擊 | sheet | 全關卡 | assets/characters/nova/air.png | 256×256×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_charge | 諾瓦 蓄力 | sheet | 全關卡 | assets/characters/nova/charge.png | 256×256×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_skill1 | 諾瓦 技能一 | sheet | 全關卡 | assets/characters/nova/skill1.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_skill2 | 諾瓦 技能二 | sheet | 全關卡 | assets/characters/nova/skill2.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_skill3 | 諾瓦 技能三 | sheet | 全關卡 | assets/characters/nova/skill3.png | 256×256×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_skill4 | 諾瓦 技能四 | sheet | 全關卡 | assets/characters/nova/skill4.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_guard | 諾瓦 防禦 | sheet | 全關卡 | assets/characters/nova/guard.png | 256×256×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_dodge | 諾瓦 閃避衝刺 | sheet | 全關卡 | assets/characters/nova/dodge.png | 256×256×3 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_hurt | 諾瓦 受傷 | sheet | 全關卡 | assets/characters/nova/hurt.png | 256×256×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_win | 諾瓦 勝利 | sheet | 全關卡 | assets/characters/nova/win.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| nova_die | 諾瓦 倒下 | sheet | 全關卡 | assets/characters/nova/die.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |

## 4. 一般敵人（105/105）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| crawler_idle | 宇宙爬行獸 待機 | sheet | 一般敵人 | assets/enemies/crawler/idle.png | 160×160×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| crawler_move | 宇宙爬行獸 移動 | sheet | 一般敵人 | assets/enemies/crawler/move.png | 160×160×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| crawler_windup | 宇宙爬行獸 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/crawler/windup.png | 160×160×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| crawler_attack | 宇宙爬行獸 攻擊 | sheet | 一般敵人 | assets/enemies/crawler/attack.png | 160×160×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| crawler_recover | 宇宙爬行獸 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/crawler/recover.png | 160×160×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| crawler_hurt | 宇宙爬行獸 受擊 | sheet | 一般敵人 | assets/enemies/crawler/hurt.png | 160×160×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| crawler_die | 宇宙爬行獸 被擊敗 | sheet | 一般敵人 | assets/enemies/crawler/die.png | 160×160×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| behemoth_idle | 裝甲巨獸 待機 | sheet | 一般敵人 | assets/enemies/behemoth/idle.png | 288×288×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| behemoth_move | 裝甲巨獸 移動 | sheet | 一般敵人 | assets/enemies/behemoth/move.png | 288×288×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| behemoth_windup | 裝甲巨獸 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/behemoth/windup.png | 288×288×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| behemoth_attack | 裝甲巨獸 攻擊 | sheet | 一般敵人 | assets/enemies/behemoth/attack.png | 288×288×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| behemoth_recover | 裝甲巨獸 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/behemoth/recover.png | 288×288×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| behemoth_hurt | 裝甲巨獸 受擊 | sheet | 一般敵人 | assets/enemies/behemoth/hurt.png | 288×288×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| behemoth_die | 裝甲巨獸 被擊敗 | sheet | 一般敵人 | assets/enemies/behemoth/die.png | 288×288×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| flyer_idle | 電漿飛行獸 待機 | sheet | 一般敵人 | assets/enemies/flyer/idle.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| flyer_move | 電漿飛行獸 移動 | sheet | 一般敵人 | assets/enemies/flyer/move.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| flyer_windup | 電漿飛行獸 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/flyer/windup.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| flyer_attack | 電漿飛行獸 攻擊 | sheet | 一般敵人 | assets/enemies/flyer/attack.png | 128×128×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| flyer_recover | 電漿飛行獸 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/flyer/recover.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| flyer_hurt | 電漿飛行獸 受擊 | sheet | 一般敵人 | assets/enemies/flyer/hurt.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| flyer_die | 電漿飛行獸 被擊敗 | sheet | 一般敵人 | assets/enemies/flyer/die.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| parasite_idle | 寄生異形 待機 | sheet | 一般敵人 | assets/enemies/parasite/idle.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| parasite_move | 寄生異形 移動 | sheet | 一般敵人 | assets/enemies/parasite/move.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| parasite_windup | 寄生異形 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/parasite/windup.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| parasite_attack | 寄生異形 攻擊 | sheet | 一般敵人 | assets/enemies/parasite/attack.png | 128×128×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| parasite_recover | 寄生異形 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/parasite/recover.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| parasite_hurt | 寄生異形 受擊 | sheet | 一般敵人 | assets/enemies/parasite/hurt.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| parasite_die | 寄生異形 被擊敗 | sheet | 一般敵人 | assets/enemies/parasite/die.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| jelly_idle | 能源水母 待機 | sheet | 一般敵人 | assets/enemies/jelly/idle.png | 160×160×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| jelly_move | 能源水母 移動 | sheet | 一般敵人 | assets/enemies/jelly/move.png | 160×160×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| jelly_windup | 能源水母 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/jelly/windup.png | 160×160×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| jelly_attack | 能源水母 攻擊 | sheet | 一般敵人 | assets/enemies/jelly/attack.png | 160×160×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| jelly_recover | 能源水母 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/jelly/recover.png | 160×160×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| jelly_hurt | 能源水母 受擊 | sheet | 一般敵人 | assets/enemies/jelly/hurt.png | 160×160×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| jelly_die | 能源水母 被擊敗 | sheet | 一般敵人 | assets/enemies/jelly/die.png | 160×160×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| scout_idle | 偵察機器人 待機 | sheet | 一般敵人 | assets/enemies/scout/idle.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| scout_move | 偵察機器人 移動 | sheet | 一般敵人 | assets/enemies/scout/move.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| scout_windup | 偵察機器人 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/scout/windup.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| scout_attack | 偵察機器人 攻擊 | sheet | 一般敵人 | assets/enemies/scout/attack.png | 128×128×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| scout_recover | 偵察機器人 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/scout/recover.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| scout_hurt | 偵察機器人 受擊 | sheet | 一般敵人 | assets/enemies/scout/hurt.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| scout_die | 偵察機器人 被擊敗 | sheet | 一般敵人 | assets/enemies/scout/die.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| turret_idle | 自動防禦砲台 待機 | sheet | 一般敵人 | assets/enemies/turret/idle.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| turret_move | 自動防禦砲台 移動 | sheet | 一般敵人 | assets/enemies/turret/move.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| turret_windup | 自動防禦砲台 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/turret/windup.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| turret_attack | 自動防禦砲台 攻擊 | sheet | 一般敵人 | assets/enemies/turret/attack.png | 128×128×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| turret_recover | 自動防禦砲台 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/turret/recover.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| turret_hurt | 自動防禦砲台 受擊 | sheet | 一般敵人 | assets/enemies/turret/hurt.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| turret_die | 自動防禦砲台 被擊敗 | sheet | 一般敵人 | assets/enemies/turret/die.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| lmech_idle | 輕型機甲武士 待機 | sheet | 一般敵人 | assets/enemies/lmech/idle.png | 192×192×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| lmech_move | 輕型機甲武士 移動 | sheet | 一般敵人 | assets/enemies/lmech/move.png | 192×192×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| lmech_windup | 輕型機甲武士 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/lmech/windup.png | 192×192×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| lmech_attack | 輕型機甲武士 攻擊 | sheet | 一般敵人 | assets/enemies/lmech/attack.png | 192×192×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| lmech_recover | 輕型機甲武士 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/lmech/recover.png | 192×192×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| lmech_hurt | 輕型機甲武士 受擊 | sheet | 一般敵人 | assets/enemies/lmech/hurt.png | 192×192×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| lmech_die | 輕型機甲武士 被擊敗 | sheet | 一般敵人 | assets/enemies/lmech/die.png | 192×192×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| hmech_idle | 重型機甲武士 待機 | sheet | 一般敵人 | assets/enemies/hmech/idle.png | 256×256×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| hmech_move | 重型機甲武士 移動 | sheet | 一般敵人 | assets/enemies/hmech/move.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| hmech_windup | 重型機甲武士 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/hmech/windup.png | 256×256×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| hmech_attack | 重型機甲武士 攻擊 | sheet | 一般敵人 | assets/enemies/hmech/attack.png | 256×256×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| hmech_recover | 重型機甲武士 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/hmech/recover.png | 256×256×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| hmech_hurt | 重型機甲武士 受擊 | sheet | 一般敵人 | assets/enemies/hmech/hurt.png | 256×256×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| hmech_die | 重型機甲武士 被擊敗 | sheet | 一般敵人 | assets/enemies/hmech/die.png | 256×256×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| sniper_idle | 狙擊機甲 待機 | sheet | 一般敵人 | assets/enemies/sniper/idle.png | 224×224×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| sniper_move | 狙擊機甲 移動 | sheet | 一般敵人 | assets/enemies/sniper/move.png | 224×224×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| sniper_windup | 狙擊機甲 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/sniper/windup.png | 224×224×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| sniper_attack | 狙擊機甲 攻擊 | sheet | 一般敵人 | assets/enemies/sniper/attack.png | 224×224×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| sniper_recover | 狙擊機甲 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/sniper/recover.png | 224×224×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| sniper_hurt | 狙擊機甲 受擊 | sheet | 一般敵人 | assets/enemies/sniper/hurt.png | 224×224×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| sniper_die | 狙擊機甲 被擊敗 | sheet | 一般敵人 | assets/enemies/sniper/die.png | 224×224×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| stealth_idle | 隱形機甲 待機 | sheet | 一般敵人 | assets/enemies/stealth/idle.png | 192×192×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| stealth_move | 隱形機甲 移動 | sheet | 一般敵人 | assets/enemies/stealth/move.png | 192×192×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| stealth_windup | 隱形機甲 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/stealth/windup.png | 192×192×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| stealth_attack | 隱形機甲 攻擊 | sheet | 一般敵人 | assets/enemies/stealth/attack.png | 192×192×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| stealth_recover | 隱形機甲 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/stealth/recover.png | 192×192×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| stealth_hurt | 隱形機甲 受擊 | sheet | 一般敵人 | assets/enemies/stealth/hurt.png | 192×192×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| stealth_die | 隱形機甲 被擊敗 | sheet | 一般敵人 | assets/enemies/stealth/die.png | 192×192×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| elite_idle | 精英星際守衛 待機 | sheet | 一般敵人 | assets/enemies/elite/idle.png | 224×224×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| elite_move | 精英星際守衛 移動 | sheet | 一般敵人 | assets/enemies/elite/move.png | 224×224×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| elite_windup | 精英星際守衛 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/elite/windup.png | 224×224×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| elite_attack | 精英星際守衛 攻擊 | sheet | 一般敵人 | assets/enemies/elite/attack.png | 224×224×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| elite_recover | 精英星際守衛 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/elite/recover.png | 224×224×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| elite_hurt | 精英星際守衛 受擊 | sheet | 一般敵人 | assets/enemies/elite/hurt.png | 224×224×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| elite_die | 精英星際守衛 被擊敗 | sheet | 一般敵人 | assets/enemies/elite/die.png | 224×224×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| medic_idle | 修復無人機 待機 | sheet | 一般敵人 | assets/enemies/medic/idle.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| medic_move | 修復無人機 移動 | sheet | 一般敵人 | assets/enemies/medic/move.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| medic_windup | 修復無人機 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/medic/windup.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| medic_attack | 修復無人機 攻擊 | sheet | 一般敵人 | assets/enemies/medic/attack.png | 128×128×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| medic_recover | 修復無人機 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/medic/recover.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| medic_hurt | 修復無人機 受擊 | sheet | 一般敵人 | assets/enemies/medic/hurt.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| medic_die | 修復無人機 被擊敗 | sheet | 一般敵人 | assets/enemies/medic/die.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| bomber_idle | 爆裂孢蟲 待機 | sheet | 一般敵人 | assets/enemies/bomber/idle.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| bomber_move | 爆裂孢蟲 移動 | sheet | 一般敵人 | assets/enemies/bomber/move.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| bomber_windup | 爆裂孢蟲 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/bomber/windup.png | 128×128×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| bomber_attack | 爆裂孢蟲 攻擊 | sheet | 一般敵人 | assets/enemies/bomber/attack.png | 128×128×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| bomber_recover | 爆裂孢蟲 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/bomber/recover.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| bomber_hurt | 爆裂孢蟲 受擊 | sheet | 一般敵人 | assets/enemies/bomber/hurt.png | 128×128×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| bomber_die | 爆裂孢蟲 被擊敗 | sheet | 一般敵人 | assets/enemies/bomber/die.png | 128×128×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| warden_idle | 力場節點 待機 | sheet | 一般敵人 | assets/enemies/warden/idle.png | 160×160×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| warden_move | 力場節點 移動 | sheet | 一般敵人 | assets/enemies/warden/move.png | 160×160×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| warden_windup | 力場節點 攻擊預備（明確預警） | sheet | 一般敵人 | assets/enemies/warden/windup.png | 160×160×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| warden_attack | 力場節點 攻擊 | sheet | 一般敵人 | assets/enemies/warden/attack.png | 160×160×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| warden_recover | 力場節點 攻擊後破綻 | sheet | 一般敵人 | assets/enemies/warden/recover.png | 160×160×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| warden_hurt | 力場節點 受擊 | sheet | 一般敵人 | assets/enemies/warden/hurt.png | 160×160×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| warden_die | 力場節點 被擊敗 | sheet | 一般敵人 | assets/enemies/warden/die.png | 160×160×6 | PNG | 完成 | 無 | 通過 | 是 |  |

## 5. 關卡守衛（49/49）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| b1_idle | 重型宇宙爬行獸 待機 | sheet | 第 1 關守衛 | assets/bosses/b1/idle.png | 352×352×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b1_move | 重型宇宙爬行獸 移動 | sheet | 第 1 關守衛 | assets/bosses/b1/move.png | 352×352×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b1_windup | 重型宇宙爬行獸 攻擊預備（明確預警） | sheet | 第 1 關守衛 | assets/bosses/b1/windup.png | 352×352×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b1_attack | 重型宇宙爬行獸 攻擊 | sheet | 第 1 關守衛 | assets/bosses/b1/attack.png | 352×352×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| b1_recover | 重型宇宙爬行獸 攻擊後破綻 | sheet | 第 1 關守衛 | assets/bosses/b1/recover.png | 352×352×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b1_die | 重型宇宙爬行獸 被擊敗 | sheet | 第 1 關守衛 | assets/bosses/b1/die.png | 352×352×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b1_stun | 重型宇宙爬行獸 暈眩、核心外露 | sheet | 第 1 關守衛 | assets/bosses/b1/stun.png | 352×352×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b2_idle | 鋼鐵機甲隊長 待機 | sheet | 第 2 關守衛 | assets/bosses/b2/idle.png | 288×288×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b2_move | 鋼鐵機甲隊長 移動 | sheet | 第 2 關守衛 | assets/bosses/b2/move.png | 288×288×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b2_windup | 鋼鐵機甲隊長 攻擊預備（明確預警） | sheet | 第 2 關守衛 | assets/bosses/b2/windup.png | 288×288×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b2_attack | 鋼鐵機甲隊長 攻擊 | sheet | 第 2 關守衛 | assets/bosses/b2/attack.png | 288×288×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| b2_recover | 鋼鐵機甲隊長 攻擊後破綻 | sheet | 第 2 關守衛 | assets/bosses/b2/recover.png | 288×288×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b2_die | 鋼鐵機甲隊長 被擊敗 | sheet | 第 2 關守衛 | assets/bosses/b2/die.png | 288×288×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b2_stun | 鋼鐵機甲隊長 暈眩、核心外露 | sheet | 第 2 關守衛 | assets/bosses/b2/stun.png | 288×288×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b3_idle | 變異裝甲巨獸 待機 | sheet | 第 3 關守衛 | assets/bosses/b3/idle.png | 448×448×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b3_move | 變異裝甲巨獸 移動 | sheet | 第 3 關守衛 | assets/bosses/b3/move.png | 448×448×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b3_windup | 變異裝甲巨獸 攻擊預備（明確預警） | sheet | 第 3 關守衛 | assets/bosses/b3/windup.png | 448×448×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b3_attack | 變異裝甲巨獸 攻擊 | sheet | 第 3 關守衛 | assets/bosses/b3/attack.png | 448×448×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| b3_recover | 變異裝甲巨獸 攻擊後破綻 | sheet | 第 3 關守衛 | assets/bosses/b3/recover.png | 448×448×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b3_die | 變異裝甲巨獸 被擊敗 | sheet | 第 3 關守衛 | assets/bosses/b3/die.png | 448×448×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b3_stun | 變異裝甲巨獸 暈眩、核心外露 | sheet | 第 3 關守衛 | assets/bosses/b3/stun.png | 448×448×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b4_idle | 零重力戰鬥機甲 待機 | sheet | 第 4 關守衛 | assets/bosses/b4/idle.png | 320×320×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b4_move | 零重力戰鬥機甲 移動 | sheet | 第 4 關守衛 | assets/bosses/b4/move.png | 320×320×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b4_windup | 零重力戰鬥機甲 攻擊預備（明確預警） | sheet | 第 4 關守衛 | assets/bosses/b4/windup.png | 320×320×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b4_attack | 零重力戰鬥機甲 攻擊 | sheet | 第 4 關守衛 | assets/bosses/b4/attack.png | 320×320×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| b4_recover | 零重力戰鬥機甲 攻擊後破綻 | sheet | 第 4 關守衛 | assets/bosses/b4/recover.png | 320×320×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b4_die | 零重力戰鬥機甲 被擊敗 | sheet | 第 4 關守衛 | assets/bosses/b4/die.png | 320×320×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b4_stun | 零重力戰鬥機甲 暈眩、核心外露 | sheet | 第 4 關守衛 | assets/bosses/b4/stun.png | 320×320×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b5_idle | 雙核機甲將軍 待機 | sheet | 第 5 關守衛 | assets/bosses/b5/idle.png | 352×352×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b5_move | 雙核機甲將軍 移動 | sheet | 第 5 關守衛 | assets/bosses/b5/move.png | 352×352×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b5_windup | 雙核機甲將軍 攻擊預備（明確預警） | sheet | 第 5 關守衛 | assets/bosses/b5/windup.png | 352×352×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b5_attack | 雙核機甲將軍 攻擊 | sheet | 第 5 關守衛 | assets/bosses/b5/attack.png | 352×352×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| b5_recover | 雙核機甲將軍 攻擊後破綻 | sheet | 第 5 關守衛 | assets/bosses/b5/recover.png | 352×352×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b5_die | 雙核機甲將軍 被擊敗 | sheet | 第 5 關守衛 | assets/bosses/b5/die.png | 352×352×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b5_stun | 雙核機甲將軍 暈眩、核心外露 | sheet | 第 5 關守衛 | assets/bosses/b5/stun.png | 352×352×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b6_idle | 異次元能量守護者 待機 | sheet | 第 6 關守衛 | assets/bosses/b6/idle.png | 288×288×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b6_move | 異次元能量守護者 移動 | sheet | 第 6 關守衛 | assets/bosses/b6/move.png | 288×288×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b6_windup | 異次元能量守護者 攻擊預備（明確預警） | sheet | 第 6 關守衛 | assets/bosses/b6/windup.png | 288×288×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b6_attack | 異次元能量守護者 攻擊 | sheet | 第 6 關守衛 | assets/bosses/b6/attack.png | 288×288×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| b6_recover | 異次元能量守護者 攻擊後破綻 | sheet | 第 6 關守衛 | assets/bosses/b6/recover.png | 288×288×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b6_die | 異次元能量守護者 被擊敗 | sheet | 第 6 關守衛 | assets/bosses/b6/die.png | 288×288×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b6_stun | 異次元能量守護者 暈眩、核心外露 | sheet | 第 6 關守衛 | assets/bosses/b6/stun.png | 288×288×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b7_idle | 遠古巨型機甲 待機 | sheet | 第 7 關守衛 | assets/bosses/b7/idle.png | 512×512×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b7_move | 遠古巨型機甲 移動 | sheet | 第 7 關守衛 | assets/bosses/b7/move.png | 512×512×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b7_windup | 遠古巨型機甲 攻擊預備（明確預警） | sheet | 第 7 關守衛 | assets/bosses/b7/windup.png | 512×512×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| b7_attack | 遠古巨型機甲 攻擊 | sheet | 第 7 關守衛 | assets/bosses/b7/attack.png | 512×512×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| b7_recover | 遠古巨型機甲 攻擊後破綻 | sheet | 第 7 關守衛 | assets/bosses/b7/recover.png | 512×512×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| b7_die | 遠古巨型機甲 被擊敗 | sheet | 第 7 關守衛 | assets/bosses/b7/die.png | 512×512×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| b7_stun | 遠古巨型機甲 暈眩、核心外露 | sheet | 第 7 關守衛 | assets/bosses/b7/stun.png | 512×512×2 | PNG | 完成 | 無 | 通過 | 是 |  |

## 6. 場景與圖塊（32/32）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| bg_landing_0 | 破碎的降落區 遠景 | bg | 第 1 關 | assets/environments/level01/far.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_landing_1 | 破碎的降落區 中景 | bg | 第 1 關 | assets/environments/level01/mid.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_landing_2 | 破碎的降落區 前景 | bg | 第 1 關 | assets/environments/level01/near.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| tiles_landing | 破碎的降落區 地形圖塊 | tiles | 第 1 關 | assets/tilesets/landing.png | 96×96×16 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_corridor_0 | 鋼鐵防禦走廊 遠景 | bg | 第 2 關 | assets/environments/level02/far.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_corridor_1 | 鋼鐵防禦走廊 中景 | bg | 第 2 關 | assets/environments/level02/mid.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_corridor_2 | 鋼鐵防禦走廊 前景 | bg | 第 2 關 | assets/environments/level02/near.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| tiles_corridor | 鋼鐵防禦走廊 地形圖塊 | tiles | 第 2 關 | assets/tilesets/corridor.png | 96×96×16 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_biolab_0 | 失控的生物研究中心 遠景 | bg | 第 3 關 | assets/environments/level03/far.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_biolab_1 | 失控的生物研究中心 中景 | bg | 第 3 關 | assets/environments/level03/mid.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_biolab_2 | 失控的生物研究中心 前景 | bg | 第 3 關 | assets/environments/level03/near.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| tiles_biolab | 失控的生物研究中心 地形圖塊 | tiles | 第 3 關 | assets/tilesets/biolab.png | 96×96×16 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_reactor_0 | 零重力能源區 遠景 | bg | 第 4 關 | assets/environments/level04/far.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_reactor_1 | 零重力能源區 中景 | bg | 第 4 關 | assets/environments/level04/mid.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_reactor_2 | 零重力能源區 前景 | bg | 第 4 關 | assets/environments/level04/near.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| tiles_reactor | 零重力能源區 地形圖塊 | tiles | 第 4 關 | assets/tilesets/reactor.png | 96×96×16 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_armory_0 | 機甲軍團要塞 遠景 | bg | 第 5 關 | assets/environments/level05/far.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_armory_1 | 機甲軍團要塞 中景 | bg | 第 5 關 | assets/environments/level05/mid.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_armory_2 | 機甲軍團要塞 前景 | bg | 第 5 關 | assets/environments/level05/near.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| tiles_armory | 機甲軍團要塞 地形圖塊 | tiles | 第 5 關 | assets/tilesets/armory.png | 96×96×16 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_dimension_0 | 異次元空間 遠景 | bg | 第 6 關 | assets/environments/level06/far.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_dimension_1 | 異次元空間 中景 | bg | 第 6 關 | assets/environments/level06/mid.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_dimension_2 | 異次元空間 前景 | bg | 第 6 關 | assets/environments/level06/near.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| tiles_dimension | 異次元空間 地形圖塊 | tiles | 第 6 關 | assets/tilesets/dimension.png | 96×96×16 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_temple_0 | 遠古文明核心 遠景 | bg | 第 7 關 | assets/environments/level07/far.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_temple_1 | 遠古文明核心 中景 | bg | 第 7 關 | assets/environments/level07/mid.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_temple_2 | 遠古文明核心 前景 | bg | 第 7 關 | assets/environments/level07/near.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| tiles_temple | 遠古文明核心 地形圖塊 | tiles | 第 7 關 | assets/tilesets/temple.png | 96×96×16 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_sanctum_0 | 最終神殿 遠景 | bg | 第 8 關 | assets/environments/level08/far.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_sanctum_1 | 最終神殿 中景 | bg | 第 8 關 | assets/environments/level08/mid.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| bg_sanctum_2 | 最終神殿 前景 | bg | 第 8 關 | assets/environments/level08/near.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| tiles_sanctum | 最終神殿 地形圖塊 | tiles | 第 8 關 | assets/tilesets/sanctum.png | 96×96×16 | PNG | 完成 | 無 | 通過 | 是 |  |

## 7. 機關、道具與特效（52/52）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| prop_terminal | 全息電腦終端機 | image | 機關與設備 | assets/puzzles/terminal.png | 96×112 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_holo | 全息投影基座 | image | 機關與設備 | assets/puzzles/holo.png | 96×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_chest | 科技寶箱（關閉） | image | 機關與設備 | assets/puzzles/chest.png | 104×80 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_chestOpen | 科技寶箱（開啟） | image | 機關與設備 | assets/puzzles/chestOpen.png | 104×80 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_checkpoint | 檢查點能量柱（未啟動） | image | 機關與設備 | assets/puzzles/checkpoint.png | 96×176 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_checkpointOn | 檢查點能量柱（啟動） | image | 機關與設備 | assets/puzzles/checkpointOn.png | 96×176 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_station | 裝備強化站 | image | 機關與設備 | assets/puzzles/station.png | 192×192 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_console | 謎題控制台（待解） | image | 機關與設備 | assets/puzzles/console.png | 128×144 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_consoleOn | 謎題控制台（完成） | image | 機關與設備 | assets/puzzles/consoleOn.png | 128×144 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_switch | 大型拉桿開關 | image | 機關與設備 | assets/puzzles/switch.png | 80×112 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_switchOn | 大型拉桿開關（已啟動） | image | 機關與設備 | assets/puzzles/switchOn.png | 80×112 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_timer | 限時啟動裝置 | image | 機關與設備 | assets/puzzles/timer.png | 96×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_battery | 可搬運能源電池 | image | 機關與設備 | assets/puzzles/battery.png | 72×88 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_socket | 電池插槽 | image | 機關與設備 | assets/puzzles/socket.png | 112×144 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_socketOn | 電池插槽（已安裝） | image | 機關與設備 | assets/puzzles/socketOn.png | 112×144 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_gravity | 重力切換柱核心 | image | 機關與設備 | assets/puzzles/gravity.png | 112×160 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_phase | 相位切換柱核心 | image | 機關與設備 | assets/puzzles/phase.png | 112×160 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_supply | 補給箱 | image | 道具 | assets/items/supply.png | 80×72 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_camera | 監控鏡頭 | image | 機關與設備 | assets/puzzles/camera.png | 96×80 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_hackturret | 可駭入砲台 | image | 機關與設備 | assets/puzzles/hackturret.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_exit | 關卡出口傳送門 | image | 機關與設備 | assets/puzzles/exit.png | 208×256 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_card | 特殊通行卡 | image | 道具 | assets/items/card.png | 64×56 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_core | 永恆星核 | image | 機關與設備 | assets/puzzles/core.png | 256×256 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_plat | 移動平台 | image | 機關與設備 | assets/puzzles/plat.png | 192×48 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_wreck | 墜毀的晨星號 | image | 機關與設備 | assets/puzzles/wreck.png | 760×340 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_tank | 生物培養槽 | image | 機關與設備 | assets/puzzles/tank.png | 160×288 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_tankBroken | 破裂培養槽 | image | 機關與設備 | assets/puzzles/tankBroken.png | 160×288 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_plant0 | 赤三角發光植物 | image | 機關與設備 | assets/puzzles/plant0.png | 128×176 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_plant1 | 蒼圓發光植物 | image | 機關與設備 | assets/puzzles/plant1.png | 128×176 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_plant2 | 翠方塊發光植物 | image | 機關與設備 | assets/puzzles/plant2.png | 128×176 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_plant4 | 紫星發光植物 | image | 機關與設備 | assets/puzzles/plant4.png | 128×176 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_reactor | 反應爐分流塔 | image | 機關與設備 | assets/puzzles/reactor.png | 320×360 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_prism | 異次元稜鏡 | image | 機關與設備 | assets/puzzles/prism.png | 200×260 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_statue | 先行者守護者雕像 | image | 機關與設備 | assets/puzzles/statue.png | 260×420 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_crystal | 能源晶石 | image | 道具 | assets/items/crystal.png | 36×36 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_hp | 生命恢復裝置 | image | 道具 | assets/items/hp.png | 44×44 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_ep | 能量恢復裝置 | image | 道具 | assets/items/ep.png | 44×44 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_part | 科技材料 | image | 道具 | assets/items/part.png | 44×44 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_drone | 諾瓦的戰鬥無人機 | image | 機關與設備 | assets/puzzles/drone.png | 72×56 | PNG | 完成 | 無 | 通過 | 是 |  |
| prop_trap | 凱洛的電磁陷阱 | image | 機關與設備 | assets/puzzles/trap.png | 96×40 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_bolt | 電漿彈 | image | 戰鬥特效 | assets/effects/bolt.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_rail | 磁軌彈 | image | 戰鬥特效 | assets/effects/rail.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_orb | 追蹤能源彈 | image | 戰鬥特效 | assets/effects/orb.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_pulse | 脈衝彈 | image | 戰鬥特效 | assets/effects/pulse.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_pulsewave | 寬幅脈衝波 | image | 戰鬥特效 | assets/effects/pulsewave.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_slashwave | 劍氣波 | image | 戰鬥特效 | assets/effects/slashwave.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_plasma | 敵方電漿彈 | image | 戰鬥特效 | assets/effects/plasma.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_acid | 腐蝕液彈 | image | 戰鬥特效 | assets/effects/acid.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_missile | 追蹤飛彈 | image | 戰鬥特效 | assets/effects/missile.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_void | 虛空能球 | image | 戰鬥特效 | assets/effects/void.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_glyph | 銘文彈 | image | 戰鬥特效 | assets/effects/glyph.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |
| fx_wave | 地面震波 | image | 戰鬥特效 | assets/effects/wave.png | 96×64 | PNG | 完成 | 無 | 通過 | 是 |  |

## 8. 技能與裝備圖示（41/41）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| icon_rayne_s1 | 技能圖示 重劍斬擊 | image | HUD、角色選擇 | assets/icons/rayne_s1.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_rayne_s2 | 技能圖示 旋風斬 | image | HUD、角色選擇 | assets/icons/rayne_s2.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_rayne_s3 | 技能圖示 能量護盾 | image | HUD、角色選擇 | assets/icons/rayne_s3.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_rayne_s4 | 技能圖示 地面震擊 | image | HUD、角色選擇 | assets/icons/rayne_s4.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_aria_s1 | 技能圖示 雙刃連擊 | image | HUD、角色選擇 | assets/icons/aria_s1.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_aria_s2 | 技能圖示 瞬間突進 | image | HUD、角色選擇 | assets/icons/aria_s2.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_aria_s3 | 技能圖示 空中斬擊 | image | HUD、角色選擇 | assets/icons/aria_s3.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_aria_s4 | 技能圖示 殘影攻擊 | image | HUD、角色選擇 | assets/icons/aria_s4.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_kairo_s1 | 技能圖示 電漿射擊 | image | HUD、角色選擇 | assets/icons/kairo_s1.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_kairo_s2 | 技能圖示 蓄力射擊 | image | HUD、角色選擇 | assets/icons/kairo_s2.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_kairo_s3 | 技能圖示 追蹤能源彈 | image | HUD、角色選擇 | assets/icons/kairo_s3.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_kairo_s4 | 技能圖示 電磁陷阱 | image | HUD、角色選擇 | assets/icons/kairo_s4.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_nova_s1 | 技能圖示 脈衝射擊 | image | HUD、角色選擇 | assets/icons/nova_s1.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_nova_s2 | 技能圖示 部署戰鬥無人機 | image | HUD、角色選擇 | assets/icons/nova_s2.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_nova_s3 | 技能圖示 電磁干擾 | image | HUD、角色選擇 | assets/icons/nova_s3.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| icon_nova_s4 | 技能圖示 緊急能量屏障 | image | HUD、角色選擇 | assets/icons/nova_s4.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_weapon_0 | 普通主要武器 | image | 背包、裝備 | assets/equipment/weapon_0.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_weapon_1 | 進階主要武器 | image | 背包、裝備 | assets/equipment/weapon_1.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_weapon_2 | 稀有主要武器 | image | 背包、裝備 | assets/equipment/weapon_2.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_weapon_3 | 史詩主要武器 | image | 背包、裝備 | assets/equipment/weapon_3.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_weapon_4 | 傳說主要武器 | image | 背包、裝備 | assets/equipment/weapon_4.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_core_0 | 普通能量核心 | image | 背包、裝備 | assets/equipment/core_0.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_core_1 | 進階能量核心 | image | 背包、裝備 | assets/equipment/core_1.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_core_2 | 稀有能量核心 | image | 背包、裝備 | assets/equipment/core_2.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_core_3 | 史詩能量核心 | image | 背包、裝備 | assets/equipment/core_3.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_core_4 | 傳說能量核心 | image | 背包、裝備 | assets/equipment/core_4.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_armor_0 | 普通防禦裝甲 | image | 背包、裝備 | assets/equipment/armor_0.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_armor_1 | 進階防禦裝甲 | image | 背包、裝備 | assets/equipment/armor_1.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_armor_2 | 稀有防禦裝甲 | image | 背包、裝備 | assets/equipment/armor_2.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_armor_3 | 史詩防禦裝甲 | image | 背包、裝備 | assets/equipment/armor_3.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_armor_4 | 傳說防禦裝甲 | image | 背包、裝備 | assets/equipment/armor_4.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_mobility_0 | 普通移動模組 | image | 背包、裝備 | assets/equipment/mobility_0.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_mobility_1 | 進階移動模組 | image | 背包、裝備 | assets/equipment/mobility_1.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_mobility_2 | 稀有移動模組 | image | 背包、裝備 | assets/equipment/mobility_2.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_mobility_3 | 史詩移動模組 | image | 背包、裝備 | assets/equipment/mobility_3.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_mobility_4 | 傳說移動模組 | image | 背包、裝備 | assets/equipment/mobility_4.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_skill_0 | 普通技能模組 | image | 背包、裝備 | assets/equipment/skill_0.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_skill_1 | 進階技能模組 | image | 背包、裝備 | assets/equipment/skill_1.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_skill_2 | 稀有技能模組 | image | 背包、裝備 | assets/equipment/skill_2.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_skill_3 | 史詩技能模組 | image | 背包、裝備 | assets/equipment/skill_3.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |
| item_skill_4 | 傳說技能模組 | image | 背包、裝備 | assets/equipment/skill_4.png | 128×128 | PNG | 完成 | 無 | 通過 | 是 |  |

## 9. 最終魔王奧米伽（25/25）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| omega_idle | 終焉守護者・奧米伽 待機 | sheet | 第 8 關 | assets/bosses/omega/phase1/idle.png | 512×512×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega_move | 終焉守護者・奧米伽 移動 | sheet | 第 8 關 | assets/bosses/omega/phase1/move.png | 512×512×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega_windup | 終焉守護者・奧米伽 攻擊預備（明確預警） | sheet | 第 8 關 | assets/bosses/omega/phase1/windup.png | 512×512×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega_attack | 終焉守護者・奧米伽 攻擊 | sheet | 第 8 關 | assets/bosses/omega/phase1/attack.png | 512×512×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega_recover | 終焉守護者・奧米伽 攻擊後破綻 | sheet | 第 8 關 | assets/bosses/omega/phase1/recover.png | 512×512×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega_die | 終焉守護者・奧米伽 單膝跪下、紅光轉金 | sheet | 第 8 關 | assets/bosses/omega/phase1/die.png | 512×512×8 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega_stun | 終焉守護者・奧米伽 暈眩、核心外露 | sheet | 第 8 關 | assets/bosses/omega/phase1/stun.png | 512×512×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega_intro | 終焉守護者・奧米伽 自跪姿甦醒登場 | sheet | 第 8 關 | assets/bosses/omega/phase1/intro.png | 512×512×8 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega_phase | 終焉守護者・奧米伽 階段轉換：裝甲解除、能量爆發 | sheet | 第 8 關 | assets/bosses/omega/phase1/phase.png | 512×512×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega2_idle | 終焉守護者・奧米伽 高速型態 待機 | sheet | 第 8 關 | assets/bosses/omega/phase2/idle.png | 512×512×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega2_move | 終焉守護者・奧米伽 高速型態 移動 | sheet | 第 8 關 | assets/bosses/omega/phase2/move.png | 512×512×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega2_windup | 終焉守護者・奧米伽 高速型態 攻擊預備（明確預警） | sheet | 第 8 關 | assets/bosses/omega/phase2/windup.png | 512×512×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega2_attack | 終焉守護者・奧米伽 高速型態 攻擊 | sheet | 第 8 關 | assets/bosses/omega/phase2/attack.png | 512×512×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega2_recover | 終焉守護者・奧米伽 高速型態 攻擊後破綻 | sheet | 第 8 關 | assets/bosses/omega/phase2/recover.png | 512×512×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega2_die | 終焉守護者・奧米伽 高速型態 單膝跪下、紅光轉金 | sheet | 第 8 關 | assets/bosses/omega/phase2/die.png | 512×512×8 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega2_stun | 終焉守護者・奧米伽 高速型態 暈眩、核心外露 | sheet | 第 8 關 | assets/bosses/omega/phase2/stun.png | 512×512×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega2_phase | 終焉守護者・奧米伽 高速型態 階段轉換：裝甲解除、能量爆發 | sheet | 第 8 關 | assets/bosses/omega/phase2/phase.png | 512×512×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega3_idle | 終焉守護者・奧米伽 星核型態 待機 | sheet | 第 8 關 | assets/bosses/omega/phase3/idle.png | 512×512×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega3_move | 終焉守護者・奧米伽 星核型態 移動 | sheet | 第 8 關 | assets/bosses/omega/phase3/move.png | 512×512×6 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega3_windup | 終焉守護者・奧米伽 星核型態 攻擊預備（明確預警） | sheet | 第 8 關 | assets/bosses/omega/phase3/windup.png | 512×512×4 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega3_attack | 終焉守護者・奧米伽 星核型態 攻擊 | sheet | 第 8 關 | assets/bosses/omega/phase3/attack.png | 512×512×5 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega3_recover | 終焉守護者・奧米伽 星核型態 攻擊後破綻 | sheet | 第 8 關 | assets/bosses/omega/phase3/recover.png | 512×512×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega3_die | 終焉守護者・奧米伽 星核型態 單膝跪下、紅光轉金 | sheet | 第 8 關 | assets/bosses/omega/phase3/die.png | 512×512×8 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega3_stun | 終焉守護者・奧米伽 星核型態 暈眩、核心外露 | sheet | 第 8 關 | assets/bosses/omega/phase3/stun.png | 512×512×2 | PNG | 完成 | 無 | 通過 | 是 |  |
| omega3_phase | 終焉守護者・奧米伽 星核型態 階段轉換：裝甲解除、能量爆發 | sheet | 第 8 關 | assets/bosses/omega/phase3/phase.png | 512×512×6 | PNG | 完成 | 無 | 通過 | 是 |  |

## 10. Logo、封面、過場與結局（14/14）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| logo | 遊戲 Logo | image | 主選單 | assets/branding/logo.png | 1200×420 | PNG | 完成 | 無 | 通過 | 是 |  |
| cover | 遊戲封面 | image | 主選單背景、README | assets/branding/cover.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_op1 | 劇情插圖 op1 | image | 過場動畫 | assets/cutscenes/op1.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_op2 | 劇情插圖 op2 | image | 過場動畫 | assets/cutscenes/op2.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_op3 | 劇情插圖 op3 | image | 過場動畫 | assets/cutscenes/op3.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_op4 | 劇情插圖 op4 | image | 過場動畫 | assets/cutscenes/op4.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_op5 | 劇情插圖 op5 | image | 過場動畫 | assets/cutscenes/op5.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_mid1 | 劇情插圖 mid1 | image | 過場動畫 | assets/cutscenes/mid1.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_mid2 | 劇情插圖 mid2 | image | 過場動畫 | assets/cutscenes/mid2.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_end1 | 劇情插圖 end1 | image | 結局 | assets/ending/end1.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_end2 | 劇情插圖 end2 | image | 結局 | assets/ending/end2.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_end3 | 劇情插圖 end3 | image | 結局 | assets/ending/end3.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_end4 | 劇情插圖 end4 | image | 結局 | assets/ending/end4.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |
| scene_end5 | 劇情插圖 end5 | image | 結局 | assets/ending/end5.png | 1920×1080 | PNG | 完成 | 無 | 通過 | 是 |  |

## 11. 特效：共用（0/24）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| fx_impact | 命中火花 | vfx | 一般命中（ImpactEffects.impact） | assets/vfx/common/impact.png | 192×192×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_impact_heavy | 重擊衝擊 | vfx | 重擊、蓄力命中 | assets/vfx/common/impact_heavy.png | 256×256×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_impact_critical | 暴擊命中 | vfx | 暴擊 | assets/vfx/common/impact_critical.png | 256×256×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_impact_weakpoint | 弱點命中 | vfx | 命中弱點、核心外露 | assets/vfx/common/impact_weakpoint.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_impact_metal | 金屬命中 | vfx | 命中機械敵人 | assets/vfx/common/impact_metal.png | 192×192×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_impact_organic | 生物命中 | vfx | 命中外星生物 | assets/vfx/common/impact_organic.png | 192×192×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_impact_shield | 能量盾命中 | vfx | 命中力場、格擋 | assets/vfx/common/impact_shield.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_guardbreak | 破防碎裂 | vfx | 敵人架勢崩潰、護盾破裂 | assets/vfx/common/guardbreak.png | 384×384×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_parry | 完美防禦 | vfx | 完美防禦成功 | assets/vfx/common/parry.png | 256×256×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_perfect_dodge | 完美閃避 | vfx | 完美閃避 | assets/vfx/common/perfect_dodge.png | 256×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_block | 格擋火花 | vfx | 一般防禦 | assets/vfx/common/block.png | 128×128×4 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_spark_sheet | 火花粒子組 | vfx | 粒子：火花（VfxRenderer.particles） | assets/vfx/common/spark_sheet.png | 64×64×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_energy_fragments | 能量碎片粒子組 | vfx | 粒子：能量碎片 | assets/vfx/common/energy_fragments.png | 64×64×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_metal_debris | 金屬碎片粒子組 | vfx | 粒子：裝甲碎片 | assets/vfx/common/metal_debris.png | 64×64×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_dust_land | 落地揚塵 | vfx | 落地、重擊落點 | assets/vfx/common/dust_land.png | 256×128×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_dust_run | 奔跑揚塵 | vfx | 奔跑腳步 | assets/vfx/common/dust_run.png | 96×64×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_smoke | 煙霧 | vfx | 粒子：煙霧、槍口餘煙 | assets/vfx/common/smoke.png | 128×128×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_explosion_small | 小型爆炸 | vfx | 一般敵人擊破 | assets/vfx/common/explosion_small.png | 256×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_explosion_large | 大型爆炸 | vfx | 大型敵人、守衛瓦解 | assets/vfx/common/explosion_large.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_shockwave | 衝擊波 | vfx | 落地、重擊、能量釋放 | assets/vfx/common/shockwave.png | 384×384×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_charge_common | 共用蓄力 | vfx | 敵人攻擊前搖 | assets/vfx/common/charge_common.png | 192×192×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_heal | 恢復 | vfx | 生命恢復 | assets/vfx/common/heal.png | 256×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_levelup | 等級提升 | vfx | 升級、稀有獎勵 | assets/vfx/common/levelup.png | 384×384×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_energy_absorb | 能量吸收 | vfx | 拾取道具、謎題完成 | assets/vfx/common/energy_absorb.png | 128×128×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |

## 12. 特效：雷恩（0/14）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| fx_slash_rayne | 巨劍斬擊・下劈 | vfx | 普攻第一段、空中攻擊 | assets/vfx/rayne/slash_rayne.png | 384×384×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_slash_reverse | 巨劍斬擊・反撩 | vfx | 普攻第二段 | assets/vfx/rayne/rayne_slash_reverse.png | 384×384×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_finisher | 連擊終結斬 | vfx | 普攻第三段 | assets/vfx/rayne/rayne_finisher.png | 384×384×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_heavy | 重斬 | vfx | 重攻擊 | assets/vfx/rayne/rayne_heavy.png | 384×384×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_charge | 巨劍蓄力 | vfx | 重擊與技能前搖、蓄力 | assets/vfx/rayne/rayne_charge.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_charged_release | 白熱斬 | vfx | 蓄力攻擊 | assets/vfx/rayne/rayne_charged_release.png | 512×512×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_skill1 | 重劍斬擊 | vfx | 技能一 重劍斬擊 | assets/vfx/rayne/rayne_skill1.png | 512×512×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_spin_front | 旋風斬・前層 | vfx | 技能二 旋風斬（角色前方） | assets/vfx/rayne/rayne_spin_front.png | 512×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_spin_back | 旋風斬・後層 | vfx | 技能二 旋風斬（角色後方） | assets/vfx/rayne/rayne_spin_back.png | 512×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_shield | 守衛護盾 | vfx | 技能三 能量護盾（持續） | assets/vfx/rayne/rayne_shield.png | 256×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_shield_break | 護盾破碎 | vfx | 護盾耗盡 | assets/vfx/rayne/rayne_shield_break.png | 384×384×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_quake | 地面震擊 | vfx | 技能四 地面震擊 | assets/vfx/rayne/rayne_quake.png | 512×256×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_ground_crack | 地裂殘留 | vfx | 重擊、震擊後的地面 | assets/vfx/rayne/rayne_ground_crack.png | 512×128×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_rayne_embers | 熔金餘燼 | vfx | 重擊收尾 | assets/vfx/rayne/rayne_embers.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |

## 13. 特效：艾莉亞（0/12）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| fx_slash_aria | 雙刃斬・右刀 | vfx | 普攻第一、三段、空中攻擊 | assets/vfx/aria/slash_aria.png | 256×256×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_slash_reverse | 雙刃斬・左刀反挑 | vfx | 普攻第二段 | assets/vfx/aria/aria_slash_reverse.png | 256×256×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_cross | 交叉終結斬 | vfx | 普攻終結、六連終結、蓄力 | assets/vfx/aria/aria_cross.png | 384×384×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_heavy | 雙刃重擊 | vfx | 重攻擊 | assets/vfx/aria/aria_heavy.png | 384×384×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_charge | 雙刃蓄力 | vfx | 重擊前搖、蓄力 | assets/vfx/aria/aria_charge.png | 128×128×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_flurry | 六連斬刀光 | vfx | 技能一 雙刃連擊（程式逐刀旋轉與縮放） | assets/vfx/aria/aria_flurry.png | 256×256×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_blink_start | 閃現起點 | vfx | 技能二 高速突進起點 | assets/vfx/aria/aria_blink_start.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_blink_trail | 閃現路徑 | vfx | 技能二 高速突進路徑（依實際距離拉伸） | assets/vfx/aria/aria_blink_trail.png | 512×128×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_blink_end | 閃現終點 | vfx | 技能二 高速突進終點 | assets/vfx/aria/aria_blink_end.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_rise | 螺旋升空斬 | vfx | 技能三 空中斬擊 | assets/vfx/aria/aria_rise.png | 384×384×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_echo | 殘影啟動 | vfx | 技能四 殘影模式 | assets/vfx/aria/aria_echo.png | 256×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_aria_echo_hit | 殘影追斬 | vfx | 殘影追加傷害、雙刃命中痕 | assets/vfx/aria/aria_echo_hit.png | 256×96×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |

## 14. 特效：凱洛（0/11）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| fx_muzzle | 電漿槍口火光 | vfx | 普攻、技能一 電漿射擊 | assets/vfx/kairo/muzzle.png | 192×128×4 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_muzzle_heavy | 重型槍口火光 | vfx | 重攻擊 | assets/vfx/kairo/kairo_muzzle_heavy.png | 256×192×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_tracer | 曳光彈 | vfx | 普攻與技能一的子彈 | assets/vfx/kairo/kairo_tracer.png | 128×64×4 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_charge | 磁軌充能 | vfx | 技能二前搖、重擊、蓄力 | assets/vfx/kairo/kairo_charge.png | 192×192×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_rail_release | 磁軌釋放 | vfx | 技能二 蓄力射擊、蓄力攻擊 | assets/vfx/kairo/kairo_rail_release.png | 384×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_rail_trail | 電離尾跡 | vfx | 磁軌彈殘留軌跡（依長度拉伸） | assets/vfx/kairo/kairo_rail_trail.png | 512×96×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_rail_impact | 磁軌貫穿 | vfx | 槍擊命中 | assets/vfx/kairo/kairo_rail_impact.png | 384×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_orb_trail | 追蹤彈尾跡 | vfx | 技能三 追蹤能源彈尾跡 | assets/vfx/kairo/kairo_orb_trail.png | 128×64×4 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_orb_explosion | 能源彈爆裂 | vfx | 技能三 命中 | assets/vfx/kairo/kairo_orb_explosion.png | 256×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_trap_activate | 陷阱觸發 | vfx | 技能四 電磁陷阱 | assets/vfx/kairo/kairo_trap_activate.png | 256×128×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_kairo_trap_arc | 電磁電弧 | vfx | 技能四 觸發、電弧 | assets/vfx/kairo/kairo_trap_arc.png | 384×384×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |

## 15. 特效：諾瓦（0/12）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| fx_nova_muzzle | 脈衝槍口 | vfx | 普攻、重攻擊 | assets/vfx/nova/nova_muzzle.png | 192×128×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_pulse_trail | 脈衝尾跡 | vfx | 脈衝彈尾跡 | assets/vfx/nova/nova_pulse_trail.png | 128×64×4 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_charge | 電路充能 | vfx | 蓄力、技能前搖 | assets/vfx/nova/nova_charge.png | 192×192×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_orb | 蓄力脈衝球 | vfx | 蓄力攻擊的投射物 | assets/vfx/nova/nova_orb.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_wave | 脈衝波 | vfx | 技能一 脈衝射擊 | assets/vfx/nova/nova_wave.png | 384×384×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_drone_deploy | 無人機展開 | vfx | 技能二 維修無人機 | assets/vfx/nova/nova_drone_deploy.png | 192×192×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_drone_fire | 無人機射擊 | vfx | 無人機攻擊 | assets/vfx/nova/nova_drone_fire.png | 96×64×4 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_emp | 電磁脈衝場 | vfx | 技能三 電磁干擾（判定為 640×420 矩形） | assets/vfx/nova/nova_emp.png | 640×420×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_emp_arc | 訊號電弧 | vfx | 技能三、蓄力 | assets/vfx/nova/nova_emp_arc.png | 384×384×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_barrier | 防禦屏障 | vfx | 技能四 防禦屏障（持續） | assets/vfx/nova/nova_barrier.png | 256×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_barrier_break | 屏障崩解 | vfx | 屏障耗盡 | assets/vfx/nova/nova_barrier_break.png | 384×384×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_nova_glitch | 訊號故障 | vfx | 脈衝命中 | assets/vfx/nova/nova_glitch.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |

## 16. 特效：敵人與守衛共用（0/20）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| fx_enemy_claw | 敵方爪擊 | vfx | 生物近戰 | assets/vfx/enemies/enemy_claw.png | 256×256×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_slash | 敵方斬擊 | vfx | 機甲近戰 | assets/vfx/enemies/enemy_slash.png | 256×256×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_charge | 衝撞氣流 | vfx | 衝鋒 | assets/vfx/enemies/enemy_charge.png | 384×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_muzzle | 敵方槍口 | vfx | 敵方射擊 | assets/vfx/enemies/enemy_muzzle.png | 192×128×4 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_missile_smoke | 飛彈煙跡 | vfx | 飛彈 | assets/vfx/enemies/enemy_missile_smoke.png | 128×128×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_acid_impact | 酸液濺射 | vfx | 腐蝕液落點 | assets/vfx/enemies/enemy_acid_impact.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_void_impact | 虛空爆裂 | vfx | 虛空能球命中 | assets/vfx/enemies/enemy_void_impact.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_laser_start | 雷射發射端 | vfx | 光束起點 | assets/vfx/enemies/enemy_laser_start.png | 192×192×4 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_laser_body | 雷射主體 | vfx | 光束（左右可無縫拼接、依寬度縮放） | assets/vfx/enemies/enemy_laser_body.png | 256×64×4 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_laser_end | 雷射落點 | vfx | 光束落點 | assets/vfx/enemies/enemy_laser_end.png | 192×192×5 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_column | 能量柱 | vfx | 落雷、能量柱 | assets/vfx/enemies/enemy_column.png | 192×512×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_teleport | 瞬移 | vfx | 瞬移、召喚 | assets/vfx/enemies/enemy_teleport.png | 256×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_cloak | 隱形 | vfx | 隱匿機甲進入隱形 | assets/vfx/enemies/enemy_cloak.png | 256×256×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_reveal | 現形 | vfx | 隱匿機甲現形 | assets/vfx/enemies/enemy_reveal.png | 256×256×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_explosion | 敵方自爆 | vfx | 爆裂、自爆攻擊 | assets/vfx/enemies/enemy_explosion.png | 384×384×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_shield | 敵方力場 | vfx | 力場節點、護盾 | assets/vfx/enemies/enemy_shield.png | 256×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_enemy_stun | 暈眩短路 | vfx | 暈眩、裝甲失效 | assets/vfx/enemies/enemy_stun.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_boss_core_break | 核心破裂 | vfx | 守衛弱點擊破 | assets/vfx/enemies/boss_core_break.png | 384×384×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_boss_phase | 階段轉換 | vfx | 守衛階段轉換（無專屬圖時使用） | assets/vfx/enemies/boss_phase.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_boss_death | 守衛瓦解 | vfx | 守衛死亡（無專屬圖時使用） | assets/vfx/enemies/boss_death.png | 512×512×12 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |

## 17. 特效：各守衛專屬（0/42）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| fx_b1_ram | 巨型爬行獸・熔殼衝撞 | vfx | 巨型爬行獸招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b1_ram.png | 384×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b1_spit | 巨型爬行獸・燃料噴吐 | vfx | 巨型爬行獸招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b1_spit.png | 256×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b1_weak | 巨型爬行獸・弱點外露 | vfx | 巨型爬行獸核心外露（VfxRenderer.boss） | assets/vfx/bosses/b1_weak.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b1_phase | 巨型爬行獸・階段轉換 | vfx | 巨型爬行獸階段轉換 | assets/vfx/bosses/b1_phase.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b1_death | 巨型爬行獸・瓦解 | vfx | 巨型爬行獸死亡演出 | assets/vfx/bosses/b1_death.png | 512×512×12 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b2_thrust | 鋼鐵機甲隊長・突刺 | vfx | 鋼鐵機甲隊長招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b2_thrust.png | 512×128×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b2_crush | 鋼鐵機甲隊長・盾擊 | vfx | 鋼鐵機甲隊長招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b2_crush.png | 384×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b2_weak | 鋼鐵機甲隊長・弱點外露 | vfx | 鋼鐵機甲隊長核心外露（VfxRenderer.boss） | assets/vfx/bosses/b2_weak.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b2_phase | 鋼鐵機甲隊長・階段轉換 | vfx | 鋼鐵機甲隊長階段轉換 | assets/vfx/bosses/b2_phase.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b2_death | 鋼鐵機甲隊長・瓦解 | vfx | 鋼鐵機甲隊長死亡演出 | assets/vfx/bosses/b2_death.png | 512×512×12 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b3_slam | 變異裝甲巨獸・巨臂重砸 | vfx | 變異裝甲巨獸招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b3_slam.png | 512×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b3_spore | 變異裝甲巨獸・孢子爆散 | vfx | 變異裝甲巨獸招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b3_spore.png | 384×384×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b3_weak | 變異裝甲巨獸・弱點外露 | vfx | 變異裝甲巨獸核心外露（VfxRenderer.boss） | assets/vfx/bosses/b3_weak.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b3_phase | 變異裝甲巨獸・階段轉換 | vfx | 變異裝甲巨獸階段轉換 | assets/vfx/bosses/b3_phase.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b3_death | 變異裝甲巨獸・瓦解 | vfx | 變異裝甲巨獸死亡演出 | assets/vfx/bosses/b3_death.png | 512×512×12 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b4_dive | 零重力戰鬥機甲・離子俯衝 | vfx | 零重力戰鬥機甲招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b4_dive.png | 384×384×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b4_burst | 零重力戰鬥機甲・反應爐脈衝 | vfx | 零重力戰鬥機甲招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b4_burst.png | 512×512×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b4_weak | 零重力戰鬥機甲・弱點外露 | vfx | 零重力戰鬥機甲核心外露（VfxRenderer.boss） | assets/vfx/bosses/b4_weak.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b4_phase | 零重力戰鬥機甲・階段轉換 | vfx | 零重力戰鬥機甲階段轉換 | assets/vfx/bosses/b4_phase.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b4_death | 零重力戰鬥機甲・瓦解 | vfx | 零重力戰鬥機甲死亡演出 | assets/vfx/bosses/b4_death.png | 512×512×12 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b5_rush | 雙核機甲將軍・重甲突進 | vfx | 雙核機甲將軍招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b5_rush.png | 512×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b5_quake | 雙核機甲將軍・熔爐震擊 | vfx | 雙核機甲將軍招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b5_quake.png | 512×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b5_weak | 雙核機甲將軍・弱點外露 | vfx | 雙核機甲將軍核心外露（VfxRenderer.boss） | assets/vfx/bosses/b5_weak.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b5_phase | 雙核機甲將軍・階段轉換 | vfx | 雙核機甲將軍階段轉換 | assets/vfx/bosses/b5_phase.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b5_death | 雙核機甲將軍・瓦解 | vfx | 雙核機甲將軍死亡演出 | assets/vfx/bosses/b5_death.png | 512×512×12 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b6_rift | 異次元守護者・空間裂縫 | vfx | 異次元守護者招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b6_rift.png | 384×384×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b6_collapse | 異次元守護者・維度坍縮 | vfx | 異次元守護者招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b6_collapse.png | 512×512×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b6_weak | 異次元守護者・弱點外露 | vfx | 異次元守護者核心外露（VfxRenderer.boss） | assets/vfx/bosses/b6_weak.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b6_phase | 異次元守護者・階段轉換 | vfx | 異次元守護者階段轉換 | assets/vfx/bosses/b6_phase.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b6_death | 異次元守護者・瓦解 | vfx | 異次元守護者死亡演出 | assets/vfx/bosses/b6_death.png | 512×512×12 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b7_slam | 遠古星核守衛・石拳震地 | vfx | 遠古星核守衛招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b7_slam.png | 512×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b7_glyph | 遠古星核守衛・銘文展開 | vfx | 遠古星核守衛招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/b7_glyph.png | 384×384×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b7_weak | 遠古星核守衛・弱點外露 | vfx | 遠古星核守衛核心外露（VfxRenderer.boss） | assets/vfx/bosses/b7_weak.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b7_phase | 遠古星核守衛・階段轉換 | vfx | 遠古星核守衛階段轉換 | assets/vfx/bosses/b7_phase.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_b7_death | 遠古星核守衛・瓦解 | vfx | 遠古星核守衛死亡演出 | assets/vfx/bosses/b7_death.png | 512×512×12 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_omega_slash | 最終守護者奧米伽・終焉斬 | vfx | 最終守護者奧米伽招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/omega_slash.png | 512×512×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_omega_quake | 最終守護者奧米伽・神殿震擊 | vfx | 最終守護者奧米伽招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/omega_quake.png | 512×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_omega_rush | 最終守護者奧米伽・星軌突進 | vfx | 最終守護者奧米伽招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/omega_rush.png | 512×256×7 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_omega_rift | 最終守護者奧米伽・星核失控 | vfx | 最終守護者奧米伽招式（data/vfx/bosses.ts sig） | assets/vfx/bosses/omega_rift.png | 512×512×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_omega_weak | 最終守護者奧米伽・弱點外露 | vfx | 最終守護者奧米伽核心外露（VfxRenderer.boss） | assets/vfx/bosses/omega_weak.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_omega_phase | 最終守護者奧米伽・階段轉換 | vfx | 最終守護者奧米伽階段轉換 | assets/vfx/bosses/omega_phase.png | 512×512×10 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_omega_death | 最終守護者奧米伽・瓦解 | vfx | 最終守護者奧米伽死亡演出 | assets/vfx/bosses/omega_death.png | 512×512×12 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |

## 18. 場景、劇情與介面補充（第二階段）（0/50）

| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| fx_env_fire | 場景餘火 | vfx | 第 1、5 關場景火焰 | assets/vfx/env/env_fire.png | 128×192×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_env_steam | 管線蒸氣 | vfx | 第 2、5 關 | assets/vfx/env/env_steam.png | 128×256×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_env_cable | 斷裂電纜 | vfx | 第 2、4、8 關 | assets/vfx/env/env_cable.png | 128×128×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_env_spore | 孢子群 | vfx | 第 3 關 | assets/vfx/env/env_spore.png | 192×192×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_env_mist | 低溫霧 | vfx | 第 3、4 關 | assets/vfx/env/env_mist.png | 256×128×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_env_weld | 焊接火花 | vfx | 第 5 關 | assets/vfx/env/env_weld.png | 192×192×6 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_env_glyph | 漂浮銘文 | vfx | 第 6、7 關 | assets/vfx/env/env_glyph.png | 128×192×8 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| fx_contact_shadow | 接地陰影 | vfx | 角色與敵人腳下 | assets/vfx/env/contact_shadow.png | 256×64×1 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_op5_aria | 劇情插圖 墜落甦醒（艾莉亞） | image | 過場動畫：選用艾莉亞時的開場第五幕 | assets/cutscenes/op5_aria.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_end2_aria | 劇情插圖 星核共鳴（艾莉亞） | image | 結局：選用艾莉亞時的第二幕 | assets/ending/end2_aria.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_op5_kairo | 劇情插圖 墜落甦醒（凱洛） | image | 過場動畫：選用凱洛時的開場第五幕 | assets/cutscenes/op5_kairo.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_end2_kairo | 劇情插圖 星核共鳴（凱洛） | image | 結局：選用凱洛時的第二幕 | assets/ending/end2_kairo.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_op5_nova | 劇情插圖 墜落甦醒（諾瓦） | image | 過場動畫：選用諾瓦時的開場第五幕 | assets/cutscenes/op5_nova.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_end2_nova | 劇情插圖 星核共鳴（諾瓦） | image | 結局：選用諾瓦時的第二幕 | assets/ending/end2_nova.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_ep_rayne | 後日談插圖（雷恩） | image | 結局：雷恩的後日談 | assets/ending/ep_rayne.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_ep_aria | 後日談插圖（艾莉亞） | image | 結局：艾莉亞的後日談 | assets/ending/ep_aria.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_ep_kairo | 後日談插圖（凱洛） | image | 結局：凱洛的後日談 | assets/ending/ep_kairo.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_ep_nova | 後日談插圖（諾瓦） | image | 結局：諾瓦的後日談 | assets/ending/ep_nova.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| scene_truth | 劇情插圖 守護者的真相 | image | 真結局線：奧米伽的胸甲 | assets/cutscenes/truth.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| bg_landing_3 | 破碎的降落區 前景剪影 | bg | 第 1 關最前景（戰鬥時自動淡出） | assets/environments/level01/fore.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| tilesx_landing | 破碎的降落區 地形變體 | tiles | 第 1 關地形（GameScene.paint） | assets/tilesets/landing_x.png | 96×96×16 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| bg_corridor_3 | 鋼鐵防禦走廊 前景剪影 | bg | 第 2 關最前景（戰鬥時自動淡出） | assets/environments/level02/fore.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| tilesx_corridor | 鋼鐵防禦走廊 地形變體 | tiles | 第 2 關地形（GameScene.paint） | assets/tilesets/corridor_x.png | 96×96×16 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| bg_biolab_3 | 失控的生物研究中心 前景剪影 | bg | 第 3 關最前景（戰鬥時自動淡出） | assets/environments/level03/fore.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| tilesx_biolab | 失控的生物研究中心 地形變體 | tiles | 第 3 關地形（GameScene.paint） | assets/tilesets/biolab_x.png | 96×96×16 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| bg_reactor_3 | 零重力能源區 前景剪影 | bg | 第 4 關最前景（戰鬥時自動淡出） | assets/environments/level04/fore.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| tilesx_reactor | 零重力能源區 地形變體 | tiles | 第 4 關地形（GameScene.paint） | assets/tilesets/reactor_x.png | 96×96×16 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| bg_armory_3 | 機甲軍團要塞 前景剪影 | bg | 第 5 關最前景（戰鬥時自動淡出） | assets/environments/level05/fore.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| tilesx_armory | 機甲軍團要塞 地形變體 | tiles | 第 5 關地形（GameScene.paint） | assets/tilesets/armory_x.png | 96×96×16 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| bg_dimension_3 | 異次元空間 前景剪影 | bg | 第 6 關最前景（戰鬥時自動淡出） | assets/environments/level06/fore.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| tilesx_dimension | 異次元空間 地形變體 | tiles | 第 6 關地形（GameScene.paint） | assets/tilesets/dimension_x.png | 96×96×16 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| bg_temple_3 | 遠古文明核心 前景剪影 | bg | 第 7 關最前景（戰鬥時自動淡出） | assets/environments/level07/fore.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| tilesx_temple | 遠古文明核心 地形變體 | tiles | 第 7 關地形（GameScene.paint） | assets/tilesets/temple_x.png | 96×96×16 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| bg_sanctum_3 | 最終神殿 前景剪影 | bg | 第 8 關最前景（戰鬥時自動淡出） | assets/environments/level08/fore.png | 1920×1080 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| tilesx_sanctum | 最終神殿 地形變體 | tiles | 第 8 關地形（GameScene.paint） | assets/tilesets/sanctum_x.png | 96×96×16 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| prop_beacon | 失聯訊標 | image | 機關與設備 | assets/puzzles/beacon.png | 96×128 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_pin_cp | 地圖圖示・檢查點 | image | 小地圖與全地圖 | assets/ui/pin_cp.png | 64×64 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_pin_station | 地圖圖示・強化站 | image | 小地圖與全地圖 | assets/ui/pin_station.png | 64×64 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_pin_chest | 地圖圖示・寶箱 | image | 小地圖與全地圖 | assets/ui/pin_chest.png | 64×64 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_pin_puzzle | 地圖圖示・謎題 | image | 小地圖與全地圖 | assets/ui/pin_puzzle.png | 64×64 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_pin_exit | 地圖圖示・出口 | image | 小地圖與全地圖 | assets/ui/pin_exit.png | 64×64 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_pin_boss | 地圖圖示・守衛 | image | 小地圖與全地圖 | assets/ui/pin_boss.png | 64×64 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_pin_beacon | 地圖圖示・訊標 | image | 小地圖與全地圖 | assets/ui/pin_beacon.png | 64×64 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_pin_secret | 地圖圖示・隱藏 | image | 小地圖與全地圖 | assets/ui/pin_secret.png | 64×64 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_pin_player | 地圖圖示・玩家 | image | 小地圖與全地圖 | assets/ui/pin_player.png | 64×64 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_it_heal | 道具圖示・生命恢復裝置 | image | HUD 道具列、背包與強化費用（ui/dom.ts 的 item） | assets/ui/it_heal.png | 96×96 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_it_cell | 道具圖示・能量恢復裝置 | image | HUD 道具列、背包與強化費用（ui/dom.ts 的 item） | assets/ui/it_cell.png | 96×96 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_it_shield | 道具圖示・緊急護盾 | image | HUD 道具列、背包與強化費用（ui/dom.ts 的 item） | assets/ui/it_shield.png | 96×96 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_it_crystal | 道具圖示・能源晶石 | image | HUD 道具列、背包與強化費用（ui/dom.ts 的 item） | assets/ui/it_crystal.png | 96×96 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
| ui_it_part | 道具圖示・科技材料 | image | HUD 道具列、背包與強化費用（ui/dom.ts 的 item） | assets/ui/it_part.png | 96×96 | PNG | pending（使用備援） | 無 | 未通過 | 否（佔位） | 待 Codex 產圖 |
