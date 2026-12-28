export async function testVueUpload(assert, root, ui) {
  const { createApp, nextTick, ref } = await import("vue");
  const files = ref([{ name: "封面", url: "/cover.png" }]);
  const changes = [];
  let request;
  const app = createApp({
    components: { CsdnUpload: ui.CsdnUpload },
    setup: () => ({
      files,
      send(options) { request = options; },
      changed(entry, list) { changes.push([entry.status, files.value.length, list.length]); },
    }),
    template: `
      <CsdnUpload v-model:file-list="files" :auto-upload="false"
        :http-request="send" :on-change="changed">
        <template #trigger><span>选择</span></template>
        <template #file="{ file, index }"><b>{{ index }} {{ file.name }} {{ file.status }} {{ file.percentage }}</b></template>
        <span>手动上传</span>
      </CsdnUpload>`,
  });
  app.mount(root);
  try {
    await nextTick();
    const host = root.querySelector("csdn-upload");
    const rows = () => [...host.shadowRoot.querySelectorAll("li b")].map(node => node.textContent.trim());
    assert.deepEqual(rows(), ["0 封面 success"]);
    const raw = new File(["hello"], "新图.png");
    host.handleStart(raw);
    await nextTick();
    assert.equal(files.value[1].raw, raw);
    assert.equal(files.value[1].uid, raw.uid);
    assert.equal(rows()[1], "1 新图.png ready 0");
    const pending = host.submit();
    await new Promise(resolve => window.setTimeout(resolve, 0));
    request.onProgress({ percent: 67 });
    await nextTick();
    assert.equal(files.value[1].percentage, 67);
    assert.equal(rows()[1], "1 新图.png uploading 67");
    request.onSuccess({ url: "/new.png" });
    await pending;
    await nextTick();
    assert.equal(rows()[1], "1 新图.png success 100");
    assert.equal(files.value[1].response.url, "/new.png");
    assert.deepEqual(changes, [["ready", 2, 2], ["success", 2, 2]]);
    files.value = [files.value[1]];
    await nextTick();
    assert.deepEqual(rows(), ["0 新图.png success 100"]);
    await host.handleRemove(files.value[0]);
    await nextTick();
    assert.deepEqual(files.value, []);
    assert.deepEqual(rows(), []);
  } finally {
    app.unmount();
  }
}

export async function testUpload(assert, root, ui) {
  const host = document.createElement("section");
  root.append(host);
  host.innerHTML = `
    <csdn-upload v-model:file-list="entries" list-type="picture">
      <span slot="trigger">选择文件</span><span>手动提交</span>
    </csdn-upload>
    <csdn-upload v-model="files"></csdn-upload>`;
  const [upload, local] = host.querySelectorAll("csdn-upload");
  const binding = ui.bindModel(host, { entries: [{ name: "已有图片", url: "/cover.png" }], files: [] });
  const file = name => new File(["test"], name, { type: "image/png" });
  const tick = () => new Promise(resolve => window.setTimeout(resolve, 0));
  const list = () => upload.fileList;
  const created = URL.createObjectURL;
  const revoked = URL.revokeObjectURL;
  const released = [];
  URL.createObjectURL = raw => "blob:test/" + raw.uid;
  URL.revokeObjectURL = url => released.push(url);
  upload.addEventListener("error", e => e.stopPropagation());
  try {
    assert.notEqual(ui.genFileId(), ui.genFileId());
    assert.equal(list()[0].status, "success");
    assert.equal(typeof list()[0].uid, "number");
    assert.equal(upload.shadowRoot.querySelector("img").getAttribute("src"), "/cover.png");
    assert.equal(upload.shadowRoot.querySelector('slot:not([name])').assignedElements()[0].textContent, "手动提交");
    const first = file("first.png");
    local.handleStart(first);
    assert.deepEqual(local.files, [first]);
    assert.equal(binding.state.files[0], first);
    local.clearFiles();
    assert.deepEqual(binding.state.files, []);
    local.setAttribute("drag", "");
    local.setAttribute("directory", "");
    local.setAttribute("auto-upload", "false");
    const leaf = name => ({ isFile: true, file: resolve => resolve(file(name)) });
    const folder = pages => ({
      isDirectory: true,
      createReader: () => ({ readEntries: resolve => resolve(pages.shift() ?? []) }),
    });
    const directory = folder([[leaf("a.png")], [folder([[leaf("b.png")]])]]);
    const drop = new Event("drop");
    Object.defineProperty(drop, "dataTransfer", { value: { items: [{ webkitGetAsEntry: () => directory }] } });
    local.shadowRoot.querySelector(".drop").dispatchEvent(drop);
    await tick();
    assert.deepEqual(local.files.map(raw => raw.name), ["a.png", "b.png"]);
    const requests = [];
    local.data = { key: "" };
    local.beforeUpload = async file => { local.data.key = file.name; };
    local.httpRequest = async options => {
      requests.push(options);
      return options.file.name;
    };
    await Promise.all([local.submit(), local.submit()]);
    assert.deepEqual(requests.map(request => request.data.key), ["a.png", "b.png"]);
    assert.deepEqual(local.fileList.map(entry => entry.response), ["a.png", "b.png"]);
    let previewed;
    local.onPreview = entry => { previewed = entry.name; };
    const row = local.shadowRoot.querySelector("li");
    row.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter" }));
    assert.equal(previewed, "a.png");
    row.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Delete" }));
    assert.deepEqual(local.files.map(raw => raw.name), ["b.png"]);
    local.clearFiles();
    await testUploadXHR(assert, local, file("demo.png"));

    const events = [];
    upload.onChange = (entry, entries) => {
      assert.equal(binding.state.entries.length, entries.length);
      events.push("change:" + entry.status);
    };
    upload.onSuccess = (response, entry, entries) => {
      assert.equal(response, entry.response);
      assert.equal(entries[1].percentage, 100);
      events.push("success");
    };
    upload.onProgress = (event, entry) => {
      assert.equal(entry.status, "uploading");
      assert.equal(entry.percentage, Math.round(event.percent));
      events.push("progress");
    };
    upload.handleStart(first);
    const uid = first.uid;
    assert.equal(list()[1].uid, uid);
    assert.equal(list()[1].raw, first);
    assert.equal(list()[1].url, "blob:test/" + uid);
    assert.equal(binding.state.entries[1].status, "ready");
    assert.equal(upload.value[0], first);
    upload.beforeUpload = () => file("converted.png");
    upload.data = async raw => ({ savedAs: raw.name });
    let request;
    upload.httpRequest = options => {
      request = options;
      return { abort() {} };
    };
    const pending = upload.submit();
    await tick();
    assert.equal(request.file.uid, uid);
    assert.equal(request.data.savedAs, "converted.png");
    request.onProgress({ percent: 34.8 });
    assert.equal(binding.state.entries[1].percentage, 35);
    request.onSuccess({ path: "/new.png" });
    request.onProgress({ percent: 52 });
    request.onError(new Error("已经完成"));
    await pending;
    assert.deepEqual(events, ["change:ready", "progress", "success", "change:success"]);
    assert.equal(binding.state.entries[1].response.path, "/new.png");
    assert.equal(list()[1].raw, first);
    upload.clearFiles(["ready"]);
    assert.equal(list().length, 2);
    let removals = 0;
    upload.onRemove = () => removals++;
    upload.beforeRemove = async () => true;
    await Promise.all([upload.handleRemove(first), upload.handleRemove({ uid })]);
    assert.equal(removals, 1);
    assert.deepEqual(released, ["blob:test/" + uid]);
    upload.beforeRemove = undefined;
    upload.beforeUpload = async () => false;
    upload.handleStart(file("veto.png"));
    await upload.submit();
    assert.equal(removals, 2);
    assert.equal(list().length, 1);
    upload.beforeUpload = undefined;
    upload.onError = (err, entry, entries) => {
      assert.equal(err.message, "失败");
      assert.equal(entry.status, "fail");
      assert.equal(entries.length, 1);
      events.push("error");
    };
    upload.httpRequest = async () => { throw new Error("失败"); };
    upload.handleStart(file("failed.png"));
    await upload.submit();
    assert.deepEqual(events.slice(-2), ["error", "change:fail"]);
    assert.equal(list().length, 1);
    assert.equal(removals, 2);

    let unblock;
    upload.beforeUpload = () => new Promise(resolve => { unblock = resolve; });
    const stalled = file("pending.png");
    upload.handleStart(stalled);
    const waiting = upload.submit();
    upload.abort(stalled);
    await waiting;
    unblock(true);
    await tick();
    assert.equal(list()[1].status, "ready");
    upload.beforeUpload = undefined;
    let aborted = 0;
    upload.httpRequest = options => {
      request = options;
      return { abort() { aborted++; } };
    };
    const active = upload.submit();
    await tick();
    const late = request;
    upload.fileList = list().map(entry => ({ ...entry }));
    assert.equal(aborted, 0);
    upload.clearFiles(["uploading"]);
    assert.equal(aborted, 1);
    assert.equal(late.signal.aborted, true);
    await active;
    upload.handleStart(stalled);
    late.onSuccess("过期响应");
    late.onProgress({ percent: 77 });
    assert.equal(list()[1].status, "ready");
    assert.equal(list()[1].percentage, 0);
    assert.equal(list()[1].response, undefined);
    const last = upload.submit();
    await tick();
    upload.remove();
    await last;
    assert.equal(aborted, 2);
    assert.equal(request.signal.aborted, true);
    assert(!released.includes("/cover.png"));
  } finally {
    binding.destroy();
    host.remove();
    URL.createObjectURL = created;
    URL.revokeObjectURL = revoked;
  }
}

async function testUploadXHR(assert, upload, raw) {
  const original = globalThis.XMLHttpRequest;
  let request;
  globalThis.XMLHttpRequest = class {
    upload = {};
    headers = {};
    status = 201;
    responseText = '{"ok":true}';
    open(method, url) { this.method = method; this.url = url; }
    setRequestHeader(key, value) { this.headers[key] = value; }
    send(data) {
      request = this;
      this.data = data;
      this.upload.onprogress({ loaded: 2, total: 3 });
      this.onload();
    }
  };
  try {
    upload.httpRequest = undefined;
    upload.beforeUpload = undefined;
    upload.headers = { "X-Demo": "yes" };
    upload.data = { tags: ["a", "b"] };
    upload.setAttribute("action", "/submit");
    upload.setAttribute("method", "PUT");
    upload.setAttribute("name", "cover");
    upload.setAttribute("with-credentials", "");
    upload.handleStart(raw);
    await upload.submit();
    assert.equal(request.method, "PUT");
    assert.equal(request.url, "/submit");
    assert.equal(request.withCredentials, true);
    assert.equal(request.headers["x-demo"], "yes");
    assert.deepEqual(request.data.getAll("tags"), ["a", "b"]);
    assert.equal(request.data.get("cover").name, raw.name);
    assert.deepEqual(upload.fileList[0].response, { ok: true });
    upload.clearFiles();
  } finally {
    if (original === undefined) delete globalThis.XMLHttpRequest;
    else globalThis.XMLHttpRequest = original;
  }
}
