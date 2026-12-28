export async function testFields(assert, root) {
  const fixture = document.createElement("div");
  root.append(fixture);
  const mount = tag => {
    const el = document.createElement("csdn-" + tag);
    fixture.append(el);
    return el;
  };
  const input = (el, text) => {
    el.value = text;
    el.dispatchEvent(new Event("input"));
  };
  try {
    for (const type of ["text", "textarea"]) {
      const field = mount("input");
      field.setAttribute("type", type);
      field.setAttribute("maxlength", "3");
      const segmenter = new Intl.Segmenter();
      field.countGraphemes = value => [...segmenter.segment(value)].length;
      field.value = "a😀b";
      field.ref.value = "ax😀b";
      field.ref.setSelectionRange(2, 2);
      field.ref.dispatchEvent(new Event("input"));
      assert.equal(field.value, "a😀b", "达到上限后仍应保留后半段");
      assert.equal(field.ref.selectionStart, 1);
      input(field.ref, "ab👩‍👧x");
      assert.equal(field.value, "ab👩‍👧");
    }
    const amount = mount("input-number");
    amount.value = 0;
    const number = amount.inputRefs[0];
    const events = [];
    for (const name of ["input", "change"]) amount.addEventListener(name, event => events.push(event.type));
    input(number, "10.45");
    assert.equal(amount.value, 10.45, "输入时应立即更新模型");
    number.dispatchEvent(new Event("change"));
    assert.deepEqual(events, ["input", "change"], "一次输入确认不重复触发 input");
    amount.setAttribute("step", "0.1");
    amount.setAttribute("step-strictly", "");
    input(number, "0.15");
    assert.equal(amount.value, 0.2);
    const tags = mount("input-tag");
    tags.delimiter = /[,，\n]+/;
    const text = tags.inputRefs[0];
    input(text, "设计，");
    const paste = new Event("paste", { cancelable: true });
    Object.defineProperty(paste, "clipboardData", { value: { getData: () => "开发,产品\n测试" } });
    text.dispatchEvent(paste);
    assert(paste.defaultPrevented);
    assert.deepEqual(tags.value, ["设计", "开发", "产品", "测试"]);
    input(text, "发布");
    text.dispatchEvent(new Event("blur"));
    assert.equal(tags.value.at(-1), "发布");
    const otp = mount("input-otp");
    otp.value = "12";
    const indices = [];
    otp.validator = (char, i) => { indices.push(i); return /\d/.test(char); };
    input(otp.inputRefs[5], "x3a4");
    assert.deepEqual(indices, [2, 2, 3, 3]);
    assert.equal(otp.value, "1234");
    assert.equal(otp.shadowRoot.activeElement, otp.inputRefs[4]);
    otp.inputRefs[1].dispatchEvent(new window.KeyboardEvent("keydown", { key: "Delete" }));
    assert.equal(otp.value, "134");
    otp.inputRefs[1].dispatchEvent(new window.KeyboardEvent("keydown", { key: "Backspace" }));
    assert.equal(otp.value, "14");
    assert.equal(otp.shadowRoot.activeElement, otp.inputRefs[0]);
    const upload = mount("upload");
    const sent = [];
    upload.httpRequest = async ({ file }) => sent.push(file.name);
    upload.setAttribute("limit", "2");
    upload.handleStart(new File(["a"], "a.txt"));
    assert.equal(sent.length, 0);
    const chooser = upload.shadowRoot.querySelector("input");
    Object.defineProperty(chooser, "files", { value: [new File(["b"], "b.txt")] });
    chooser.dispatchEvent(new Event("change"));
    await new Promise(resolve => window.setTimeout(resolve, 0));
    assert.deepEqual(sent, ["b.txt"]);
    let exceeded;
    upload.onExceed = list => { exceeded = list; };
    upload.handleStart(new File(["c"], "c.txt"));
    assert.equal(exceeded[0].name, "c.txt");
    assert.deepEqual(upload.fileList.map(file => file.name), ["a.txt", "b.txt"]);
  } finally {
    fixture.remove();
  }
}
