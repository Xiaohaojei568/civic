export async function testVueDataSlots(assert, root, ui) {
  const { createApp, nextTick, h, ref } = await import("vue");
  const actions = {};
  const user = ref("张宁");
  const columns = [
    { dataKey: "id", title: "编号", width: 100 },
    { dataKey: "name", title: "姓名", width: 128, cellRenderer: ({ cellData }) =>
      h("button", { onClick: () => actions.name = cellData }, cellData) },
  ];
  const app = createApp({
    components: Object.fromEntries(Object.entries(ui).filter(([name]) => name.startsWith("Csdn"))),
    setup: () => ({
      actions, user, columns,
      spacer: h("em", "·"),
      record: name => (...args) => { actions[name] = args; },
      reverse: ({ cells }) => [...cells].reverse(),
    }),
    template: `
      <CsdnSpace :spacer="spacer"><b>A</b><b>B</b><b>C</b></CsdnSpace>
      <CsdnConfigProvider disabled><CsdnButton :disabled="false">可用</CsdnButton></CsdnConfigProvider>
      <CsdnBadge :value="101" :max="99">
        <template #content="{ value }"><i>未读 {{ value }}</i></template>
      </CsdnBadge>
      <CsdnSkeleton :count="2" loading>
        <template #template="{ index }"><i>{{ index }}</i></template>
      </CsdnSkeleton>
      <CsdnTag closable @close="record('close')($event)">保留</CsdnTag>
      <CsdnCollapse @change="record('collapse')($event)">
        <CsdnCollapseItem name="file">
          <template #title="{ isActive }"><b>{{ isActive ? '收起' : '展开' }}</b></template>
          <template #icon="{ isActive }"><i>{{ isActive ? '-' : '+' }}</i></template>
          文件
        </CsdnCollapseItem>
      </CsdnCollapse>
      <CsdnCarousel :autoplay="false" @change="(...args) => record('carousel')(...args)">
        <CsdnCarouselItem name="home">首页</CsdnCarouselItem>
        <CsdnCarouselItem name="next">下一页</CsdnCarouselItem>
      </CsdnCarousel>
      <CsdnImageViewer :url-list="['a.jpg','b.jpg']" :teleported="false">
        <template #progress="{ activeIndex, total }"><i>{{ activeIndex + 1 }}/{{ total }}</i></template>
        <template #toolbar="{ next }"><button class="next" @click="next">下一张</button></template>
      </CsdnImageViewer>
      <CsdnTree :data="[{ id: 1, label: '根', children: [{ id: 2, label: '甲' }, { id: 3, label: '乙' }] }]"
        default-expand-all node-key="id" show-checkbox @node-click="(...args) => record('node')(...args)"
        @check="(...args) => record('check')(...args)" @check-change="(...args) => record('state')(...args)" />
      <CsdnTableV2 :data="[{ id: 7, name: user }]" :columns="columns" :height="200" :width="300">
        <template #header="scope"><component :is="reverse" v-bind="scope" /></template>
        <template #row="scope"><component :is="reverse" v-bind="scope" /></template>
      </CsdnTableV2>
    `,
  });
  const el = name => root.querySelector("csdn-" + name);
  const get = (name, selector) => el(name).shadowRoot.querySelector(selector);
  app.mount(root);
  try {
    await nextTick();
    assert.equal(el("space").shadowRoot.querySelectorAll(".csdn-space__spacer em").length, 2);
    assert.equal(el("button").ref.disabled, false);
    assert.equal(get("badge", "i").textContent, "未读 99+");
    assert.deepEqual([...el("skeleton").shadowRoot.querySelectorAll("i")].map(x => x.textContent), ["0", "1"]);
    get("tag", "button").click();
    assert.ok(actions.close[0] instanceof MouseEvent);
    assert.ok(get("tag", "button"));
    assert.equal(get("collapse", "b").textContent, "展开");
    get("collapse", "button").click();
    await nextTick();
    assert.deepEqual(actions.collapse[0], ["file"]);
    assert.equal(get("collapse", "b").textContent, "收起");
    assert.equal(get("collapse", "i").textContent, "-");
    el("carousel").setActiveItem("next");
    assert.deepEqual(actions.carousel, [1, 0]);
    get("image-viewer", "button.next").click();
    await nextTick();
    assert.equal(get("image-viewer", "i").textContent, "2/2");
    el("tree").shadowRoot.querySelectorAll('[part="label"]')[1].click();
    assert.equal(actions.node[0].id, 2);
    assert.equal(actions.node[1].key, 2);
    assert.ok(actions.node[3] instanceof MouseEvent);
    assert.equal(actions.check[0].id, 2);
    assert.deepEqual(actions.check[1].halfCheckedKeys, [1]);
    assert.deepEqual(actions.state.slice(1), [true, false]);
    assert.equal(get("table-v2", "thead [role=columnheader]").textContent, "姓名");
    assert.equal(get("table-v2", "tbody [role=cell]").textContent, "张宁");
    user.value = "岳明";
    await nextTick();
    get("table-v2", "tbody button").click();
    assert.equal(actions.name, "岳明");
  } finally {
    app.unmount();
  }
}
