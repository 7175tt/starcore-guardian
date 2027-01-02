# Codex 重畫指令（27 張特效）

把下面整段貼給 Codex：

```text
專案：星核孤衛（starcore-guardian），分支 claude/funny-mendel-59d01l。
任務：重畫 27 張已標為「需重畫」的特效圖。艾莉亞 12 張、諾瓦 12 張、凱洛 3 張。

1. 先更新專案：
   git checkout claude/funny-mendel-59d01l
   git pull
   npm install

2. 執行下列指令。它只會挑出這 27 張，並自動帶入規格、參考圖與重畫原因：
   npm run art -- gen --only "^fx_(slash_aria|aria_|nova_|kairo_)"
   開頭應顯示「待產製 27 項」。數量不同就先停下來告訴我。
   中斷或額度用完時，之後重跑同一行即可續畫，畫好的不會重來。

3. 配色要求：
   - 艾莉亞：洋紅與粉白，極薄極銳利。不得有冰藍、青色、雪花、冰晶。
   - 諾瓦：薄荷綠與青白，由方格、節點、電路線組成。不得有紫色、洋紅。
   - 凱洛這 3 張：冰藍與白。不得有橙色、黃色、火焰。

4. 構圖要求：
   - 特效一律朝右，每格四周留 6% 以上空白，不得碰到格線。
   - 三張尾跡（fx_nova_pulse_trail、fx_kairo_orb_trail、fx_kairo_rail_trail）：
     每格同一高度、垂直置中，不得混入隔壁影格。
     fx_nova_pulse_trail 與 fx_kairo_orb_trail 的最亮處在右側，向左漸淡。
   - fx_kairo_rail_release：噴流在格內自然收尖，右端不得被切平。

5. 每張都要打開 assets/vfx 裡的成品，用眼睛確認第 3、4 點。
   通過的逐張驗收：npm run art -- accept "資源ID"
   不合格的退回並寫明原因，再重跑第 2 步：
   npm run art -- reject 資源ID "具體原因"
   工具會自動檢查艾莉亞與諾瓦的主色；顯示 ✗ 的會被標為需重畫，不可硬驗收。

6. 全部完成後：
   npm run art -- status
   npm test
   git add assets src/art/fit.json docs/art/codex-log.jsonl docs/CODEX_ART_REQUESTS.md ASSET_MANIFEST.md
   git commit -m "重畫 27 張角色特效，統一配色"
   git push

禁止事項：
- 必須用圖像生成工具實際繪製，不得用程式、SVG、Canvas 拼湊，也不得把舊圖直接調色充數。
- 不得改動這 27 張以外的圖，不得改資源 ID、路徑、尺寸、格數。
- 不得修改 src 的程式碼、測試或檢查門檻，不得 force push。
- 沒畫完或沒通過的請如實列出，不要標成完成。
```

畫好推送後，程式端還要配合新圖：恢復三張尾跡的動畫、取消諾瓦尾跡的左右反轉，並重新量測刀光大小（`src/data/vfx/fit.ts`）。
