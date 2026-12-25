import { svg } from "lit-html";
import { unsafeSVG } from "lit-html/directives/unsafe-svg.js";

// 仅用内置绘图数据，导航页无需实例化 82 个组件。
const blue = "var(--art)",
  pale = "var(--pale)",
  deep = "var(--dark-art)",
  white = "var(--paper)";
const rect = (x: number, y: number, w: number, h: number, c = blue, r = 4, b = "none") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}" stroke-width="1.6"/>`;
const dot = (x: number, y: number, r: number, c = blue) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line = (d: string, c = blue, w = 2) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}"/>`;
const txt = (s: string, y = 56, n = 27, x = 80, c = blue) =>
  `<text x="${x}" y="${y}" font-family="Segoe UI,sans-serif" text-anchor="middle" font-size="${n}" font-weight="600" fill="${c}">${s}</text>`;
const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");
const paper = rect(30, 17, 100, 66, white, 6, pale);
const rows = repeat(3, (i) => rect(57, 30 + i * 16, 53 - i * 6, 5, i ? pale : blue));
const pill = rect(34, 34, 92, 32, white, 6, blue);
const check = line("M71 50l6 6 12-13", "white", 3);
const calendar =
  rect(46, 19, 68, 62, white, 7, pale) +
  rect(46, 19, 68, 16) +
  line("M61 14v10M99 14v10", deep, 4) +
  repeat(8, (i) =>
    rect(54 + (i % 4) * 14, 44 + Math.floor(i / 4) * 16, 9, 9, i === 5 ? blue : pale, 2),
  );
const clock =
  dot(80, 50, 31, pale) + dot(80, 50, 26, white) + line("M80 33v17l12 7", blue, 4) + dot(80, 50, 3);
const colors = ["#a8caff", "#6c9ffd", "#427cfa", "#2956c2"];
const picture =
  rect(37, 21, 86, 58, pale, 6) +
  dot(101, 38, 7, "#ffc453") +
  '<path d="M38 74 66 41 84 63 94 54 122 78H39Z" fill="#4e87ff"/>';
const ring = dot(80, 50, 28, blue) + dot(80, 50, 21, white);
const tree =
  line("M47 28v44h19M48 51h18", pale) +
  rect(40, 21, 39, 12) +
  rect(65, 45, 46, 12, "#95baff") +
  rect(65, 67, 54, 12, pale);
const small = (drawing: string, x = 40, y = 25, scale = 0.5) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${drawing}</g>`;
const arrow = line("M104 47l5 5 5-5");
const field = pill + rect(43, 47, 40, 6, pale);
const pick = field + arrow;
const tab = paper + rect(32, 18, 96, 16) + line("M60 35v45m35-45v45M32 50h96M32 66h96", pale);
const baseMsg = dot(43, 50, 10) + txt("i", 54, 13, 43, "white") + rect(61, 47, 51, 6);
const popup =
  rect(33, 17, 94, 46, white, 6, pale) +
  rect(44, 29, 63, 5, blue) +
  rect(44, 40, 45, 4, pale) +
  rect(92, 48, 25, 9);
const art: Record<string, string> = {
  calendar,
  tree,
  autocomplete:
    rect(34, 19, 92, 24, white, 4, blue) +
    rect(43, 28, 43, 6, pale) +
    rect(34, 47, 92, 34, white, 4, pale) +
    rect(43, 55, 32, 5) +
    rect(43, 68, 42, 5, pale),
  cascader:
    paper +
    line("M80 19v61", pale) +
    rect(36, 25, 38, 14) +
    rect(86, 25, 38, 14, pale) +
    rect(86, 44, 38, 14) +
    rect(36, 44, 38, 14, pale),
  "date-picker-panel": calendar,
  "date-picker": field + small(calendar, 80, 33, 0.34),
  "datetime-picker": small(calendar, 0, 6, 0.82) + small(clock, 52, 33, 0.56),
  form:
    paper +
    repeat(
      3,
      (i) =>
        rect(41, 30 + i * 15, 17, 5, "#a4bcff") +
        rect(64, 27 + i * 15, 53, 11, white, 3, i ? pale : blue),
    ),
  input: field + line("M87 42v16"),
  select: pick,
  "select-v2":
    small(pick, -2, -12, 1) +
    repeat(3, (i) => rect(38, 60 + i * 9, 61 - i * 9, 4, pale)) +
    line("M119 60v13", blue, 4),
  "time-picker": clock,
  "time-select": field + small(clock, 78, 32, 0.36),
  transfer:
    rect(21, 21, 40, 58, white, 4, pale) +
    rect(99, 21, 40, 58, white, 4, pale) +
    line("M67 43h25l-6-6M93 57H68l6 6") +
    repeat(
      3,
      (i) =>
        rect(28, i * 13 + 30, 25, 6, i === 1 ? blue : pale) +
        rect(106, i * 13 + 30, 25, 6, i === 1 ? pale : blue),
    ),
  "tree-select": small(pick, 0, -18, 1) + small(tree, 24, 30, 0.7),
  collapse:
    paper +
    repeat(
      3,
      (i) =>
        rect(39, 26 + i * 20, 82, 10, i === 1 ? blue : pale) +
        txt("+", 35 + i * 20, 12, 113, i === 1 ? "white" : deep),
    ),
  descriptions: tab + rect(31, 18, 30, 62, "#84aefb"),
  "infinite-scroll": paper + rows + line("M80 61v19m-7-6 7 7 7-7"),
  table: tab,
  "table-v2": tab + rect(121, 35, 5, 44, pale) + rect(121, 43, 5, 19, blue),
  tour: rect(20, 17, 120, 66, pale) + rect(30, 27, 32, 14) + small(popup, 41, 23, 0.7),
  "tree-v2": tree + rect(123, 22, 5, 53, pale) + rect(123, 36, 5, 19),
  affix: paper + rows + rect(20, 18, 120, 18) + dot(115, 27, 4, "white"),
  dropdown:
    rect(44, 17, 72, 22) +
    line("M95 26l4 4 4-4", "white") +
    rect(44, 45, 72, 38, white, 5, pale) +
    rect(52, 54, 43, 5) +
    rect(52, 67, 50, 5, pale),
  menu:
    paper +
    rect(30, 17, 28, 66, pale) +
    rect(30, 29, 28, 13) +
    rect(71, 29, 47, 5) +
    rect(71, 43, 35, 4, pale),
  "page-header":
    line("M36 41l-9 9 9 9m-9-9h25", blue, 3) + rect(65, 38, 2, 24, pale) + rect(78, 46, 56, 8),
  alert: rect(19, 31, 122, 38, pale, 5) + baseMsg + txt("×", 55, 14, 126),
  dialog: rect(19, 14, 122, 72, pale) + popup + rect(39, 66, 81, 6, pale),
  message: rect(18, 32, 124, 36, white, 18, pale) + baseMsg + txt("×", 55, 14, 126),
  "message-box":
    paper + small(baseMsg, 9, 3, 0.8) + rect(88, 62, 29, 12) + rect(53, 62, 29, 12, pale),
  notification:
    rect(21, 22, 118, 56, white, 7, pale) +
    dot(41, 43, 9) +
    rect(60, 37, 53, 6) +
    rect(60, 51, 63, 4, pale) +
    rect(60, 61, 44, 4, pale),
  popconfirm: popup + rect(58, 73, 44, 12, pale),
  popover:
    rect(41, 12, 78, 49, white, 4, pale) +
    rect(52, 23, 43, 7) +
    rect(52, 39, 53, 5, pale) +
    rect(58, 70, 44, 16),
  tooltip:
    rect(34, 18, 92, 32, deep, 6) +
    rect(74, 43, 12, 12, deep, 2) +
    rect(47, 31, 65, 5, white) +
    rect(53, 65, 54, 17, pale),
  button:
    rect(31, 30, 98, 40, blue, 9) +
    txt("Button", 56, 16, 80, "white") +
    '<path d="m105 55 18 12-10 1-5 9z" fill="#183f99" stroke="white" stroke-width="2"/>',
  border:
    rect(37, 22, 84, 54, white, 7, blue) +
    '<rect x="46" y="31" width="66" height="36" rx="4" stroke="#92b4ff" stroke-width="2" stroke-dasharray="4 4" fill="none"/>',
  color:
    repeat(
      4,
      (i) =>
        `<g transform="rotate(${i * 23 - 32} 78 68)">${rect(63, 13, 30, 68, colors[i], 5, "white")}</g>`,
    ) + dot(78, 69, 4, "white"),
  container: rect(26, 17, 108, 16) + rect(26, 39, 28, 45, "#8eb5ff") + rect(60, 39, 74, 45, pale),
  icon: dot(80, 49, 34, pale) + txt("✦", 65, 49),
  layout: repeat(3, (i) => rect(24 + 39 * i, 23, 33, 54, colors[i])),
  link: line(
    "M76 60l-8 8a13 13 0 0 1-18-18l15-15q9-8 18 0M84 40l8-8a13 13 0 0 1 18 18L95 65q-9 8-18 0M67 59l26-20",
    blue,
    6,
  ),
  text: txt("Aa", 64, 42) + rect(50, 73, 60, 3, pale),
  typography: txt("Tt", 61, 39) + rect(42, 70, 76, 4, pale) + rect(42, 78, 55, 4, pale),
  scrollbar: paper + rows + rect(119, 24, 5, 51, pale) + rect(119, 28, 5, 24),
  space:
    rect(29, 31, 38, 38) +
    rect(93, 31, 38, 38) +
    line("M70 50h20M75 45l-5 5 5 5m10-10 5 5-5 5", deep),
  splitter: rect(25, 22, 49, 56, pale) + rect(86, 22, 49, 56, pale) + rect(78, 20, 4, 60),
  "config-provider": txt("⚙", 68, 54),
  checkbox:
    rect(43, 35, 30, 30) +
    line("M50 50l6 6 10-12", "white", 3) +
    rect(87, 35, 30, 30, white, 4, blue),
  switch: rect(42, 30, 76, 40, blue, 20) + dot(98, 50, 15, "white"),
  radio:
    dot(57, 50, 16) + dot(57, 50, 7, "white") + dot(103, 50, 16, pale) + dot(103, 50, 13, white),
  slider:
    rect(19, 47, 122, 6, pale) + rect(19, 47, 81, 6) + dot(100, 50, 11) + dot(100, 50, 7, white),
  rate: txt("★ ★ ★", 58, 25),
  mention: txt("@", 64, 44),
  "input-number": pill + txt("−   5   +", 56, 17),
  "input-otp": repeat(
    4,
    (i) => rect(26 + i * 28, 33, 23, 34, white, 5, i === 3 ? blue : pale) + dot(37 + i * 28, 50, 3),
  ),
  "input-tag":
    pill + rect(42, 40, 32, 20, pale) + rect(79, 40, 27, 20, pale) + txt("×", 55, 12, 67),
  "color-picker":
    rect(55, 25, 50, 50, white, 6, pale) + rect(61, 31, 38, 38) + line("M74 47l6 6 6-6", "white"),
  "color-picker-panel": paper + repeat(4, (i) => rect(38 + i * 21, 26, 19, 46, colors[i], 2)),
  upload: line("M46 56v19h68V56M80 62V22M65 37l15-15 15 15", blue, 5),
  avatar: dot(80, 49, 33, pale) + dot(80, 39, 12) + line("M59 70q21-33 42 0", blue, 7),
  badge:
    rect(53, 30, 51, 43, pale, 7) + dot(106, 29, 13, "#f26e79") + txt("8", 34, 14, 106, "white"),
  card: paper + rect(39, 27, 82, 24, pale) + rect(39, 59, 48, 5) + rect(39, 69, 70, 4, pale),
  carousel:
    rect(16, 28, 128, 44, pale) +
    rect(41, 20, 78, 60) +
    txt("‹      ›", 57, 22, 80, "white") +
    repeat(3, (i) => dot(69 + i * 11, 87, 2.6, i === 1 ? blue : pale)),
  image: picture,
  empty: txt("◇", 62, 48) + rect(50, 76, 60, 4, pale),
  result: dot(80, 48, 26) + check,
  progress: ring + txt("78%", 55, 14),
  skeleton: paper + dot(46, 34, 9, pale) + rows,
  tag: rect(42, 34, 76, 32, pale) + txt("Tag ×", 55, 15),
  timeline: line("M50 22v55", pale) + rows + repeat(3, (i) => dot(50, 32 + i * 16, 4)),
  statistic: txt("1,280", 58, 26) + line("M46 69h60l12-10", blue),
  segmented:
    rect(24, 32, 112, 36, pale) + rect(64, 35, 33, 30) + txt("A   B   C", 55, 15, 80, deep),
  pagination: repeat(
    3,
    (i) =>
      rect(29 + i * 35, 35, 30, 30, i === 1 ? blue : pale) +
      txt(String(i + 1), 55, 14, 44 + i * 35, i === 1 ? "white" : deep),
  ),
  steps:
    line("M39 50h80", pale, 4) +
    repeat(
      3,
      (i) =>
        dot(37 + i * 43, 50, 13, i === 2 ? pale : blue) +
        txt(String(i + 1), 55, 13, 37 + i * 43, "white"),
    ),
  breadcrumb: txt("首页 / 列表", 56, 15),
  backtop: dot(80, 50, 26) + line("M80 64V37M68 49l12-12 12 12", "white", 3),
  anchor: line("M48 22v56", pale, 3) + rows + dot(48, 49, 4),
  tabs: paper + rect(31, 18, 98, 17, pale) + rect(38, 33, 28, 3) + rect(43, 50, 66, 5, pale),
  loading: ring + rect(75, 18, 36, 27, "var(--tint)", 0),
  divider: line("M17 50h41m44 0h41", blue) + txt("A", 57, 20),
  watermark: repeat(3, (i) => txt("Civic UI", 31 + 23 * i, 13, 80, i === 1 ? blue : "#97b8fa")),
  drawer: paper + rect(85, 18, 45, 64, blue, 4),
};
export function preview(key: string) {
  const image = art[key] ?? paper;
  return svg`<svg viewBox="0 0 160 100">${unsafeSVG(image)}</svg>`;
}
