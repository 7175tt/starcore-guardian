import { LEVELS, T } from '../../config/constants';
import { addExtras } from './extras';
import { Builder, type LevelDef } from './schema';

/** 升降機：3 格寬凹槽 + 平台，之後地面抬高 rise 格 */
function lift(b: Builder, id: string, rise: number, flag?: string) { b.down(1); const s = b.g(3); b.mp(id, s, 1, 3, 0, rise, 210, 'lift', flag); b.up(1 + rise); }
/** 守衛戰：檢查點、補給、強化站 → 競技場 → 出口 */
function finale(b: Builder, L: string, boss: string, w: number, setup?: (s: number) => void, exitLabel = '前往下一區') {
  const s = b.g(12); b.add('checkpoint', `${L}.cpB`, s + 2).add('supply', `${L}.supB`, s + 5, 0, { loot: 'heal' }).add('station', `${L}.st`, s + 8);
  const a = b.g(w); b.boss(`${L}.boss`, a + 1, a + w - 2, boss, a + w - 10); setup?.(a);
  const e = b.g(14); b.add('terminal', `${L}.logZ`, e + 4, 0, { log: `${L}.z` }).add('exit', `${L}.exit`, e + 9, 0, { needs: [`${L}.boss`], label: exitLabel }); b.goal(`${L}.boss`, '擊敗關卡守衛');
}

function level1() {
  const b = new Builder(1, '破碎的降落區', '宇宙堡壘外部', 'landing', 'explore'); b.ceil = 0; b.gy = 17;
  let s = b.g(26); b.startAt = { x: s + 4, y: 17 }; b.talk('L1.wake', s + 5).add('deco', 'L1.ship', s + 8, 0, { deco: 'wreck' });
  b.add('terminal', 'L1.t1', s + 15, 0, { log: 'L1.a' }).goal('L1.t1', '確認飛船紀錄'); b.props[b.props.length - 1].flag = 'L1.a';
  b.up(1); s = b.g(7); b.up(2); s = b.g(9); b.pit(3);
  // 練習區：沒有敵人，拉桿開門後進入檢查點
  s = b.g(22); b.add('switch', 'L1.tsw', s + 11, 0, { label: '開啟維修閘門' }).goal('L1.tsw', '啟動拉桿，打開維修閘門').door('L1.tgate', s + 15, ['L1.tsw']).add('checkpoint', 'L1.tcp', s + 19);
  s = b.g(16); b.e('crawler', s + 10); b.down(2);
  s = b.g(24); b.e('crawler', s + 9).e('crawler', s + 15).add('holo', 'L1.crew', s + 20, 0, { log: 'crew.1a' });
  b.add('checkpoint', 'L1.cp1', s + 22);
  s = b.g(20); b.hint('h.grate', s + 2, '地面的格柵可以按住 {down} 再按 {jump} 落下；有裂紋的牆能被擊碎').cellar('L1.sec', s + 4, 8); b.add('chest', 'L1.secC', s + 13, -5, { loot: 'm1', crystals: 40, parts: 2, secret: true }).add('terminal', 'L1.secT', s + 10, -5, { log: 'L1.s' });
  s = b.g(34); b.talk('L1.power', s + 2).p(s + 5, 2, 4).e('crawler', s + 16); b.p(s + 10, 4, 4); b.p(s + 15, 6, 5); b.add('battery', 'L1.batt', s + 17, 6, { flag: 'L1.power' }).e('flyer', s + 21); b.p(s + 21, 8, 4).add('chest', 'L1.ch1', s + 23, 8, { crystals: 35, parts: 2, loot: 'a1', optional: true });
  b.add('socket', 'L1.sock', s + 30, 0, { flag: 'L1.power' }).goal('L1.batt', '找到能源電池並裝回升降機插槽').hint('h.batt', s + 4, '高處的能源電池可搬運至插槽，為升降平台供電');
  lift(b, 'L1.lift', 7, 'L1.power');
  s = b.g(18); b.add('checkpoint', 'L1.cp2', s + 3).e('crawler', s + 12).e('flyer', s + 14); b.pit(3); s = b.g(5); b.pit(3); s = b.g(20); b.e('crawler', s + 8).e('parasite', s + 13).add('supply', 'L1.sup1', s + 16, 0, { loot: 'cell' });
  s = b.g(16); b.add('console', 'L1.ctrl', s + 6, 0, { puzzle: { type: 'circuit', title: '外門能源控制器', brief: '旋轉導管，讓能源從左側來源流向右側的大門馬達。', w: 4, h: 3, seed: 11 }, dialogue: 'L1.gate', label: '修復能源控制器' }).goal('L1.ctrl', '修復通往堡壘的能源控制器').door('L1.gate', s + 12, ['L1.ctrl']);
  finale(b, 'L1', 'b1', 36, undefined, '進入堡壘'); return b.build();
}

function level2() {
  const b = new Builder(2, '鋼鐵防禦走廊', '第一防衛層', 'corridor', 'explore'); b.ceil = 6;
  let s = b.g(20); b.startAt = { x: s + 3, y: 18 }; b.talk('L2.in', s + 5).add('terminal', 'L2.t1', s + 10, 0, { log: 'L2.a' }).e('scout', s + 17);
  s = b.g(30); b.hint('h.laser', s + 1, '雷射會週期性關閉；閃亮時代表即將啟動').laser(s + 5, 0, 12, 1.1, 1.5, 0).laser(s + 11, 0, 12, 1.1, 1.5, 0.9).laser(s + 17, 0, 12, 1.1, 1.5, 1.7).e('turret', s + 25).add('supply', 'L2.sup1', s + 21, 0, { loot: 'cell' });
  s = b.g(6); b.pit(16, 6); b.mp('L2.m1', s + 7, 0, 3, 5, 0, 110).mp('L2.m2', s + 18, 0, 3, -4, 0, 110, 'loop', undefined, 0.6); s = b.g(16); b.add('checkpoint', 'L2.cp1', s + 2).e('lmech', s + 11);
  // 監控區
  s = b.g(40); b.talk('L2.cam', s + 1).add('camera', 'L2.c1', s + 10, 8, { flag: 'L2.cams' }).add('camera', 'L2.c2', s + 24, 8, { flag: 'L2.cams' }).block(s + 7, 2, 2).block(s + 17, 2, 2).add('terminal', 'L2.t2', s + 13, 0, { log: 'L2.b' });
  b.p(s + 26, 3, 3).p(s + 30, 5, 4).add('switch', 'L2.camsw', s + 32, 5, { flag: 'L2.cams', label: '關閉監控系統', optional: true }).add('terminal', 'L2.t3', s + 29, 0, { log: 'L2.c' });
  b.add('console', 'L2.code', s + 35, 0, { puzzle: { type: 'code', title: '安全門密碼', brief: '輸入四位數口令。線索分散在附近的終端機紀錄中。', answer: '3971', hints: ['兩份終端機紀錄缺一不可：一份給數字，一份給順序。', '巡邏排程列出各艙段的班次編號：A 是 3、B 是 9。', '口令依艙段 A-B-C-D 排列班次編號：3、9、7、1。'] }, label: '輸入安全門密碼' }).door('L2.d1', s + 38, ['L2.code']).goal('L2.code', '找出安全門密碼（查閱終端機）');
  s = b.g(14); b.add('checkpoint', 'L2.cp2', s + 3).e('scout', s + 11);
  s = b.g(32); b.arena('L2.ar1', s + 1, s + 30, [[['lmech', s + 20], ['scout', s + 24]], [['lmech', s + 8], ['turret', s + 26], ['lmech', s + 22]]]).p(s + 8, 3, 4).p(s + 19, 3, 4).goal('L2.ar1', '突破封鎖區');
  // 限時閘門
  s = b.g(12); b.add('card', 'L2.card', s + 5, 0, { label: '取得警衛通行卡', optional: true });
  s = b.g(34); b.talk('L2.timer', s + 1).add('timer', 'L2.tm', s + 4, 0, { flag: 'L2.tmF', time: 11, label: '啟動限時閘門' }).block(s + 9, 2, 2).laser(s + 14, 0, 12, 0.9, 1.3, 0).block(s + 18, 2, 3).laser(s + 23, 0, 12, 0.9, 1.3, 0.8).door('L2.d2', s + 28, ['L2.tmF']).latch('L2.lt', s + 31, 'L2.pass').latch('L2.lt2', s + 31, 'L2.tmF').goal('L2.pass', '啟動開關並在時限內穿過閘門');
  // 金庫（通行卡）：下方密室
  s = b.g(16); b.add('checkpoint', 'L2.cp3', s + 1).cellar('L2.sec', s + 4, 8); b.add('chest', 'L2.secC', s + 14, -5, { loot: 'c1', crystals: 50, parts: 3, secret: true, needs: ['L2.card'], label: '開啟（需通行卡）' }).add('terminal', 'L2.secT', s + 10, -5, { log: 'L2.s' });
  s = b.g(26); b.e('turret', s + 20).e('lmech', s + 12).p(s + 6, 3, 4).p(s + 11, 5, 5).add('chest', 'L2.ch1', s + 13, 5, { crystals: 40, parts: 2, loot: 's1', optional: true });
  s = b.g(20); b.add('console', 'L2.circ', s + 8, 0, { puzzle: { type: 'circuit', title: '走廊電力迴路', brief: '一個來源必須同時供應兩座閘門馬達。', w: 5, h: 4, seed: 23, sinks: 2 }, label: '修復電力迴路' }).door('L2.d3', s + 15, ['L2.circ']).goal('L2.circ', '修復走廊電力迴路');
  finale(b, 'L2', 'b2', 34, (a) => b.p(a + 8, 3, 4).p(a + 21, 3, 4)); return b.build();
}

function level3() {
  const b = new Builder(3, '失控的生物研究中心', '黎明遠征隊・第七實驗區', 'biolab', 'lab'); b.ceil = 5;
  let s = b.g(24); b.startAt = { x: s + 3, y: 18 }; b.talk('L3.in', s + 5).add('terminal', 'L3.t1', s + 9, 0, { log: 'L3.a' }).e('parasite', s + 17);
  s = b.g(28); b.add('deco', 'L3.v1', s + 5, 0, { deco: 'tank' }).add('deco', 'L3.v2', s + 9, 0, { deco: 'tank' }).add('deco', 'L3.v3', s + 13, 0, { deco: 'tankBroken' }).e('flyer', s + 14).e('parasite', s + 22).p(s + 16, 3, 4).p(s + 21, 5, 4).add('chest', 'L3.ch1', s + 23, 5, { crystals: 45, parts: 2, loot: 'w3', optional: true });
  b.pit(3); s = b.g(20); b.add('checkpoint', 'L3.cp1', s + 2).add('console', 'L3.pow', s + 10, 0, { puzzle: { type: 'power', title: '實驗室緊急供電', brief: '備用電池容量有限。選擇要啟動的設備，使所有條件成立後閉合斷路器。', capacity: 14, devices: [{ id: 'gate', name: '隔離門控制', cost: 4 }, { id: 'filter', name: '空氣過濾', cost: 3 }, { id: 'tank', name: '培養槽維生', cost: 5 }, { id: 'light', name: '走道照明', cost: 2 }, { id: 'pump', name: '冷卻泵', cost: 3 }, { id: 'burn', name: '樣本焚化爐', cost: 6 }], rules: [{ k: 'need', id: 'gate' }, { k: 'requires', a: 'gate', b: 'pump' }, { k: 'atLeast', ids: ['tank', 'burn'], n: 1 }, { k: 'exclude', a: 'tank', b: 'burn' }, { k: 'atLeast', ids: ['filter', 'light'], n: 1 }], hints: ['先放入必須供電的項目，再計算剩餘容量。', '隔離門需要冷卻泵，兩者合計 7；剩下 7 單位。', '培養槽維生比焚化爐省 1 單位，正好留給走道照明。'] }, label: '調整實驗室供電' }).goal('L3.pow', '恢復實驗室供電').door('L3.d1', s + 16, ['L3.pow']);
  s = b.g(34); b.arena('L3.ar1', s + 1, s + 32, [[['parasite', s + 12], ['bomber', s + 26], ['flyer', s + 20]], [['behemoth', s + 25], ['flyer', s + 10]]]).p(s + 9, 3, 4).p(s + 20, 3, 5).goal('L3.ar1', '壓制失控的實驗體');
  // 研究資料
  s = b.g(16); b.add('checkpoint', 'L3.cp2', s + 2).add('holo', 'L3.crew', s + 8, 0, { log: 'crew.2a' }).e('jelly', s + 12);
  b.up(2); s = b.g(16); b.add('terminal', 'L3.dA', s + 7, 0, { log: 'L3.b', flag: 'L3.dataA', label: '下載研究資料 A' }).e('jelly', s + 12); b.up(2); s = b.g(10); b.e('parasite', s + 6); b.pit(3); s = b.g(20); b.p(s + 3, 3, 4).p(s + 8, 5, 6).add('terminal', 'L3.dB', s + 11, 5, { log: 'L3.c', flag: 'L3.dataB', label: '下載研究資料 B' }).e('flyer', s + 15).attic('L3.sec', s + 14, 5, 7); b.add('chest', 'L3.secC', s + 18, 5, { loot: 'a2', crystals: 60, parts: 3, secret: true }).add('terminal', 'L3.secT', s + 16, 5, { log: 'L3.s' });
  b.goal('L3.dA', '尋找研究資料 A').goal('L3.dB', '尋找研究資料 B');
  b.down(4); s = b.g(22); b.p(s, 2, 3).add('console', 'L3.flow', s + 9, 0, { needs: ['L3.dataA', 'L3.dataB'], puzzle: { type: 'circuit', title: '培養液能源導流', brief: '兩種能源不可混流：▲ 必須流向 ▲，● 必須流向 ●。', w: 5, h: 4, seed: 37, colors: 2 }, label: '調整能源流（需研究資料 A、B）' }).goal('L3.flow', '引導兩色能源流').door('L3.d2', s + 17, ['L3.flow']);
  // 發光植物
  s = b.g(30); b.talk('L3.plant', s + 2).add('deco', 'L3.p1', s + 6, 0, { deco: 'plant4' }).add('deco', 'L3.p2', s + 11, 0, { deco: 'plant2' }).add('deco', 'L3.p3', s + 16, 0, { deco: 'plant1' }).add('deco', 'L3.p4', s + 21, 0, { deco: 'plant0' }).add('terminal', 'L3.t2', s + 13, 0, { log: 'L3.d' }).e('parasite', s + 18);
  b.add('console', 'L3.seq', s + 24, 0, { puzzle: { type: 'sequence', title: '孢子抑制序列', brief: '依照植物發光的順序觸發抑制器。', answer: [4, 2, 1, 0], hints: ['研究員的筆記記載了植物發光的規律。', '走廊上的植物由入口向內排列，正是發光的順序。', '依序為：★ 紫星、■ 翠方塊、● 蒼圓、▲ 赤三角。'] }, label: '輸入抑制序列' }).goal('L3.seq', '以植物發光順序解除孢子封鎖').door('L3.d3', s + 28, ['L3.seq']);
  s = b.g(24); b.add('checkpoint', 'L3.cp3', s + 2).e('behemoth', s + 14).e('bomber', s + 18).e('jelly', s + 21).add('supply', 'L3.sup1', s + 6, 0, { loot: 'shield' });
  finale(b, 'L3', 'b3', 38, (a) => b.p(a + 8, 3, 4).p(a + 17, 3, 4).p(a + 26, 3, 4)); return b.build();
}

function level4() {
  const b = new Builder(4, '零重力能源區', '主反應爐外環', 'reactor', 'explore'); b.ceil = 2;
  let s = b.g(20); b.startAt = { x: s + 3, y: 18 }; b.talk('L4.in', s + 5).add('terminal', 'L4.t1', s + 11, 0, { log: 'L4.a' });
  // 低重力漂浮平台
  const z0 = b.x; s = b.g(8); b.hint('h.low', s + 2, '低重力區：空中按住跳躍可噴射推進，落地補充燃料'); let q = b.pit(40, 6); b.p(q + 4, 1, 4).p(q + 13, 3, 4).p(q + 21, 1, 3).p(q + 28, 5, 4).p(q + 35, 2, 3).e('flyer', q + 17, 2).e('jelly', q + 30, 5); b.p(q + 18, 8, 4).add('chest', 'L4.ch1', q + 19, 8, { crystals: 55, parts: 3, loot: 'c2', optional: true });
  s = b.g(14); b.zone('lowg', z0, b.x).add('checkpoint', 'L4.cp1', s + 5).e('flyer', s + 11);
  // 第一處重力切換
  s = b.g(14); b.talk('L4.flip', s + 1); const f0 = b.x; b.ceil = 7; s = b.g(8); b.add('gravity', 'L4.g1', s + 3, 0, { tall: 560 }); q = b.pit(12, 6); s = b.g(9); b.add('gravity', 'L4.g2', s + 4, 0, { tall: 560 }); b.zone('flip', f0, b.x); b.ceil = 2;
  s = b.g(14); b.add('checkpoint', 'L4.cp2', s + 2).e('scout', s + 9).e('turret', s + 12);
  // 能源傳輸（三個目標）
  s = b.g(26); b.add('holo', 'L4.h1', s + 5, 0, { log: 'L4.b' }).add('deco', 'L4.dv1', s + 11, 0, { deco: 'reactor' }).add('console', 'L4.laser', s + 16, 0, { puzzle: { type: 'laser', title: '反應爐能量傳輸', brief: '調整反射鏡，讓能量束依序通過三座指定設備 ◎。', w: 7, h: 5, seed: 41, targets: 3, turns: 4 }, label: '重新排列能源傳輸裝置', dialogue: 'L4.reactor' }).goal('L4.laser', '將反應爐能量送往三座設備').door('L4.d1', s + 23, ['L4.laser']);
  // 重力物體重排：平台隨重力方向升降
  s = b.g(10); b.add('checkpoint', 'L4.cp3', s + 3); const f1 = b.x; b.ceil = 7; s = b.g(8); b.hint('h.grav', s + 1, '重力也會移動漂浮貨櫃——注意它們的位置').add('gravity', 'L4.g3', s + 4, 0, { tall: 560 }); q = b.pit(9, 6); for (let i = 3; i < 6; i++) for (let y = 7; y < 9; y++) b.set(q + i, y, 0); b.set(q + 3, 6, T.HAZARD); b.set(q + 4, 6, T.HAZARD); b.set(q + 5, 6, T.HAZARD);
  s = b.g(5); q = b.pit(8, 6); s = b.g(8); b.add('gravity', 'L4.g4', s + 4, 0, { tall: 560 }).zone('flip', f1, b.x); b.ceil = 2; b.mp('L4.crate', q + 2, 1, 4, 0, 8, 260, 'gravity');
  s = b.g(16); b.e('jelly', s + 8).e('flyer', s + 12).add('supply', 'L4.sup1', s + 4, 0, { loot: 'heal' });
  // 垂直低重力井
  const z1 = b.x; s = b.g(26); b.zone('lowg', z1, b.x + 14).p(s + 5, 4, 4).p(s + 12, 7, 4).p(s + 4, 10, 4).e('flyer', s + 14, 6).e('jelly', s + 9, 7).attic('L4.sec', s + 8, 10, 7); b.add('chest', 'L4.secC', s + 13, 10, { loot: 'w2', crystals: 60, parts: 4, secret: true }).add('terminal', 'L4.secT', s + 10, 10, { log: 'L4.s' }); b.solid(s + 20, 1, 6, 9);
  b.up(9); s = b.g(14); b.add('switch', 'L4.over', s + 6, 0, { label: '啟動外環推進器', dialogue: 'L4.over' }).goal('L4.over', '登上推進井並啟動外環推進器'); b.down(9);
  s = b.g(9); b.p(s, 6, 3).p(s + 3, 3, 3); // 可由右側折返，避免略過開關後無法回頭
  s = b.g(26); b.arena('L4.ar1', s + 1, s + 24, [[['flyer', s + 8], ['flyer', s + 18], ['jelly', s + 13]], [['turret', s + 5], ['turret', s + 21], ['scout', s + 13]]]).p(s + 10, 3, 5).goal('L4.ar1', '清除外環守軍'); s = b.g(8); b.door('L4.d2', s + 5, ['L4.over', 'L4.ar1']);
  finale(b, 'L4', 'b4', 38, (a) => { b.zone('lowg', a, a + 38).p(a + 6, 4, 4).p(a + 16, 7, 5).p(a + 27, 4, 4); }); return b.build();
}

function level5() {
  const b = new Builder(5, '機甲武士軍團要塞', '軍械庫與製造工廠', 'armory', 'fortress'); b.ceil = 4;
  let s = b.g(24); b.startAt = { x: s + 3, y: 18 }; b.talk('L5.in', s + 5).add('terminal', 'L5.t1', s + 10, 0, { log: 'L5.a' }).e('lmech', s + 19);
  s = b.g(34); b.e('lmech', s + 10).e('hmech', s + 16).e('sniper', s + 30, 0).block(s + 21, 2, 2).p(s + 5, 3, 4);
  s = b.g(8); b.add('checkpoint', 'L5.cp1', s + 3).add('supply', 'L5.sup1', s + 6, 0, { loot: 'heal' });
  s = b.g(36); b.talk('L5.hack', s).arena('L5.ar1', s + 1, s + 34, [[['lmech', s + 22], ['lmech', s + 27]], [['hmech', s + 24], ['lmech', s + 28], ['medic', s + 31]], [['stealth', s + 10], ['lmech', s + 25]]]).add('hackturret', 'L5.ht1', s + 13).add('hackturret', 'L5.ht2', s + 22).block(s + 17, 2, 2).goal('L5.ar1', '突破第一封鎖區');
  // 輸送帶
  s = b.g(10); b.add('checkpoint', 'L5.cp2', s + 3).add('holo', 'L5.crew', s + 7, 0, { log: 'crew.3a' });
  s = b.g(16); for (let i = 2; i < 14; i++) b.set(s + i, b.gy, T.CONV_L); b.laser(s + 6, 0, 14, 0.9, 1.6, 0).laser(s + 11, 0, 14, 0.9, 1.6, 1.1);
  s = b.g(18); b.add('terminal', 'L5.t2', s + 4, 0, { log: 'L5.b' }).e('stealth', s + 12).p(s + 8, 3, 4).p(s + 13, 5, 4).add('chest', 'L5.ch1', s + 15, 5, { crystals: 70, parts: 4, loot: 'm2', optional: true });
  s = b.g(24); b.add('terminal', 'L5.t3', s + 4, 0, { log: 'L5.c' }).e('sniper', s + 19).add('console', 'L5.mfg', s + 12, 0, { puzzle: { type: 'code', title: '機甲製造系統', brief: '輸入四位數停工授權碼。', answer: '2864', hints: ['生產報表列出了各型號的數量。', '停工程序註明輸入順序：重型、狙擊、隱形、輕型。', '依序輸入 2、8、6、4。'] }, label: '破解製造系統' }).goal('L5.mfg', '破解機甲製造系統').door('L5.d1', s + 21, ['L5.mfg']);
  // 兵工廠：以控制台反轉輸送帶、搭建通路
  s = b.g(14); b.add('checkpoint', 'L5.cp3', s + 2).add('console', 'L5.belt', s + 9, 0, { puzzle: { type: 'sequence', title: '輸送帶排程', brief: '依零件組裝順序啟動輸送帶：先骨架，再動力，後裝甲，最後武裝。', answer: [2, 0, 1, 3], hints: ['第三份紀錄的末段記有零件代號。', '骨架是 ■，動力是 ▲。', '依序為 ■、▲、●、◆。'] }, label: '控制兵工廠輸送帶' }).goal('L5.belt', '啟動兵工廠輸送帶');
  s = b.pit(14, 6); b.groups.push({ flag: 'L5.belt', tiles: [...Array(5)].map((_, i) => ({ x: s + 1 + i, y: b.gy, t: T.CONV_R })).concat([...Array(5)].map((_, i) => ({ x: s + 8 + i, y: b.gy - 1, t: T.CONV_R }))) });
  s = b.g(14); b.cellar('L5.sec', s + 1, 8); b.add('card', 'L5.card', s + 7, -5, { label: '取得軍械庫通行卡', secret: true }).add('terminal', 'L5.secT', s + 10, -5, { log: 'L5.s' });
  s = b.g(34); b.arena('L5.ar2', s + 1, s + 32, [[['hmech', s + 24], ['lmech', s + 12], ['medic', s + 29]], [['stealth', s + 8], ['stealth', s + 24], ['sniper', s + 29]], [['elite', s + 22]]]).add('hackturret', 'L5.ht3', s + 16).p(s + 7, 3, 4).p(s + 21, 3, 4).goal('L5.ar2', '擊退巡邏小隊');
  s = b.g(22); b.add('checkpoint', 'L5.cp4', s + 2).add('switch', 'L5.reinf', s + 8, 0, { label: '關閉增援設備', dialogue: 'L5.reinf' }).goal('L5.reinf', '關閉敵人增援設備').add('chest', 'L5.vault', s + 14, 0, { loot: 'w4', crystals: 80, parts: 5, needs: ['L5.card'], label: '軍械庫保險櫃（需通行卡）', optional: true });
  s = b.g(16); b.add('console', 'L5.grid', s + 8, 0, { needs: ['L5.reinf'], puzzle: { type: 'power', title: '升降機供電', brief: '大型升降機需要大量電力。關閉增援後釋出的容量必須精準分配。', capacity: 20, devices: [{ id: 'lift', name: '大型升降機', cost: 9 }, { id: 'brake', name: '磁力煞車', cost: 4 }, { id: 'crane', name: '天車', cost: 5 }, { id: 'lamp', name: '警示系統', cost: 2 }, { id: 'forge', name: '鍛造爐', cost: 7 }, { id: 'cool', name: '冷卻迴路', cost: 5 }, { id: 'guard', name: '防護欄', cost: 3 }], rules: [{ k: 'need', id: 'lift' }, { k: 'requires', a: 'lift', b: 'brake' }, { k: 'atLeast', ids: ['crane', 'forge', 'cool'], n: 1 }, { k: 'exclude', a: 'crane', b: 'guard' }, { k: 'requires', a: 'cool', b: 'guard' }, { k: 'need', id: 'lamp' }], hints: ['升降機、磁力煞車與警示系統缺一不可，合計 15。', '剩餘 5 單位：鍛造爐裝不下，冷卻迴路又會牽動防護欄。', '選擇天車，並保持防護欄關閉。'] }, label: '分配升降機電力' }).goal('L5.grid', '為大型基地升降機供電');
  lift(b, 'L5.lift', 9, 'L5.grid'); s = b.g(20); b.e('elite', s + 13); b.down(5); s = b.g(10);
  finale(b, 'L5', 'b5', 38, (a) => b.p(a + 8, 3, 4).p(a + 25, 3, 4)); return b.build();
}

function level6() {
  const b = new Builder(6, '神秘的異次元空間', '座標：無法定義', 'dimension', 'dimension'); b.ceil = 0; b.gy = 18;
  let s = b.g(22); b.startAt = { x: s + 3, y: 18 }; b.talk('L6.in', s + 5).add('holo', 'L6.e1', s + 12, 0, { log: 'crew.1b' });
  // 相位橋
  s = b.g(10); b.talk('L6.phase', s + 1).add('phase', 'L6.p1', s + 5, 0, { tall: 300 });
  s = b.pit(8, 6); b.solid(s + 1, 0, 6, 1); for (let i = 1; i < 7; i++) b.set(s + i, b.gy, T.PHASE_B); s = b.g(7); b.add('phase', 'L6.p2', s + 3, 0, { tall: 300 }); s = b.pit(8, 6); for (let i = 1; i < 7; i++) b.set(s + i, b.gy, T.PHASE_A);
  s = b.g(18); b.add('checkpoint', 'L6.cp1', s + 3).e('stealth', s + 13).add('terminal', 'L6.t1', s + 8, 0, { log: 'L6.a' });
  // 平台重排
  s = b.g(10); b.add('switch', 'L6.shift', s + 5, 0, { label: '啟動空間重排', dialogue: 'L6.shift' }).goal('L6.shift', '啟動裝置重新排列空間');
  s = b.pit(22, 6); b.mp('L6.r1', s + 2, 9, 4, 0, -9, 260, 'flag', 'L6.shift').mp('L6.r2', s + 8, 12, 5, 0, -10, 260, 'flag', 'L6.shift').mp('L6.r3', s + 15, -3, 5, 0, 4, 260, 'flag', 'L6.shift');
  s = b.g(16); b.e('jelly', s + 8).e('flyer', s + 12).add('checkpoint', 'L6.cp2', s + 2);
  // 雙色光束
  s = b.g(24); b.add('deco', 'L6.prism', s + 6, 0, { deco: 'prism' }).add('console', 'L6.beam', s + 13, 0, { puzzle: { type: 'laser', title: '雙重光束', brief: '▲ 與 ● 兩道光束必須各自命中相同符號的接收器。', w: 7, h: 6, seed: 67, targets: 1, turns: 3, emitters: 2 }, label: '校準能源光束' }).goal('L6.beam', '連接兩道能源光束').door('L6.d1', s + 21, ['L6.beam']);
  // 重力反轉長廊
  s = b.g(10); b.add('checkpoint', 'L6.cp3', s + 3).add('holo', 'L6.e2', s + 7, 0, { log: 'crew.2b' }); const f = b.x; b.ceil = 8; s = b.g(7); b.add('gravity', 'L6.g1', s + 3, 0, { tall: 520 }); b.pit(11, 6); s = b.g(6); b.add('gravity', 'L6.g2', s + 3, 0, { tall: 520 }); const h = b.g(5); for (let i = 1; i < 4; i++) b.set(h + i, 7, T.HAZARD); s = b.g(6); b.add('gravity', 'L6.g3', s + 3, 0, { tall: 520 }); b.pit(9, 6); s = b.g(8); b.add('gravity', 'L6.g4', s + 4, 0, { tall: 520 }).zone('flip', f, b.x); b.ceil = 0;
  s = b.g(30); b.add('checkpoint', 'L6.cp4', s + 2).arena('L6.ar1', s + 5, s + 28, [[['stealth', s + 12], ['stealth', s + 23]], [['elite', s + 20], ['warden', s + 24]]]).p(s + 13, 3, 6).goal('L6.ar1', '擊退折疊的回聲');
  // 相位攀登
  s = b.g(26); b.add('phase', 'L6.p3', s + 3, 0, { tall: 700 }); const rows = [[7, 2, T.PHASE_A], [11, 5, T.PHASE_A], [16, 7, T.ONEWAY]] as const; for (const [x, hh, t] of rows) for (let i = 0; i < 4; i++) b.set(s + x + i, b.gy - hh, t); b.add('phase', 'L6.p4', s + 18, 7, { tall: 200 }); for (let i = 0; i < 4; i++) { b.set(s + 21 + i, b.gy - 9, T.PHASE_B); }
  b.solid(s + 25, 1, 1, 10); b.attic('L6.sec', s + 6, 9, 7); b.set(s + 6, b.gy - 9, T.SOLID); b.p(s + 3, 9, 3); b.p(s + 1, 6, 2); for (let i = 0; i < 3; i++) b.set(s + 1 + i, b.gy - 3, T.PHASE_B); b.add('chest', 'L6.secC', s + 10, 9, { loot: 's2', crystals: 90, parts: 5, secret: true, skin: 'gold' }).add('terminal', 'L6.secT', s + 8, 9, { log: 'L6.s' });
  b.up(10); s = b.g(20); b.add('holo', 'L6.mem', s + 5, 0, { log: 'L6.m', label: '觀察幾何投影' }).e('stealth', s + 9).add('console', 'L6.sym', s + 13, 0, { puzzle: { type: 'sequence', title: '記憶之門', brief: '輸入投影中圖形出現的順序。', answer: [3, 0, 4, 1, 3], hints: ['旁邊的幾何投影會依序顯示圖形，可反覆觀看。', '第一個與最後一個符號相同。', '依序為 ◆、▲、★、●、◆。'] }, label: '輸入符號順序' }).goal('L6.sym', '記住並輸入符號順序').door('L6.d2', s + 17, ['L6.sym']);
  b.down(6); s = b.g(20); b.add('holo', 'L6.e3', s + 5, 0, { log: 'crew.3b' }).add('chest', 'L6.ch1', s + 10, 0, { crystals: 80, parts: 4, loot: 'm3', optional: true }).e('elite', s + 15); b.down(2);
  finale(b, 'L6', 'b6', 38, (a) => b.p(a + 7, 3, 4).p(a + 27, 3, 4).add('phase', 'L6.pa', a + 5, 0, { tall: 220 }).add('phase', 'L6.pb', a + 18, 0, { tall: 220 }).add('phase', 'L6.pc', a + 32, 0, { tall: 220 }), '穿越裂隙'); return b.build();
}

function level7() {
  const b = new Builder(7, '遠古文明核心', '先行者神殿', 'temple', 'temple'); b.ceil = 3;
  let s = b.g(30); b.startAt = { x: s + 3, y: 18 }; b.talk('L7.in', s + 6).add('terminal', 'L7.t1', s + 14, 0, { log: 'L7.a', label: '解讀遠古文字' }).add('deco', 'L7.s1', s + 20, 0, { deco: 'statue' }).e('elite', s + 25);
  s = b.g(12); b.add('checkpoint', 'L7.cp1', s + 3).add('terminal', 'L7.i1', s + 8, 0, { log: 'L7.i1', label: '查看銘文・壹' });
  // 第一封印：能源傳輸
  s = b.g(28); b.talk('L7.seal1', s + 1).e('hmech', s + 9).e('sniper', s + 24).add('console', 'L7.s1c', s + 17, 0, { puzzle: { type: 'circuit', title: '第一重封印・能源傳輸', brief: '兩道能源各自點亮兩座能源柱，不可混流。', w: 6, h: 5, seed: 71, colors: 2, sinks: 2 }, label: '第一重封印' }).goal('L7.s1c', '解除第一重封印：能源傳輸').door('L7.d1', s + 26, ['L7.s1c']);
  s = b.pit(18, 6); b.mp('L7.m1', s + 1, 0, 3, 4, 3, 120).mp('L7.m2', s + 14, 3, 3, -4, -2, 120); s = b.g(16); b.add('checkpoint', 'L7.cp2', s + 2).add('terminal', 'L7.i2', s + 7, 0, { log: 'L7.i2', label: '查看銘文・貳' }).e('stealth', s + 12);
  b.up(2); s = b.g(8); b.up(2); s = b.g(22); b.add('terminal', 'L7.i3', s + 5, 0, { log: 'L7.i3', label: '查看銘文・參' }).e('elite', s + 15).p(s + 6, 3, 3).p(s + 10, 5, 4).attic('L7.sec', s + 14, 5, 7); b.add('chest', 'L7.secC', s + 18, 5, { loot: 'c4', crystals: 100, parts: 6, secret: true }).add('terminal', 'L7.secT', s + 16, 5, { log: 'L7.s' });
  // 第二封印：符號排列
  s = b.g(18); b.add('console', 'L7.s2c', s + 9, 0, { puzzle: { type: 'sequence', title: '第二重封印・符號排列', brief: '以三段銘文的順序，喚醒六個符號。', answer: [5, 1, 0, 4, 2, 3], hints: ['神殿中有三段銘文，各藏有兩個符號。', '銘文以壹、貳、參的順序相接。', '依序為 ✚、●、▲、★、■、◆。'] }, label: '第二重封印' }).goal('L7.s2c', '解除第二重封印：遠古符號').door('L7.d2', s + 15, ['L7.s2c']); b.down(4);
  s = b.g(34); b.add('checkpoint', 'L7.cp3', s + 1).arena('L7.ar1', s + 4, s + 32, [[['elite', s + 22], ['medic', s + 29]], [['hmech', s + 12], ['hmech', s + 24], ['warden', s + 18]], [['elite', s + 14], ['stealth', s + 25]]]).p(s + 10, 3, 4).p(s + 22, 3, 4).goal('L7.ar1', '通過證人的試煉');
  // 第三封印：三座裝置同步
  s = b.g(48); b.talk('L7.seal3', s + 2).add('timer', 'L7.y1', s + 8, 0, { flag: 'L7.yf1', time: 22, label: '啟動防禦裝置・日' }); b.p(s + 12, 3, 4).p(s + 17, 5, 4).p(s + 22, 7, 6).add('timer', 'L7.y2', s + 25, 7, { flag: 'L7.yf2', time: 22, label: '啟動防禦裝置・月' }).p(s + 30, 4, 4).add('timer', 'L7.y3', s + 40, 0, { flag: 'L7.yf3', time: 22, label: '啟動防禦裝置・星' }).add('supply', 'L7.sup1', s + 4, 0, { loot: 'shield' }).add('chest', 'L7.ch1', s + 32, 4, { crystals: 90, parts: 5, loot: 's3', optional: true });
  b.syncs.push({ flags: ['L7.yf1', 'L7.yf2', 'L7.yf3'], done: 'L7.sync' }); b.goal('L7.sync', '解除第三重封印：22 秒內啟動日、月、星三座裝置').door('L7.d3', s + 45, ['L7.sync', 'L7.s1c', 'L7.s2c']);
  finale(b, 'L7', 'b7', 40, (a) => b.p(a + 8, 3, 4).p(a + 27, 3, 4), '進入最終神殿'); return b.build();
}

function level8() {
  const b = new Builder(8, '最終守護者之殿', '永恆星核', 'sanctum', 'temple'); b.ceil = 0;
  let s = b.g(40); b.startAt = { x: s + 3, y: 18 }; b.talk('L8.in', s + 5).add('checkpoint', 'L8.cp0', s + 8).add('terminal', 'L8.t1', s + 12, 0, { log: 'L8.a' }).add('station', 'L8.st', s + 17).add('supply', 'L8.sup1', s + 21, 0, { loot: 'heal' }).add('supply', 'L8.sup2', s + 23, 0, { loot: 'shield' }).add('supply', 'L8.sup3', s + 25, 0, { loot: 'cell' }).add('terminal', 'L8.t2', s + 29, 0, { log: 'L8.b' }).add('deco', 'L8.s1', s + 34, 0, { deco: 'statue' });
  // 隱藏：先行者之間
  s = b.g(16); b.cellar('L8.sec', s + 2, 9); b.add('chest', 'L8.secC', s + 12, -5, { loot: 's4', crystals: 120, parts: 6, secret: true }).add('terminal', 'L8.secT', s + 8, -5, { log: 'L8.s' }).add('chest', 'L8.ch1', s + 10, -5, { crystals: 80, parts: 4, optional: true });
  s = b.g(8); b.add('checkpoint', 'L8.cpB', s + 3);
  const a = b.g(44); b.boss('L8.boss', a + 1, a + 42, 'omega', a + 30); b.p(a + 5, 3, 6).p(a + 13, 3, 3).p(a + 17, 5, 8).p(a + 26, 3, 3).p(a + 31, 3, 6); b.add('console', 'oc1', a + 8, 3).add('console', 'oc2', a + 21, 5).add('console', 'oc3', a + 34, 3); b.goal('L8.boss', '擊敗終焉守護者・奧米伽');
  s = b.g(22); b.add('core', 'L8.core', s + 12, 0, { needs: ['L8.boss'] }).goal('L8.core', '接觸永恆星核'); return b.build();
}
const makers = [level1, level2, level3, level4, level5, level6, level7, level8]; const cache: LevelDef[] = [];
export const getLevel = (id: number): LevelDef => (cache[id] ??= addExtras(makers[id - 1]()));
export const LEVEL_COUNT = LEVELS;
export const LEVEL_NAMES = ['破碎的降落區', '鋼鐵防禦走廊', '失控的生物研究中心', '零重力能源區', '機甲武士軍團要塞', '神秘的異次元空間', '遠古文明核心', '最終守護者之殿'];
/** 全遊戲可收集總數（完成度統計用） */
export function totals() { let secrets = 0, chests = 0, logs = 0, puzzles = 0; for (let i = 1; i <= 8; i++) { const l = getLevel(i); secrets += l.secrets.length; for (const p of l.props) { if (p.kind === 'chest') chests++; if (p.log) logs++; if (p.puzzle && !p.id.startsWith('oc') || p.kind === 'socket') puzzles++; } puzzles += l.syncs.length; } return { secrets, chests, logs, puzzles }; }
