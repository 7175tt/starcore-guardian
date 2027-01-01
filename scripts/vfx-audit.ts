/* 特效播放設定檢查：npx tsx scripts/vfx-audit.ts [--write]
   列出每個特效定義使用的正式圖、播放模式、最亮格與判定時間，並指出可疑設定。--write 會更新 docs/VFX_PLAYBACK.md */
import { writeFileSync } from 'node:fs';
import { BY_KEY, CATALOG } from '../src/art/catalog';
import { DEFS } from '../src/data/vfx/common';
import { playMode, sheetFrame } from '../src/vfx/SheetAnim';
import { requiredVfx } from '../src/vfx/deps';
import '../src/vfx/VfxManager';
import { ENEMIES } from '../src/data/enemies'; import { BOSSES } from '../src/data/enemies/bosses'; import type { CharId } from '../src/data/characters';
import { getLevel, LEVEL_COUNT } from '../src/data/levels';
export function audit() {
  const rows = new Map<string, string[]>(), warn: string[] = [];
  for (const d of DEFS) { const a = d.art && BY_KEY.get(d.art); if (!a) { if (d.art) warn.push(`${d.id}：目錄沒有 ${d.art}`); continue; } const m = playMode(d, a), pk = a.peak ?? 0, fr = Array.from({ length: 200 }, (_, i) => sheetFrame(d, a, (i / 200) * d.dur)), hit = fr.indexOf(pk) < 0 ? -1 : (fr.indexOf(pk) / 200) * d.dur, id = `${a.key}|${d.shape}|${m}|${d.dur}|${d.pk}`;
    rows.set(id, [a.key, d.shape, m, String(a.frames), String(pk + 1), d.dur.toFixed(2), m === 'loop' ? '—' : m === 'windup' ? `${hit.toFixed(2)} 起停住` : hit.toFixed(2), d.pk ? d.pk.toFixed(2) : '—']);
    if (m !== 'loop' && hit < 0) warn.push(`${d.id}（${d.shape}）：最亮格從未顯示`); if (m === 'impact' && pk > 0 && !d.play) warn.push(`${d.id}：最亮格不是第一格卻直接由最亮格開始`); if (m === 'attack' && Math.abs(hit - d.pk) > 0.017) warn.push(`${d.id}：最亮格與判定相差 ${(hit - d.pk).toFixed(3)} 秒`); if (d.shape === 'converge' && m !== 'windup' && !d.play) warn.push(`${d.id}：蓄力未使用漸進播放`); if (d.shape === 'arc' && !a.arc && a.who) warn.push(`${d.id}：劍弧圖 ${a.key} 沒有標示起訖角`); }
  const used = new Set<string>(); for (const c of ['rayne', 'aria', 'kairo', 'nova'] as CharId[]) for (let n = 1; n <= LEVEL_COUNT; n++) for (const k of requiredVfx({ char: c, kinds: [...Object.keys(ENEMIES), ...Object.keys(BOSSES)], theme: getLevel(n).theme, lasers: true }).keys()) used.add(k);
  return { rows: [...rows.values()].sort((a, b) => a[0].localeCompare(b[0])), warn, unused: CATALOG.filter((a) => a.type === 'vfx' && !used.has(a.key)).map((a) => a.key) };
}
if (process.argv[1]?.endsWith('vfx-audit.ts')) {
  const r = audit(), md = `# 特效播放設定表\n\n由 \`npx tsx scripts/vfx-audit.ts --write\` 產生，請勿手改。最亮格以 1 起算；時間為特效開始後的秒數。\n\n| 正式圖 | 造形 | 播放模式 | 格數 | 最亮格 | 長度 | 最亮格出現 | 判定時間 |\n|---|---|---|---|---|---|---|---|\n${r.rows.map((q) => `| ${q.join(' | ')} |`).join('\n')}\n\n## 可疑設定\n\n${r.warn.map((w) => '- ' + w).join('\n') || '無'}\n\n## 目錄中沒有任何場合使用的特效圖\n\n${r.unused.map((w) => '- ' + w).join('\n') || '無'}\n`;
  if (process.argv.includes('--write')) writeFileSync('docs/VFX_PLAYBACK.md', md); console.log(`${r.rows.length} 組設定；可疑 ${r.warn.length}；未使用 ${r.unused.length}`); for (const w of [...r.warn, ...r.unused.map((k) => '未使用 ' + k)]) console.log(' -', w);
}
