/* 美術產製流程（主提示詞 §17.5）：catalog → 提示詞 → `codex exec` 產圖 → 去背／切格／縮放 → 自動驗收 → 紀錄與清單。
   npm run art -- status                 檢查 Codex 登入與進度
   npm run art -- prompt rayne_idle      只輸出提示詞
   npm run art -- gen [--group 2] [--only 正則] [--limit N] [--force]   依製作順序產圖（可中斷續跑）
   npm run art -- post <key>             重新後製 art-raw/<key>.png
   npm run art -- recut [正則]            標記為「重切」的項目用 art-raw 原始圖重新切格（不耗額度；gen 也會先嘗試）
   npm run art -- accept <正則> | reject <key> "原因"   人工（視覺）驗收；reject 後 gen 會帶著原因重畫
   npm run art -- fit                    重新量測大小與腳底校正（gen 結束時自動執行）
   npm run art -- manifest               重寫 ASSET_MANIFEST.md */
import { spawnSync } from 'node:child_process'; import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { dirname, resolve } from 'node:path'; import sharp from 'sharp';
import { BY_KEY, CATALOG, FOOT, THEMES, type AssetSpec } from '../src/art/catalog'; import { cut, lay } from './cut'; import { ENEMIES } from '../src/data/enemies'; import { BOSSES } from '../src/data/enemies/bosses';

const ROOT = resolve(import.meta.dirname, '..'), LOG = resolve(ROOT, 'docs/art/codex-log.jsonl'), RAW = resolve(ROOT, 'art-raw'), BIN = process.env.CODEX_BIN ?? 'codex';
interface Rec { key: string; at: string; step: 'gen' | 'post' | 'accept' | 'reject' | 'fail'; note?: string }
const recs = (): Rec[] => (existsSync(LOG) ? readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const log = (key: string, step: Rec['step'], note?: string) => { mkdirSync(dirname(LOG), { recursive: true }); appendFileSync(LOG, JSON.stringify({ key, at: new Date().toISOString(), step, note }) + '\n'); };
const last = (key: string, l = recs()) => l.filter((r) => r.key === key).pop();
const ORDER = ['', '', '主角立繪與頭像', '主角動畫精靈圖', '一般敵人', '關卡守衛', '場景與圖塊', '機關、道具與特效', '技能與裝備圖示', '最終魔王奧米伽', 'Logo、封面、過場與結局'];

/** 原始圖的格線：每格接近正方，輸出 1536×1024 或 1024×1024 */
const grid = (a: AssetSpec) => { if (a.type === 'tiles') return { c: 4, r: 4, W: 1024, H: 1024 }; const n = a.frames; if (a.type !== 'sheet' || n === 1) return a.w > a.h * 1.2 ? { c: 1, r: 1, W: 1536, H: 1024 } : a.h > a.w * 1.2 ? { c: 1, r: 1, W: 1024, H: 1536 } : { c: 1, r: 1, W: 1024, H: 1024 }; const c = n <= 2 ? 2 : n <= 4 ? 2 : n <= 6 ? 3 : 4, r = Math.ceil(n / c); return { c, r, W: c > r ? 1536 : 1024, H: 1024 }; };
/** 角色站立高度占格高比例，使各動畫大小一致 */
const bodyPct = (a: AssetSpec) => { const k = a.key.split('_')[0].replace(/^omega\d$/, 'omega'), e = (ENEMIES as any)[k] ?? (BOSSES as any)[k]; return e ? Math.min(78, Math.round((e.h / (0.5 * (a.nat ?? a.w))) * 100)) : 66; };

export function prompt(a: AssetSpec, fix = '') {
  const g = grid(a), sheet = a.type === 'sheet' && a.frames > 1, refs = refOf(a), raw = `art-raw/${a.key}.png`, th = Object.values(THEMES).find((t) => a.path.includes(`level0${t.lv}`) || a.path.endsWith(`tilesets/${Object.keys(THEMES).find((k) => THEMES[k] === t)}.png`));
  const lay = a.type === 'tiles' ? '4×4 等分格線、共 16 格，由左至右、由上至下排列，每格填滿到格線邊緣且相鄰可無縫拼接；格與格之間不留白、不畫線' : sheet ? `${g.c} 欄 × ${g.r} 列等分格線，依序放入 ${a.frames} 個動作影格（由左至右、由上至下${g.c * g.r > a.frames ? `，最後 ${g.c * g.r - a.frames} 格留空` : ''}）；同一角色、同一比例、同一朝向；站立身高占格高約 ${bodyPct(a)}%，腳底落在每格由上往下 ${Math.round(FOOT * 100)}% 處；肢體、武器與特效不得碰到或跨越格線；不要畫出格線或編號` : '單一主體置中，四周保留約 6% 邊距';
  return `你是《星核孤衛 Starcore Guardian》的美術。請使用你的「圖像生成工具」實際繪製下列資源。禁止以程式碼、SVG、Canvas、PIL 或幾何圖形拼湊代替；若圖像生成工具不可用，請直接回報無法完成，不要產生任何檔案。

- 專案名稱：星核孤衛 Starcore Guardian
- 資源名稱：${a.name}（ID：${a.key}）
- 資源類型：${{ sheet: '橫向動畫精靈圖', image: '單張圖像', bg: '橫向捲軸視差背景', tiles: '地形圖塊組' }[a.type]}
- 使用場景：${a.use}
- 世界觀：遙遠未來，曙光聯邦的守護者孤身深入由最終守護者奧米伽掌控的巨大宇宙堡壘，奪回星核；孤獨、壯闊、仍懷希望
- 內容描述：${a.desc}
- 美術風格：高品質手繪 2D 動作遊戲美術，寫實比例的半寫實科幻，清楚剪影、細緻裝甲刻線、受控的能量光；遵循 ART_STYLE_GUIDE.md；原創設計，不得模仿既有作品的角色或標誌
- 色彩：${th ? th.d : '依內容描述；暗部為冷藍灰，能量線為唯一高彩度處'}
- 視角與構圖：${a.type === 'sheet' || a.type === 'tiles' ? '正側面 2D 橫向捲軸視角，角色一律面向右方' : a.type === 'bg' ? '正側面、無透視消失點偏移，左右邊緣可無縫銜接，主要平台活動區（下方 40%）保持低對比' : '依內容描述'}
- 版面：${lay}
- 光影：左上主光、右後方輪廓光、能量部位自發光
- 參考資源：${refs.length ? refs.join('、') + '（已附圖；角色外觀、配色、比例必須完全一致）' : '無'}
- 動畫：${a.type === 'sheet' ? `${a.frames} 幀，${a.fps} fps，${a.loop ? '首尾循環' : '單次播放'}` : '無'}
- 產圖尺寸：${g.W}×${g.H}；後製後為${a.type === 'sheet' || a.type === 'tiles' ? `每格 ${a.w}×${a.h}、共 ${a.frames} 格橫列` : ` ${a.w}×${a.h}`}
- 背景：${a.alpha ? '透明；若工具無法輸出透明，使用完全均勻的純洋紅 #FF00FF，主體不得含該色，也不得有投影或漸層' : '完整不透明畫面'}
- 格式：PNG；檔名與路徑：將生成結果複製為 ${raw}（專案根目錄下），不要修改其他任何檔案
- 驗收標準：無文字浮水印${a.key === 'logo' ? '（標題字「星核孤衛」與 STARCORE GUARDIAN 必須正確無誤）' : '、無任何文字'}；手指、肢體與武器結構正確；與參考圖一致；縮小至遊戲尺寸仍可辨識${sheet ? '；影格間動作連續、大小不跳動' : ''}${fix ? `\n- 上次未通過驗收的原因，這次必須修正：${fix}` : ''}
完成後以一句話回報是否成功寫入 ${raw}。`;
}
/** 參考圖：先立繪或待機，再同角色既有動畫，維持一致性 */
function refOf(a: AssetSpec) { const o: string[] = []; const has = (p?: string) => { if (p && p !== a.path && !o.includes(p) && existsSync(resolve(ROOT, p))) o.push(p); }; has(a.ref); if (a.type === 'sheet') has(BY_KEY.get(a.key.replace(/_[^_]+$/, '_idle'))?.path); if (a.key.startsWith('avatar_')) has(BY_KEY.get(a.key.replace('avatar', 'portrait'))?.path); if (a.key === 'cover' || a.key.startsWith('scene_')) for (const c of ['rayne', 'aria', 'kairo', 'nova']) has(`assets/characters/${c}/portrait.png`); return o; }

type Px = { data: Buffer; w: number; h: number };
const load = async (p: string, W: number, H: number): Promise<Px> => { const { data, info } = await sharp(p).resize(W, H, { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data, w: info.width, h: info.height }; };
/** 若原圖不透明，去除洋紅背景並消除邊緣溢色 */
function key({ data, w, h }: Px) { let op = 0; for (let i = 3; i < data.length; i += 4) if (data[i] > 250) op++; if (op < w * h * 0.985) return; for (let i = 0; i < data.length; i += 4) { const r = data[i], g = data[i + 1], b = data[i + 2], m = Math.min(r, b) - g; if (Math.abs(r - b) < 70 && m > 40) { const a = Math.max(0, 1 - (m - 40) / 130); data[i + 3] = Math.round(255 * a); data[i] = Math.min(r, g + 40); data[i + 2] = Math.min(b, g + 40); } } }
const bbox = ({ data, w, h }: Px, x0 = 0, y0 = 0, cw = w, ch = h) => { let l = cw, t = ch, r = -1, b = -1, n = 0; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (data[((y0 + y) * w + x0 + x) * 4 + 3] > 40) { n++; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; } return { l, t, r, b, fill: n / (cw * ch) }; };

export async function post(a: AssetSpec): Promise<string[]> {
  const src = resolve(RAW, a.key + '.png'), out = resolve(ROOT, a.path), g = grid(a), bad: string[] = []; if (!existsSync(src)) return ['找不到原始圖 ' + src]; const m = await sharp(src).metadata(); if ((m.width ?? 0) < 900) bad.push(`原始圖過小 ${m.width}×${m.height}`); mkdirSync(dirname(out), { recursive: true }); const png = { compressionLevel: 9, palette: a.type !== 'bg' && a.w <= 512, quality: 92 } as const;
  if (a.type === 'bg' || !a.alpha) {
    const X = a.type === 'bg' ? 160 : 0; const p = await load(src, a.w + X, a.h); if (a.alpha) key(p); const o = Buffer.alloc(a.w * a.h * 4); for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const i = (y * p.w + x) * 4, q = (y * a.w + x) * 4; if (x < X) { const j = (y * p.w + x + a.w) * 4, k = x / X, a1 = (p.data[i + 3] / 255) * k, a2 = (p.data[j + 3] / 255) * (1 - k), s = a1 + a2 || 1; for (let c = 0; c < 3; c++) o[q + c] = (p.data[i + c] * a1 + p.data[j + c] * a2) / s; o[q + 3] = Math.min(255, (a1 + a2) * 255); } else p.data.copy(o, q, i, i + 4); }
    if (a.alpha) { const f = bbox({ data: o, w: a.w, h: a.h }).fill; if (f > 0.9 || f < 0.02) bad.push(`背景層透明度異常（覆蓋 ${(f * 100).toFixed(0)}%）`); } await sharp(o, { raw: { width: a.w, height: a.h, channels: 4 } }).png(png).toFile(out); return bad;
  }
  if (a.type === 'sheet') {
    const p = await load(src, g.W, g.H); key(p); const k = cut(p, a.frames, g.c, g.r); if (k.bad.length) return [...bad, ...k.bad]; const L = lay(p, k, a.w, a.h, a.h / (g.H / g.r), FOOT), ov: sharp.OverlayOptions[] = [];
    for (const f of L.frames) if (f.ok) ov.push({ input: await sharp(f.data, { raw: { width: f.w, height: f.h, channels: 4 } }).resize(f.W, f.H, { fit: 'fill' }).png().toBuffer(), left: f.x, top: f.y }); if (k.c !== g.c || k.r !== g.r) console.log(`（實際排列 ${k.c}×${k.r}，已自動對應）`);
    await sharp({ create: { width: a.w * a.frames, height: a.h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(ov).png(png).toFile(out); return bad;
  }
  const p = await load(src, g.W, g.H); key(p); const cw = Math.floor(g.W / g.c), ch = Math.floor(g.H / g.r), sheet = sharp({ create: { width: a.w * a.frames, height: a.h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }), parts: sharp.OverlayOptions[] = []; const cells = Array.from({ length: a.frames }, (_, i) => ({ x: (i % g.c) * cw, y: Math.floor(i / g.c) * ch })); const bb = cells.map((c) => bbox(p, c.x, c.y, cw, ch)); const full = sharp(p.data, { raw: { width: p.w, height: p.h, channels: 4 } });
  bb.forEach((b, i) => { if (b.fill < 0.01) bad.push(`第 ${i + 1} 格是空的`); if (b.fill > 0.93 && a.type !== 'tiles') bad.push(`第 ${i + 1} 格沒有透明背景`); });
  if (a.type === 'tiles') for (let i = 0; i < a.frames; i++) parts.push({ input: await full.clone().extract({ left: cells[i].x, top: cells[i].y, width: cw, height: ch }).resize(a.w, a.h, { fit: 'fill' }).png().toBuffer(), left: i * a.w, top: 0 });
  else { const b = bb[0], bottom = /^prop_|^fx_wave/.test(a.key); if (b.r > b.l) parts.push({ input: await full.clone().extract({ left: b.l, top: b.t, width: b.r - b.l + 1, height: b.b - b.t + 1 }).resize(a.w, a.h, { fit: 'contain', position: bottom ? 'bottom' : 'centre', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(), left: 0, top: 0 }); }
  await sheet.composite(parts).png(png).toFile(out); return bad;
}
/** 量測每張精靈圖的身形面積與腳底位置，寫入 src/art/fit.json：遊戲據此統一各動作大小並讓腳踩在地面。不改動圖檔，可重複執行 */
const HERO_H: Record<string, number> = { rayne: 178, aria: 174, kairo: 178, nova: 162 }; const AIR = /_(jump|fall|air)$/;
async function fit() {
  type M = { area: number; h: number; hs: number[]; ws: number[]; bottom: number[]; n: number; mid: number[]; reach: number[] }; const med = (l: number[]) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)]; const ms = new Map<string, M>();
  for (const a of CATALOG) { const f = resolve(ROOT, a.path); if (a.type !== 'sheet' || !existsSync(f)) continue; const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const ar: number[] = [], hs: number[] = [], ws: number[] = [], bo: number[] = [], mid: number[] = [], reach: number[] = []; for (let i = 0; i < a.frames; i++) { let n = 0, t = a.h, b = 0; const row = new Array(a.h).fill(0), col = new Array(a.w).fill(0); let glow = 0; for (let y = 0; y < a.h; y++) for (let x = i * a.w; x < (i + 1) * a.w; x++) { const q = (y * info.width + x) * 4; if (data[q + 3] < 90) continue; const hi = Math.max(data[q], data[q + 1], data[q + 2]), lo = Math.min(data[q], data[q + 1], data[q + 2]); if (hi > 215 || hi - lo > 150) glow = Math.max(glow, x - i * a.w); if (hi > 200 && hi - lo > 110) continue; n++; row[y]++; col[x - i * a.w]++; } for (let y = 0; y < a.h; y++) if (row[y] > a.w * 0.02) { t = Math.min(t, y); b = Math.max(b, y + 1); } ar.push(n); hs.push(b - t); const cs = col.map((v, x) => (v > a.h * 0.03 ? x : -1)).filter((x) => x >= 0); ws.push(cs.length ? cs[cs.length - 1] - cs[0] : a.w); bo.push(b); let acc = 0, mx = 0; while (mx < a.w - 1 && acc + col[mx] < n / 2) acc += col[mx++]; mid.push(mx); reach.push(glow); } /* 敵人倒地時會縮小或消散，以第一格為準 */ ms.set(a.key, { area: /_die$/.test(a.key) && !HERO_H[a.key.split('_')[0]] ? ar[0] : med(ar), h: med(hs), hs, ws, bottom: bo, n: a.w, mid, reach }); }
  const out: Record<string, { k: number; f: number[]; x: number[]; c?: number }> = {}; const r3 = (v: number) => Math.round(v * 1000) / 1000, cl = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  /* 各主角「身高法／面積法」的典型比值：用來修正沒有直立影格的動作 */
  const coat: Record<string, number> = {}; for (const who in HERO_H) { const id = ms.get(who + '_idle'); if (!id) continue; const slim = med(id.ws) / id.h, l: number[] = []; for (const [k, m] of ms) { if (!k.startsWith(who + '_') || m === id || AIR.test(k)) continue; const up = m.hs.filter((h, i) => m.ws[i] / h <= slim * 1.2); if (up.length) l.push((id.h * 0.98) / Math.max(...up) / Math.sqrt(id.area / m.area)); } if (l.length) coat[who] = cl(med(l), 0.95, 1.2); }
  for (const [k, m] of ms) { const a = BY_KEY.get(k)!, who = k.slice(0, k.lastIndexOf('_')), id = ms.get(who + '_idle'); if (!id) continue; const e = (ENEMIES as any)[who] ?? (BOSSES as any)[who.replace(/^omega\d$/, 'omega')]; const goal = HERO_H[who] ?? (e.h / (0.5 * (a.nat ?? a.w))) * a.w; const base = cl(goal / id.h, 0.7, 1.4), byArea = cl(Math.sqrt(id.area / m.area), 0.72, HERO_H[who] ? 1.35 : 1.7); /* 飄動的外套會灌大面積：若有與待機同樣直立的影格，改以身高為準 */ const slim = med(id.ws) / id.h, up = m.hs.filter((h, i) => m.ws[i] / h <= slim * 1.2 && !AIR.test(k)); const s = k === who + '_idle' ? 1 : up.length && HERO_H[who] ? cl((id.h * 0.98) / Math.max(...up), byArea * 0.9, byArea * 1.28) : byArea * (coat[who] ?? 1), c = grid(a).c; const f = m.bottom.map((b, i) => { if (AIR.test(k)) return r3(FOOT); const row = m.bottom.slice(Math.floor(i / c) * c, (Math.floor(i / c) + 1) * c), g = med(row); /* 同列影格共用地面線；單格落差很小時各自貼地，明顯騰空者保留高度 */ return r3((Math.abs(b - g) <= a.h * 0.03 ? b : g) / a.h); }); /* 身體中線 x：循環動作逐格對齊以免左右晃動；出招保留一半的前傾與收勢。c：武器伸得最遠的命中影格 */
    const act = k.slice(who.length + 1), loop = a.loop || /^(crouch|guard|charge)$/.test(act), all = med(m.mid), hero = !!HERO_H[who]; const x = m.mid.map((v) => r3((loop ? v : all + (v - all) * 0.5) / a.w)); const o: (typeof out)[string] = { k: r3(base * s), f, x: hero ? x : m.mid.map(() => 0.5) }; if (/^(attack\d?|heavy|air|skill\d)$/.test(act) && m.reach.length > 3) { const lo = Math.min(...m.reach), hi = Math.max(...m.reach), i = m.reach.findIndex((v, j) => j > 0 && v - lo >= (hi - lo) * 0.8); if (i > 0 && i < m.reach.length - 1) o.c = i; } out[k] = o; }
  writeFileSync(resolve(ROOT, 'src/art/fit.json'), '{\n' + Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n'); console.log(`校正資料已更新：${Object.keys(out).length} 張精靈圖`);
}
function codex(args: string[], input?: string) { return spawnSync(BIN, args, { cwd: ROOT, input, encoding: 'utf8', timeout: 15 * 60e3, shell: process.platform === 'win32', maxBuffer: 1 << 26 }); }
function login(): string | null { const v = codex(['--version']); if (v.error || v.status) return '找不到 codex 指令，請先安裝：npm i -g @openai/codex'; if (process.env.CODEX_API_KEY || process.env.CODEX_BIN) return null; const s = codex(['login', 'status']); return s.status === 0 ? null : 'Codex CLI 尚未登入，請先執行：codex login'; }
function manifest() {
  const l = recs(), by = (k: string) => l.filter((r) => r.key === k); const rows = CATALOG.map((a) => { const h = by(a.key), e = h[h.length - 1], real = existsSync(resolve(ROOT, a.path)), n = h.filter((r) => r.step === 'gen').length; const st = !real ? '未製作（執行期佔位圖）' : e?.step === 'accept' ? '完成' : e?.step === 'reject' ? '需重畫' : '已產製，待視覺驗收'; const issue = !real ? '待 Codex 產圖' : e?.step === 'reject' || e?.step === 'fail' ? e.note : ''; return { a, real, st, line: `| ${a.key} | ${a.name} | ${a.type} | ${a.use} | ${a.path} | ${a.type === 'sheet' || a.type === 'tiles' ? `${a.w}×${a.h}×${a.frames}` : `${a.w}×${a.h}`} | PNG | ${st} | ${n ? `產製 ${n} 次，最近 ${h.filter((r) => r.step === 'gen').pop()!.at.slice(0, 10)}` : '無'} | ${e?.step === 'accept' ? '通過' : '未通過'} | ${real ? '是' : '否（佔位）'} | ${issue ?? ''} |` }; });
  const done = rows.filter((r) => r.st === '完成').length, real = rows.filter((r) => r.real).length; let o = `# ASSET_MANIFEST\n\n由 \`npm run art -- manifest\` 自 \`src/art/catalog.ts\` 與 \`docs/art/codex-log.jsonl\` 產生，請勿手動編輯。\n\n**總數 ${rows.length}｜已有正式圖檔 ${real}｜驗收完成 ${done}｜未製作 ${rows.length - real}**\n\n${real < rows.length ? '> ⚠ 正式交付阻礙：未製作的資源在遊戲中以程式繪製的佔位圖呈現，不屬於正式美術。\n\n' : ''}音樂與音效為 WebAudio 即時合成，不使用音檔，因此 `+ '`assets/audio/` 不含檔案。\n'; for (let g = 2; g <= 10; g++) { const q = rows.filter((r) => r.a.group === g); if (q.length) o += `\n## ${g}. ${ORDER[g]}（${q.filter((r) => r.real).length}/${q.length}）\n\n| ID | 名稱 | 類型 | 使用處 | 路徑 | 尺寸 | 格式 | 製作狀態 | Codex 紀錄 | 驗收 | 已整合 | 已知問題 |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n${q.map((r) => r.line).join('\n')}\n`; } writeFileSync(resolve(ROOT, 'ASSET_MANIFEST.md'), o); /* 切格錯亂的動作暫時改播待機 */ writeFileSync(resolve(ROOT, 'src/art/hold.json'), JSON.stringify(CATALOG.filter((a) => a.type === 'sheet' && !a.key.endsWith('_idle')).map((a) => last(a.key, l)).filter((e) => e?.step === 'reject' && e.note?.startsWith('重切：一格')).map((e) => e!.key), null, 1) + '\n'); console.log(`清單已更新：${real}/${rows.length} 有正式圖檔，${done} 項通過驗收`);
}
/** 圖沒問題、只是切格有誤：用保留的原始圖重切，不需重畫 */
const RECUT = /^重切：/;
async function recut(a: AssetSpec) { process.stdout.write(`${a.key} 重切 … `); if (!existsSync(resolve(RAW, a.key + '.png'))) { console.log('找不到 art-raw 原始圖，需重畫'); return false; } const b = await post(a); console.log(b.length ? '✗ ' + b.join('；') + '（需重畫）' : '✓'); log(a.key, b.length ? 'fail' : 'post', b.join('；') || undefined); return !b.length; }
async function main() {
  const [cmd = 'status', ...r] = process.argv.slice(2), opt = (n: string) => { const i = r.indexOf('--' + n); return i < 0 ? undefined : r[i + 1]; }; const find = (k?: string) => { const a = BY_KEY.get(k ?? ''); if (!a) { console.error('未知資源 ID：' + k); process.exit(2); } return a; };
  if (cmd === 'prompt') return console.log(prompt(find(r[0])));
  if (cmd === 'post') { const b = await post(find(r[0])); log(r[0], b.length ? 'fail' : 'post', b.join('；') || undefined); return console.log(b.length ? '✗ ' + b.join('；') : '✓ 完成'); }
  if (cmd === 'accept') { const q = new RegExp(`^(${r[0]})$`); for (const a of CATALOG) if (q.test(a.key) && existsSync(resolve(ROOT, a.path))) { const e = last(a.key); if (e && (e.step === 'fail' || e.step === 'reject')) { console.log(`✗ ${a.key} 尚未通過檢查，不能驗收：${e.note}`); continue; } log(a.key, 'accept'); console.log('✓ ' + a.key); } return manifest(); }
  if (cmd === 'reject') { log(find(r[0]).key, 'reject', r[1] ?? '未說明'); return manifest(); }
  if (cmd === 'recut') { const re = new RegExp(r[0] ?? '.'); for (const a of CATALOG) { const e = last(a.key); if (e?.step === 'reject' && RECUT.test(e.note ?? '') && re.test(a.key)) await recut(a); } await fit(); return manifest(); }
  if (cmd === 'manifest') return manifest();
  if (cmd === 'fit') return fit();
  if (cmd === 'gen') {
    const no = login(); if (no) { console.error('✗ ' + no); process.exit(3); } const l = recs(), re = opt('only') ? new RegExp(opt('only')!) : /./, force = r.includes('--force'); const todo = CATALOG.filter((a) => (!opt('group') || a.group === +opt('group')!) && re.test(a.key) && (force || !existsSync(resolve(ROOT, a.path)) || ['reject', 'fail'].includes(last(a.key, l)?.step ?? ''))).sort((a, b) => a.group - b.group).slice(0, +(opt('limit') ?? 1e9)); console.log(`待產製 ${todo.length} 項`); mkdirSync(RAW, { recursive: true }); let streak = 0;
    for (const a of todo) { let e = last(a.key); if (e?.step === 'reject' && RECUT.test(e.note ?? '')) { if (await recut(a)) continue; e = last(a.key); } let fix = e && (e.step === 'reject' || e.step === 'fail') && !e.note?.startsWith('Codex 未產出') && !RECUT.test(e.note ?? '') ? e.note ?? '' : '', done = false; for (let t = 0; t < 2 && !done; t++) { const raw = resolve(RAW, a.key + '.png'), before = existsSync(raw) ? readFileSync(raw) : null; process.stdout.write(`${a.key} … `); const x = codex(['exec', '--skip-git-repo-check', '-s', 'workspace-write', '-C', '.', ...refOf(a).flatMap((f) => ['-i', f]), '-'], prompt(a, fix)); const fresh = existsSync(raw) && !(before && before.equals(readFileSync(raw))); if (x.status || !fresh) { const why = (x.stderr || x.stdout || String(x.error ?? '')).trim().split('\n').slice(-2).join(' ').slice(0, 240); const lim = /usage limit[^\n]*/i.exec((x.stderr ?? '') + (x.stdout ?? '')); if (lim) { console.log('✗ 額度用完'); console.error('Codex 額度用完，已停止：' + lim[0].slice(0, 240) + '\n恢復後重新執行同一指令即可續跑。'); await fit(); manifest(); process.exit(4); } log(a.key, 'fail', 'Codex 未產出檔案：' + why); console.log('✗ ' + why); break; } log(a.key, 'gen', fix || undefined); const b = await post(a); if (b.length) { fix = b.join('；'); log(a.key, 'fail', fix); console.log('✗ ' + fix); } else { log(a.key, 'post'); console.log('✓'); done = true; } } streak = done ? 0 : streak + 1; if (streak >= 3) { console.error('連續三項失敗，已停止。請檢查上方訊息後重新執行（會自動續跑）。'); break; } }
    await fit(); return manifest();
  }
  const no = login(); console.log(no ? '✗ ' + no : '✓ Codex CLI 可用'); for (let g = 2; g <= 10; g++) { const q = CATALOG.filter((a) => a.group === g); console.log(`${g}. ${ORDER[g]}　${q.filter((a) => existsSync(resolve(ROOT, a.path))).length}/${q.length}`); }
}
if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) await main();
