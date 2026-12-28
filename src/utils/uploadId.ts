let lastId = 0;

/** 同一毫秒内连续选中的文件也使用不同的标识。 */
export function genFileId(): number {
  lastId = Math.max(Date.now(), lastId + 1);
  return lastId;
}
