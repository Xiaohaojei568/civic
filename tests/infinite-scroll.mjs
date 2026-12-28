export async function testInfiniteScroll(assert, root) {
  const previous = globalThis.ResizeObserver;
  const observed = new Set();
  let resize;
  globalThis.ResizeObserver = class {
    constructor(callback) { resize = callback; }
    observe(node) { observed.add(node); }
    disconnect() { observed.clear(); }
  };
  const feed = document.createElement("csdn-infinite-scroll");
  const wait = () => new Promise(resolve => window.setTimeout(resolve, 25));
  let count = 0, height = 0;
  feed.setAttribute("delay", "5");
  feed.addEventListener("load", () => { count++; });
  try {
    root.append(feed);
    const area = feed.shadowRoot.querySelector(".infinite");
    Object.defineProperties(area, {
      clientHeight: { value: 100 },
      scrollHeight: { get: () => Math.max(height, 100) },
    });
    area.firstElementChild.getBoundingClientRect = () => ({ height });
    const scroll = top => {
      area.scrollTop = top;
      area.dispatchEvent(new Event("scroll"));
    };
    await wait();
    assert.equal(count, 1, "空列表首次加载一次");
    resize();
    feed.append(document.createElement("span"));
    await wait();
    assert.equal(count, 1, "内容未增长不重复请求");
    height = 45;
    feed.append(document.createElement("p"));
    await wait();
    assert.equal(count, 2, "初始内容不足时追加请求");
    feed.disabled = true;
    assert.equal(observed.size, 0);
    height = 80;
    resize();
    await wait();
    assert.equal(count, 2);
    feed.disabled = false;
    await wait();
    assert.equal(count, 3, "解除禁用后重新检查尚未填满的列表");
    height = 180;
    resize();
    scroll(79);
    assert.equal(count, 3, "默认距离为零");
    scroll(80);
    scroll(78);
    scroll(80);
    assert.equal(count, 4, "短时间内仅触发一次");
    await wait();
    feed.setAttribute("distance", "15");
    scroll(70);
    assert.equal(count, 4, "向上滚动不重复触发");
    scroll(71);
    assert.equal(count, 5, "自定义提前加载距离");
    feed.remove();
    assert.equal(observed.size, 0);
    height = 0;
    resize();
    await wait();
    assert.equal(count, 5, "移除后清除定时任务");
    feed.setAttribute("immediate", "false");
    root.append(feed);
    await wait();
    assert.equal(count, 5, "关闭初始补足");
    feed.setAttribute("immediate", "true");
    await wait();
    assert.equal(count, 6);
    height = 35;
    resize();
    assert.equal(count, 7, "内容尺寸变化后重新检查");
  } finally {
    feed.remove();
    globalThis.ResizeObserver = previous;
  }
}
