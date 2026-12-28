import Schema from "async-validator";
import type { RuleItem } from "async-validator";
import type { Row } from "../../utils/CsdnElement";

export type FormItemProp = string | string[];
export type FormItemValidateState = "" | "validating" | "success" | "error";
export type FormValidationResult = Promise<boolean>;
export interface ValidateError {
  message: string;
  field: string;
  fieldValue: unknown;
}
export type ValidateFieldsError = Record<string, ValidateError[]>;
export type FormValidateCallback = (valid: boolean, fields?: ValidateFieldsError) => void | Promise<void>;
type Done = (error?: Error | string | (Error | string)[]) => void;
type Validator = (
  rule: FormRule & { field: string; fullField: string },
  value: any,
  callback: Done,
  model: Row,
  options: Row,
) => unknown;
export interface FormRule {
  required?: boolean;
  type?: "number" | "integer" | "float" | "email" | "string" | "array" | "boolean" | "date" |
    "url" | "hex" | "enum" | "pattern" | "object" | "regexp" | "method" | "any";
  min?: number;
  max?: number;
  len?: number;
  enum?: unknown[];
  whitespace?: boolean;
  pattern?: string | RegExp;
  message?: string | (() => string);
  trigger?: string | string[];
  transform?: (value: any) => any;
  fields?: FormRules;
  defaultField?: FormRule | FormRule[];
  validator?: Validator;
  asyncValidator?: Validator;
}
export type FormItemRule = FormRule;
type ChildPath<T> = T extends readonly (infer U)[] ? `${number}` | `${number}.${ChildPath<U>}`
  : T extends object ? { [K in keyof T & string]: K | `${K}.${ChildPath<T[K]>}` }[keyof T & string] : never;
export type FormRules<T = string> = Partial<Record<T extends string ? T : ChildPath<T>, FormRule | FormRule[]>>;
export type FormInstance = Pick<HTMLElementTagNameMap["csdn-form"],
  "validate" | "validateField" | "resetFields" | "clearValidate" | "getField" | "fields" |
  "scrollToField" | "setInitialValues" | "rules" | "model">;
export type FormItemInstance = Pick<HTMLElementTagNameMap["csdn-form-item"],
  "validate" | "clearValidate" | "resetField" | "setInitialValue" | "validateState" |
  "validateMessage" | "fieldValue" | "prop" | "size" | "focus">;
export type FormItemContext = FormItemInstance;

export const fieldKey = (path: FormItemProp) =>
  (Array.isArray(path) ? path.join(".") : path).replace(/\[(\d+)\]/g, ".$1");
export function lookup(data: Row, key: string): { value: any } | undefined {
  if (Object.hasOwn(data, key)) return { value: data[key] };
  let item = data;
  for (const part of key.split(".")) {
    if (item == null || !Object.hasOwn(item, part)) return;
    item = item[part];
  }
  return { value: item };
}
// 逐层复制发生变化的分支，保留模型中未在表单里展示的字段。
export function assignField(data: Row, key: string, value: any) {
  const parts = Object.hasOwn(data, key) ? [key] : key.split(".");
  if (parts.some(k => !k || ["__proto__", "prototype", "constructor"].includes(k))) return;
  for (const [index, part] of parts.slice(0, -1).entries()) {
    const child = data[part];
    data = data[part] = Array.isArray(child) ? [...child] :
      child == null && /^\d+$/.test(parts[index + 1]) ? [] : { ...child };
  }
  data[parts.at(-1)!] = value;
}

function adapt(rule: FormRule, model: Row, invalid: string): RuleItem {
  const { trigger, validator, asyncValidator, ...rest } = rule;
  const custom = asyncValidator ?? validator;
  const result = rest as RuleItem;
  if (!result.message) delete result.message;
  if (!custom) return result;
  // 保留原有 (value, model) 简写。标准回调和 asyncValidator 按规则、值、回调顺序调用。
  result.validator = (context, value, callback, _, options) => {
    let settled = false;
    const done: Done = error => {
      if (settled) return;
      settled = true;
      (callback as Done)(error);
    };
    const finish = (reason: unknown) => {
      if (reason === false) done(new Error(invalid));
      else if (typeof reason === "string" || reason instanceof Error || Array.isArray(reason)) done(reason);
      else done();
    };
    try {
      const legacy = !asyncValidator && custom.length < 3;
      const returned = legacy
        ? (custom as Function)(value, model)
        : custom(context as Parameters<Validator>[0], value, done, model, options);
      if (returned && typeof (returned as Promise<unknown>).then === "function")
        void Promise.resolve(returned).then(finish, error => done(error || new Error(invalid)));
      else if (legacy || typeof returned === "boolean" || returned instanceof Error ||
          typeof returned === "string" || Array.isArray(returned)) finish(returned);
    } catch (error) {
      done(error instanceof Error ? error : String(error));
    }
  };
  return result;
}

export async function validateRules(key: string, label: string, value: any, model: Row, rules: FormRule[],
  t: (key: string, fallback: string, params?: Record<string, string>) => string) {
  const invalid = t("form.invalid", "校验未通过");
  if (!rules.length) return [];
  const schema = new Schema({ [key]: rules.map(rule => adapt(rule, model, invalid)) });
  try {
    await schema.validate({ [key]: value }, {
      firstFields: true, suppressWarning: true, suppressValidatorError: true,
      messages: { required: t("form.required", "请填写{label}", { label }) },
    });
    return [];
  } catch (failure) {
    const errors: ValidateError[] = (failure as { errors?: ValidateError[] })?.errors ?? [];
    if (errors.length) return errors;
    return [{ field: key, fieldValue: value, message: failure instanceof Error ? failure.message : invalid }];
  }
}

export async function report(fields: ValidateFieldsError, callback?: FormValidateCallback) {
  const valid = !Object.keys(fields).length;
  if (callback) await callback(valid, valid ? undefined : fields);
  else if (!valid) throw fields;
  return valid;
}
