/** 第一關情境教學。文字中的 {動作} 會換成玩家目前的按鍵或觸控鈕名稱 */
export interface TutStep { id: string; title: string; text: string; /** 久未完成時改顯示的說明 */ again: string }
export const TUTORIAL: TutStep[] = [
  { id: 'wake', title: '醒來', text: '你從墜毀的晨星號中醒來。先看看四周。', again: '你從墜毀的晨星號中醒來。先看看四周。' },
  { id: 'move', title: '移動', text: '用 {move} 向右走。', again: '按住 {right}，朝右方的終端機前進。' },
  { id: 'use', title: '調查', text: '走近終端機，按 {interact} 讀取紀錄。', again: '站在發光的終端機前，出現提示時按 {interact}。' },
  { id: 'jump', title: '跳躍', text: '按 {jump} 跳上高台；按久一點跳得更高。', again: '面向高台按住 {jump}，同時往前移動。空中再按一次可以二段跳。' },
  { id: 'attack', title: '普通攻擊', text: '按 {attack} 揮出攻擊，連按可接續連段。', again: '不需要目標，直接按 {attack} 試一次。' },
  { id: 'heavy', title: '重攻擊', text: '按 {heavy} 重擊；按住再放開可蓄力。', again: '按一下 {heavy} 就會出招，威力大但動作較慢。' },
  { id: 'dodge', title: '閃避', text: '按 {dash} 閃避。被打中前一刻閃開會放慢時間。', again: '按 {dash}，會朝移動或面向的方向衝刺，途中不會受傷。' },
  { id: 'guard', title: '防禦與反擊', text: '按住 {guard} 防禦。被打中前一刻才防禦，敵人會暈眩。', again: '按住 {guard} 不放半秒鐘。防禦會消耗能量。' },
  { id: 'skill', title: '特殊技能', text: '按 {skill} 施放「{skillname}」。{sel}可切換技能。', again: '技能消耗藍色能量並有冷卻時間。能量足夠時按 {skill}。' },
  { id: 'gear', title: '機關', text: '前方閘門鎖住了。拉下拉桿，按 {interact} 啟動。', again: '拉桿在閘門左側。靠近後按 {interact}。' },
  { id: 'cp', title: '檢查點', text: '碰觸發光的能量柱，會存檔並恢復生命。', again: '繼續向右，走過能量柱就會自動啟動。' },
  { id: 'fight', title: '首場戰鬥', text: '前方有爬行獸。擊倒牠！', again: '等牠撲空後再攻擊。受傷時按 {heal} 使用恢復裝置。' },
];
/** 秒 */
export const TUT = { remind: 14, done: 0.9, guardHold: 0.35, wake: 1.6 };
