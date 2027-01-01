/** 攝影機參數。距離單位為世界像素；view 為畫面可見高度，越小角色越大 */
export const CAM = {
  view: { closest: 460, near: 530, std: 600, far: 720 },
  /** 有戰鬥資訊時至少看得到的高度，以及可拉遠的上限 */ fight: { closest: 600, near: 660, std: 720, far: 720 }, max: 860,
  /** 直向或窄螢幕至少看得到的寬度 */ minWidth: 600,
  /** 腳底位於畫面中心下方的比例 */ foot: 0.2,
  /** 面向與速度的預讀 */ face: 55, lead: 0.3, leadMax: 150, leadRate: 2.4, turnDelay: 0.24,
  /** 跳躍時，上升未超過此高度不移動鏡頭 */ jumpBand: 175,
  follow: 7, vertical: 5, zoomRate: 2.2,
  /** 高速移動時拉遠；近身戰鬥時推近 */ fast: 1.06, close: 0.95, closeRange: 260, threatRange: 700,
  /** 按住上／下查看的延遲與距離 */ peekDelay: 0.45, peek: 150,
  /** 魔王：兩者之外的留白 */ bossPad: 190,
  event: { time: 1.5, maxDist: 2600, cancelMove: 110 }, intro: 0.74,
};
