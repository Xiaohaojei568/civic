export type ProgressColor =
  | string
  | { color: string; percentage: number }[]
  | ((percent: number) => string);
export function progressColor(
  { color, status }: { color?: ProgressColor; status?: string },
  percent: number,
) {
  if (typeof color === "function") return color(percent);
  if (Array.isArray(color)) {
    const stop =
      color.filter((s) => s.percentage >= percent).sort((a, b) => a.percentage - b.percentage)[0] ??
      color.at(-1);
    return stop?.color ?? "";
  }
  return color || (status ? `var(--csdn-color-${status === "exception" ? "danger" : status})` : "");
}
