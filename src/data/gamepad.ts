/** 手把設定：標準配置（Standard Gamepad Mapping）的按鍵編號與門檻 */
export const PAD = { /** 搖桿死區 */ dead: 0.3, /** 往上、往下推超過此值才視為抬頭／蹲下，斜推奔跑時不會誤蹲 */ vert: 0.55, /** 扳機壓下門檻 */ trigger: 0.35, /** 右搖桿捲動頁面，每秒像素 */ scroll: 900 };
export const PB = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, back: 8, start: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15 } as const;
/** 左搖桿在選單中視為方向鍵的虛擬編號 */
export const STICK = { up: 20, down: 21, left: 22, right: 23 } as const;
/** 操作說明頁的文字；quick 為「數字鍵直接施放」開啟時 */
export const padHelp = (quick: boolean): [string, string][] => [['移動／蹲下', '左搖桿、十字鍵'], ['跳躍', 'A'], ['普通攻擊', 'X'], ['重攻擊（按住蓄力）', 'Y'], ['閃避', 'B'], ['防禦', 'LB'], ['施放目前技能', quick ? 'RB／RT' : 'RB'], ['切換技能', quick ? 'LT（下一個）' : 'LT／RT（上一個／下一個）'], ['互動', '十字鍵上、按下左搖桿'], ['生命恢復裝置', '按下右搖桿'], ['暫停', 'Start'], ['地圖／背包', 'Back／Select'], ['選單', '方向選擇、A 確定、B 返回、右搖桿捲動']];
