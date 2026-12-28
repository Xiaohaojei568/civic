const keys = [];
const nodes = Array.from({ length: 100 }, (_, i) => ({
  id: i,
  label: "项目 " + (i + 1),
  children: Array.from({ length: 20 }, (_, j) => ({
    id: i + "-" + j,
    label: "任务 " + (j + 1),
  })),
}));
