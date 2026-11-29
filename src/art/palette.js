/*
 * PALETTE — 62색 (아트사운드팀, 개정 v3 · task#305 원자 교체). 자동 생성: game/src/art/dev/build_atomic.py
 * 원본 game/src/art/dev/palette_v2.json. 0 윤곽, 1~30 캐릭터·소품, 31~52 1막 낮 배경, 53~58 하늘 전용(해질녘·밤), 59~61 UI 예약.
 * 인덱스 문자 0-9a-zA-Z 62개(SPRITES 행 문자열과 같은 순서). 색 이름은 내부용 재질 띠 이름이다.
 */
var PALETTE = [
  "#1e1a2e", // 0 outline
  "#a0614f", // 1 skin
  "#d58d6c", // 2 skin
  "#f1b98f", // 3 skin
  "#ffe0bf", // 4 skin
  "#4f3036", // 5 hair
  "#7a4b3f", // 6 skin
  "#5a3826", // 7 cardboard
  "#f3d494", // 8 cardboard
  "#fffaf0", // 9 paper
  "#4a1c2e", // a cloth_red
  "#84243a", // b cloth_red
  "#c33a3e", // c cloth_red
  "#ea6a4f", // d cloth_red
  "#ff9e7a", // e cloth_red
  "#4f2f78", // f cloth_purple
  "#7a4aa8", // g cloth_purple
  "#a675cf", // h cloth_purple
  "#d2a8ea", // i cloth_purple
  "#2f5394", // j cloth_blue
  "#4e83c8", // k cloth_blue
  "#3d8b46", // l green
  "#6fb551", // m green
  "#7a8599", // n silver
  "#aab4c4", // o silver
  "#dde3ec", // p silver
  "#2a1b1c", // q hair
  "#b8452b", // r fire
  "#ec7d2c", // s fire
  "#ffbd3e", // t fire
  "#fff07a", // u fire
  "#8abfdc", // v bg_sky_day
  "#6c95a0", // w bg_far
  "#7caabb", // x bg_far
  "#5b7f64", // y bg_leaves
  "#729462", // z bg_leaves
  "#9fb973", // A bg_leaves
  "#63865e", // B bg_grass
  "#888857", // C bg_grass
  "#91a868", // D bg_grass
  "#8d633c", // E bg_trunk
  "#ad7d4e", // F bg_trunk
  "#e9c089", // G bg_trunk
  "#7e5733", // H bg_road
  "#bd8e5c", // I bg_road
  "#d29c65", // J bg_road
  "#d2b592", // K bg_paper
  "#f0e0c3", // L bg_paper
  "#8b764e", // M bg_rock
  "#b5997b", // N bg_rock
  "#c49243", // O bg_sun
  "#f8c45c", // P bg_sun
  "#f4ca74", // Q bg_flower
  "#c2b7da", // R sky_dusk
  "#e1c0a2", // S sky_dusk
  "#deaeb4", // T sky_dusk
  "#313b4e", // U sky_night
  "#435163", // V sky_night
  "#5d6c77", // W sky_night
  "#ffe14d", // X UI 예약
  "#5ff2c8", // Y UI 예약
  "#ff4d6d"  // Z UI 예약
];
// 인덱스 문자 62자(계약 v2). 쓸 수 있는 것은 앞 PALETTE.length자(지금 62색 → 0-9a-zA-Z 전부). 범위 검사는 draw.js artDecodeRow.
var PALETTE_KEYS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
function PAL(ch) { return PALETTE[PALETTE_KEYS.indexOf(ch)]; }
if (typeof module !== "undefined" && module.exports) { module.exports = { PALETTE: PALETTE, PALETTE_KEYS: PALETTE_KEYS, PAL: PAL }; }
