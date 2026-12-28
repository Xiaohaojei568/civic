export const buttonTypes = ["default", "primary", "success", "warning", "danger", "info", "text"] as const;
export const buttonSizes = ["small", "default", "large"] as const;
export const nativeTypes = ["button", "submit", "reset"] as const;

export function option<T extends string>(value: string | null, choices: readonly T[]) {
  const normalized = value?.trim().toLowerCase();
  return choices.find((item) => item === normalized) ?? "";
}

export function flag(value: string | null) {
  return value !== null && value.trim().toLowerCase() !== "false";
}
