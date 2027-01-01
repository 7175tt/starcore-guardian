/* 貼圖記憶體預算：npx tsx scripts/texture-budget.ts [--write]
   以遊戲實際的載入清單，估算每關、每角色、每種畫質在「目前」與「599 張全部完成後」的解碼記憶體。--write 更新 docs/TEXTURE_BUDGET.md */
import { existsSync, writeFileSync } from 'node:fs';
import { BY_KEY, CATALOG, type AssetSpec } from '../src/art/catalog';
import { INFLIGHT_MB, KEEP_MB, sheetSize, texBytes } from '../src/art/budget';
import { neededArt } from '../src/art/need';
import { bossOnly } from '../src/vfx/deps';
import { getLevel, LEVEL_COUNT, LEVEL_NAMES } from '../src/data/levels';
import { CHAR_IDS, CHARACTERS } from '../src/data/characters';
import type { Tier } from '../src/data/quality';
const have = (a: AssetSpec) => existsSync(a.path) || existsSync(a.path.replace(/\.png$/, '.webp')), MB = 1048576, TIERS: Tier[] = ['high', 'mid', 'low'];
const own = (k: string, all: boolean) => { const l = CATALOG.filter((a) => a.key.startsWith(k + '_') && a.type === 'sheet'); return l.length > 0 && l.every((a) => all || have(a)); };
/** 各畫質戰鬥中的上限（MB）：桌機、一般手機與內顯、低階手機 */
export const LIMIT: Record<Tier, number> = { high: 340, mid: 220, low: 110 };
export function budget(level: number, char: (typeof CHAR_IDS)[number], tier: Tier, all: boolean) {
  const keys = neededArt(getLevel(level), char, { has: (a) => all || have(a), base: (k, alias) => (alias && !own(k, all) ? alias : k) }), l = keys.map((k) => BY_KEY.get(k)!), sum = (f: (a: AssetSpec) => boolean) => l.filter(f).reduce((n, a) => n + texBytes(a, tier), 0) / MB, n = (f: (a: AssetSpec) => boolean) => l.filter(f).length;
  /* 奧米伽三種型態不會同時存在：第三型態載入前第一型態已釋放 */ const first = (a: AssetSpec) => a.key.startsWith('omega_'); return { total: sum((a) => !first(a)), start: sum((a) => !bossOnly(a)), vfx: sum((a) => a.type === 'vfx'), char: sum((a) => a.key.startsWith(char + '_')), boss: sum(bossOnly), files: n(() => true), big: Math.max(...l.flatMap((a) => sheetSize(a, tier))) };
}
if (process.argv[1]?.endsWith('texture-budget.ts')) {
  const f = (n: number) => n.toFixed(0), tab = (all: boolean) => `| 關卡 | 角色 | 高 | 中 | 低 | 其中特效（高） | 守衛專屬（高，延後載入） | 圖檔數 |\n|---|---|---|---|---|---|---|---|\n${Array.from({ length: LEVEL_COUNT }, (_, i) => CHAR_IDS.map((c) => { const [h, m, l] = TIERS.map((t) => budget(i + 1, c, t, all)); return `| ${i + 1} ${LEVEL_NAMES[i]} | ${CHARACTERS[c].name} | ${f(h.total)} | ${f(m.total)} | ${f(l.total)} | ${f(h.vfx)} | ${f(h.boss)} | ${h.files} |`; }).join('\n')).join('\n')}`;
  const top = CATALOG.filter((a) => a.type === 'vfx').sort((a, b) => texBytes(b) - texBytes(a)).slice(0, 12), peak = (t: Tier) => Math.max(...Array.from({ length: LEVEL_COUNT }, (_, i) => CHAR_IDS.map((c) => budget(i + 1, c, t, true).total)).flat());
  const md = `# 貼圖記憶體預算\n\n由 \`npx tsx scripts/texture-budget.ts --write\` 產生，請勿手改。單位為 MB，計算的是解碼後的 RGBA（寬 × 高 × 4），WebP 只會減少下載量、不會減少此值。載入清單與遊戲相同。\n\n- 全部完成後的最高值：高 ${f(peak('high'))}、中 ${f(peak('mid'))}、低 ${f(peak('low'))} MB；上限訂為高 ${LIMIT.high}、中 ${LIMIT.mid}、低 ${LIMIT.low} MB\n- 換關後最多保留：高 ${KEEP_MB.high}、中 ${KEEP_MB.mid}、低 ${KEEP_MB.low} MB，超過時由最久未使用的開始釋放\n- 奧米伽的後續型態在戰鬥中才載入，換型後釋放前一型態，因此第 8 關以兩種型態計算
- 中、低畫質的大型特效圖以半解析度載入；低畫質（540p）的角色、敵人、守衛與背景也減半，作為手機的省電模式。一般建置附半解析度圖檔，直接下載與解碼小圖；單檔版由原圖縮小\n- 守衛專屬特效在接近守衛房時才逐張載入\n- 同時解碼張數：高 6、中 4、低 3；解碼中的圖片合計不超過 高 ${INFLIGHT_MB.high}、中 ${INFLIGHT_MB.mid}、低 ${INFLIGHT_MB.low} MB（單張超過時獨自進行）\n- 以上只計貼圖。圖片解碼快取、Canvas、畫面緩衝與 JS Heap 的實測見 \`docs/LOADING_REVIEW.md\`\n\n## 599 張全部完成後（估算）\n\n${tab(true)}\n\n## 目前（只計已有的正式圖）\n\n${tab(false)}\n\n## 佔用最大的特效圖\n\n| 圖檔 | 整張尺寸 | 高 | 低 |\n|---|---|---|---|\n${top.map((a) => `| ${a.key} | ${sheetSize(a).join('×')} | ${(texBytes(a) / MB).toFixed(1)} | ${(texBytes(a, 'low') / MB).toFixed(1)} |`).join('\n')}\n`;
  if (process.argv.includes('--write')) writeFileSync('docs/TEXTURE_BUDGET.md', md); console.log(md.split('## 目前')[0]);
}
