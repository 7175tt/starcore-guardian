/** 正式特效圖的接入校正。只影響顯示，不影響判定；重畫後請重新量測或移除該列 */
/** 劍弧：實際筆觸的外緣常大於規格的 40%，依量測值（95 百分位外緣）縮回招式半徑，避免普通攻擊蓋滿畫面 */
export const ARC_COVER: Record<string, number> = { fx_slash_rayne: 0.95, fx_rayne_slash_reverse: 1.05, fx_rayne_finisher: 0.86, fx_rayne_heavy: 0.84, fx_rayne_charged_release: 0.95, fx_rayne_skill1: 0.95, fx_slash_aria: 1.05, fx_aria_slash_reverse: 0.86, fx_aria_cross: 0.92, fx_aria_heavy: 1.1, fx_aria_flurry: 0.81, fx_aria_rise: 0.95, fx_enemy_slash: 1.05, fx_omega_slash: 0.95, fx_charge_common: 0.9 };
/** 逐格對位：原始圖各格的掛點有小幅漂移，顯示時移回（佔單格寬、高的比例） */
export const NUDGE: Record<string, readonly (readonly [number, number])[]> = {
  fx_nova_barrier: [[-0.062, 0.01], [0, 0.01], [0.062, 0.01], [-0.062, 0.018], [0, 0.018], [0.062, 0.018], [-0.062, 0.029], [0, 0.029]],
  fx_kairo_rail_release: [[-0.13, -0.134], [-0.076, -0.135], [-0.012, -0.135], [-0.126, 0.01], [-0.073, 0.005], [-0.012, 0.006], [-0.122, 0.145]],
  fx_aria_charge: [[-0.14, 0.016], [-0.09, 0.009], [-0.055, 0.017], [-0.16, 0.079], [-0.288, 0.078], [-0.06, 0.081]],
  fx_aria_echo_hit: [[0, -0.064], [0, -0.021], [0, 0.001], [0, 0.036], [0, 0.079]],
  fx_aria_blink_trail: [[0, -0.123], [0, -0.112], [0, -0.079], [0, -0.01], [0, 0.067], [0, 0.067]],
  fx_kairo_rail_trail: [[0, -0.079], [0, -0.069], [0, -0.032], [0, 0.001], [0, 0.023], [0, 0.038]],
  fx_kairo_orb_trail: [[0, -0.06], [0, -0.033], [0, 0.01], [0, 0.028]],
  fx_nova_pulse_trail: [[0, -0.041], [0, -0.036], [0, -0.012], [0, 0.011]],
  fx_nova_wave: [[0, 0.019], [0, 0.014], [0, 0.017], [0, 0.047], [0, 0.059], [0, 0.07], [0, 0.07]],
  fx_nova_charge: [[0, 0.003], [0, 0.005], [0, 0.005], [0, 0.023], [0, 0.023], [0, 0.023], [0, 0.047], [0, 0.047]],
  fx_nova_barrier_break: [[0, 0.007], [0, 0.012], [0, 0.02], [0, 0.06], [0, 0.065], [0, 0.064], [0, 0.091], [0, 0.087]],
  fx_nova_emp: [[0, -0.027], [0, -0.025], [0, -0.027], [0, 0.001], [0, 0.005], [0, 0.014], [0, 0.021], [0, 0.018]],
};
/** 矩形場：圖中的框只佔單格一部分，放大到與判定範圍一致（寬、高倍率） */
export const FIELD_FIT: Record<string, readonly [number, number]> = { fx_nova_emp: [1.61, 2.3] };
/** 覆蓋在角色身上的蓄能漩渦與電磁場：改為疊加並降低濃度，預備動作必須看得清楚 */
export const VEIL: Record<string, number> = { fx_charge_common: 0.5, fx_energy_absorb: 0.55, fx_nova_emp: 0.22 };
