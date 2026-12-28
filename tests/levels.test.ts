import { describe, expect, it } from 'vitest';
import { getLevel, totals } from '../src/data/levels';
import { LOGS } from '../src/data/dialogue';
import { DIALOGUES } from '../src/data/dialogue';

for (let id = 1; id <= 8; id++) describe(`第 ${id} 關結構`, () => {
  const def = getLevel(id);
  it('必備內容：隱藏區、寶箱、紀錄、檢查點、守衛', () => {
    expect(def.secrets.length).toBeGreaterThan(0); expect(def.props.filter((p) => p.kind === 'chest').length).toBeGreaterThan(1); expect(def.props.some((p) => p.log)).toBe(true); expect(def.props.some((p) => p.kind === 'checkpoint')).toBe(true); expect(def.arenas.some((a) => a.boss)).toBe(true);
  });
  it('所有紀錄與對話都有內容，且 ID 不重複', () => { for (const p of def.props) { if (p.log) expect(LOGS[p.log], p.log).toBeTruthy(); if (p.dialogue) expect(DIALOGUES[p.dialogue], p.dialogue).toBeTruthy(); } for (const t of def.triggers) if (t.dialogue) expect(DIALOGUES[t.dialogue], t.dialogue).toBeTruthy(); expect(new Set(def.props.map((p) => p.id)).size).toBe(def.props.length); });
});
it('完成度分母有效', () => { const t = totals(); expect(t.secrets).toBe(8); expect(t.puzzles).toBeGreaterThan(15); });
