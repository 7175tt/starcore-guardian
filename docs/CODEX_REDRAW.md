# Codex 重畫指令（凱洛 7 張特效）

前一批 27 張已完成驗收。把下面整段貼給 Codex：

```text
專案：星核孤衛（starcore-guardian），分支 claude/funny-mendel-59d01l。
任務：重畫凱洛的 7 張特效圖，全部改為冰藍色。它們已標為「需重畫」。

1. 先更新專案：
   git checkout claude/funny-mendel-59d01l
   git pull
   npm install

2. 執行下列指令。它會自動帶入規格、參考圖與重畫原因：
   npm run art -- gen --only "^fx_(muzzle|orb|kairo_)"
   開頭應顯示「待產製 7 項」。數量不同就先停下來告訴我。
   中斷或額度用完時，之後重跑同一行即可續畫，畫好的不會重來。

3. 七張圖與重點：
   - fx_muzzle 槍口火光：由左緣向右，右端自然收尖。
   - fx_kairo_muzzle_heavy 重型槍口火光：三叉主舌向右收尖，右側不得被切平。
   - fx_kairo_tracer 曳光彈：四格彈體大小一致、同一高度、垂直置中，只有尾絲變化。
   - fx_kairo_charge 磁軌充能：電弧與光絲吸入中心，八格中心點固定。
   - fx_kairo_orb_explosion 能源彈爆裂：前 3 格內縮，第 4 格爆開最亮。
   - fx_kairo_trap_activate 陷阱觸發：貼地的冰藍掃描圈與電極，不要金黃色面板。
   - fx_orb 追蹤能源彈：單張圖，冰藍電漿球，朝右，左側帶短尾焰。

4. 共同要求：
   - 冰藍與白為主，核心白亮，帶細電弧與電離絲。
   - 不得有橙色、黃色、紅色、紫色或火焰，碎片與火星也一樣。
   - 色調與畫風對齊 assets/vfx/kairo 裡的 kairo_rail_release.png 與 kairo_orb_trail.png。
   - 有方向的特效一律朝右，每格四周留 6% 以上空白，不得碰到格線或混入隔壁影格。

5. 每張都要打開成品用眼睛確認第 3、4 點。fx_orb 在 assets/effects，其餘在 assets/vfx/kairo。
   通過的逐張驗收：npm run art -- accept "資源ID"
   不合格的退回並寫明原因，再重跑第 2 步：
   npm run art -- reject 資源ID "具體原因"
   工具會自動檢查主色，顯示 ✗ 的不可硬驗收。fx_orb 沒有自動檢查，請特別仔細看。

6. 全部完成後：
   npm run art -- status
   npm test
   git add assets src/art/fit.json docs/art/codex-log.jsonl docs/CODEX_ART_REQUESTS.md ASSET_MANIFEST.md
   git commit -m "重畫凱洛 7 張特效，統一為冰藍色"
   git push

禁止事項：
- 必須用圖像生成工具實際繪製，不得用程式、SVG、Canvas 拼湊，也不得把舊圖直接調色充數。
- 不得改動這 7 張以外的圖，不得改資源 ID、路徑、尺寸、格數。
- 不得修改 src 的程式碼、測試或檢查門檻，不得 force push。
- 沒畫完或沒通過的請如實列出，不要標成完成。
```
