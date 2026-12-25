// 可以同时打开多个模态框和全屏遮罩，仅由最后关闭的实例还原滚动。
let locks = 0,
  previous = "";
export function lockPage() {
  if (locks++ === 0) {
    previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  let locked = true;
  return () => {
    if (!locked) return;
    locked = false;
    if (--locks === 0) document.body.style.overflow = previous;
  };
}
