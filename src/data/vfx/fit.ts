/** 正式特效圖的接入校正。只影響顯示，不影響判定；重畫後請重新量測或移除該列 */
/** 劍弧：實際筆觸的外緣常大於規格的 40%，依量測值（95 百分位外緣）縮回招式半徑，避免普通攻擊蓋滿畫面 */
export const ARC_COVER: Record<string, number> = { fx_slash_rayne: 0.95, fx_rayne_slash_reverse: 1.05, fx_rayne_finisher: 0.86, fx_rayne_heavy: 0.84, fx_rayne_charged_release: 0.95, fx_rayne_skill1: 0.95, fx_slash_aria: 1.05, fx_aria_slash_reverse: 0.95, fx_aria_cross: 0.84, fx_aria_heavy: 0.84, fx_aria_flurry: 0.84, fx_aria_rise: 0.84, fx_enemy_slash: 1.05, fx_omega_slash: 0.95, fx_charge_common: 0.9 };
/** 尾跡：f 為固定使用的完整影格（其餘影格位移或被切到），flip 表示圖的前端畫在左邊 */
export const TRAIL_ART: Record<string, { f: number; flip?: boolean }> = { fx_kairo_rail_trail: { f: 1 }, fx_kairo_orb_trail: { f: 1 }, fx_nova_pulse_trail: { f: 1, flip: true } };
/** 覆蓋在角色身上的蓄能漩渦：改為疊加並降低濃度，預備動作必須看得清楚 */
export const VEIL: Record<string, number> = { fx_charge_common: 0.5, fx_energy_absorb: 0.55 };
