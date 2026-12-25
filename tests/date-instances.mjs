export async function testDates(assert) {
  const fixture = document.createElement("section");
  document.body.append(fixture);
  const mount = (name, attrs, value) => {
    const el = document.createElement("cv-" + name);
    for (const [key, attr] of Object.entries(attrs)) el.setAttribute(key, attr);
    el.value = value;
    fixture.append(el);
    return el;
  };
  const button = (root, label) => root.querySelector('[aria-label="' + label + '"]');
  try {
    for (const name of ["date-picker", "date-picker-panel"]) {
      const picker = mount(name, {
        type: "daterange", format: "DD/MM/YYYY", "value-format": "YYYYMMDD",
      }, ["20260510", "20260518"]);
      const root = picker.shadowRoot;
      const panels = () => root.querySelectorAll(".pick-calendar");
      const events = [];
      picker.addEventListener("calendar-change", e => events.push(e.detail));
      picker.handleOpen();
      assert.equal(root.querySelector("input").value, "10/05/2026");
      assert.equal(panels().length, 2);
      assert.equal(root.querySelectorAll('[aria-label="2026-06-01"]').length, 1);
      button(root, "2026-06-20").click();
      assert.equal(events[0][1], null);
      assert.deepEqual(picker.value, ["20260510", "20260518"]);
      button(root, "2026-05-11").click();
      assert.deepEqual(picker.value, ["20260511", "20260620"]);
      picker.handleOpen();
      button(panels()[1], "下个月").click();
      assert(button(panels()[0], "2026-06-11"));
      assert(button(panels()[1], "2026-07-11"));
      picker.setAttribute("unlink-panels", "");
      button(panels()[1], "下个月").click();
      assert(button(panels()[0], "2026-05-11"));
      assert(button(panels()[1], "2026-07-11"));
      picker.setAttribute("single-panel", "");
      assert.equal(panels().length, 1);
      picker.disabledDate = day => day.getDate() === 18;
      assert(button(root, "2026-05-18").disabled);
      picker.handleClose();
    }
    for (const [type, first, last] of [
      ["monthrange", "2026-05", "2027-03"],
      ["quarterrange", "2026-Q4", "2027-Q1"],
      ["yearrange", "2029", "2030"],
    ]) {
      const picker = mount("date-picker", { type }, [first, ""]);
      picker.handleOpen();
      button(picker.shadowRoot, first).click();
      button(picker.shadowRoot, last).click();
      assert.deepEqual(picker.value, [first, last]);
    }
    const date = mount("date-picker", { format: "YYYY年M月D日" }, new Date(2026, 4, 12));
    date.handleOpen();
    button(date.shadowRoot, "2026-05-16").click();
    assert.equal(date.value.getDate(), 16);
    assert.equal(date.shadowRoot.querySelector("input").value, "2026年5月16日");
    const datetime = mount("datetime-picker", { type: "datetimerange" }, []);
    datetime.defaultValue = new Date(2026, 4, 11);
    datetime.defaultTime = [new Date(2020, 0, 1, 9, 10), new Date(2020, 0, 1, 18, 30)];
    datetime.handleOpen();
    assert(datetime.shadowRoot.querySelector(".quick"));
    datetime.setAttribute("show-now", "false");
    assert(!datetime.shadowRoot.querySelector(".quick"));
    button(datetime.shadowRoot, "2026-05-12").click();
    button(datetime.shadowRoot, "2026-06-18").click();
    datetime.shadowRoot.querySelector(".primary").click();
    assert.deepEqual(datetime.value, ["2026-05-12T09:10", "2026-06-18T18:30"]);
    datetime.handleOpen();
    button(datetime.shadowRoot, "2026-05-10").click();
    datetime.handleClose();
    assert.equal(datetime.shadowRoot.querySelector("input").value, "2026-05-12 09:10");
    const time = mount("time-picker", { "is-range": "", format: "HH:mm:ss" }, ["08:30", "17:30"]);
    time.disabledHours = () => [8];
    time.disabledMinutes = h => h === 8 ? [30] : [];
    time.handleOpen();
    assert.equal(time.shadowRoot.querySelectorAll(".time-list").length, 3);
    assert(time.shadowRoot.querySelectorAll(".time-list button")[8].disabled);
    time.handleClose();
    time.setAttribute("id", '["start-clock","end-clock"]');
    assert.deepEqual([...time.shadowRoot.querySelectorAll("input")].map(el => el.id), ["start-clock", "end-clock"]);
    const clock = mount("time-picker", { id: "start" }, "");
    clock.defaultValue = new Date(2026, 4, 1, 9, 30);
    clock.focus();
    assert.equal(clock.shadowRoot.querySelector("input").value, "09:30");
    clock.blur();
    assert.equal(clock.value, "09:30");
    clock.setAttribute("save-on-blur", "false");
    clock.focus();
    clock.shadowRoot.querySelectorAll(".time-list button")[10].click();
    clock.blur();
    assert.equal(clock.value, "09:30");
    clock.setAttribute("save-on-blur", "true");
    clock.focus();
    clock.shadowRoot.querySelectorAll(".time-list button")[10].click();
    clock.blur();
    assert.equal(clock.value, "10:30");
    const calendar = mount("calendar", { "controller-type": "select" }, new Date(2026, 3, 30));
    calendar.formatter = (value, type) => type === "month" ? "M" + value : value;
    const month = button(calendar.shadowRoot, "月");
    assert.equal(month.selectedOptions[0].textContent, "M4");
    month.value = "2";
    month.dispatchEvent(new Event("change"));
    assert.equal(calendar.value.getDate(), 28);
    calendar.dateCell = ({ data }) => data.isSelected ? "选中 " + data.day : data.date.getDate();
    assert.equal(button(calendar.shadowRoot, "2026-02-28").textContent.trim(), "选中 2026-02-28");
    assert.equal(button(calendar.shadowRoot, "2026-03-01").dataset.type, "next-month");
    calendar.range = [new Date(2026, 3, 27), new Date(2026, 4, 10)];
    assert.equal(calendar.shadowRoot.querySelectorAll(".days button").length, 14);
    const select = mount("time-select", {
      start: "13:00", end: "13:50", step: "00:30", format: "h:mm A", "min-time": "13:10",
    }, "13:30");
    assert.deepEqual(select.items.map(item => item.value), ["13:00", "13:30"]);
    select.setAttribute("include-end-time", "");
    assert.equal(select.items[2].label, "1:50 PM");
    assert(select.items[0].disabled);
    select.valueOnClear = () => null;
    button(select.shadowRoot, "清空").click();
    assert.equal(select.value, null);
    const picker = mount("color-picker", { "show-alpha": "" }, "#00ff00");
    picker.predefine = ["#ff000080"];
    let active;
    picker.addEventListener("active-change", e => { active = e.detail; });
    picker.show();
    button(picker.shadowRoot, "#ff000080").click();
    assert.equal(picker.value, "rgba(255, 0, 0, 0.502)");
    assert.equal(active, picker.value);
    picker.show();
    picker.shadowRoot.querySelector(".palette-actions button").click();
    assert.equal(picker.value, "");
    const panel = mount("color-picker-panel", { "color-format": "hsl" }, "#fff");
    panel.hueSliderClass = { custom: true };
    assert(panel.shadowRoot.querySelector(".hue.custom"));
    panel.inputRef.value = "hsv(120, 100%, 100%)";
    panel.inputRef.dispatchEvent(new Event("change"));
    assert.equal(panel.value, "hsl(120, 100%, 50%)");
    for (const control of [picker, panel, select, clock]) {
      control.id = control.localName + "-control";
      control.validateEvent = false;
      assert.equal(control.getAttribute("validate-event"), "false");
      const events = [];
      for (const type of ["focus", "blur"])
        control.addEventListener(type, e => events.push(e.type));
      control.focus();
      assert.equal(control.shadowRoot.activeElement.id, control.id);
      control.blur();
      assert.deepEqual(events, ["focus", "blur"]);
    }
    const form = document.createElement("cv-form");
    form.innerHTML = '<cv-form-item prop="color"><cv-color-picker validate-event="false"></cv-color-picker></cv-form-item>';
    form.model = { color: "#112233" };
    form.rules = { color: { required: true, trigger: "change", message: "请选择颜色" } };
    fixture.append(form);
    const field = form.firstElementChild;
    const color = field.firstElementChild;
    const clear = async () => {
      color.show();
      color.shadowRoot.querySelector(".palette-actions button").click();
      await new Promise(resolve => window.setTimeout(resolve, 0));
    };
    await clear();
    assert.equal(field.validateMessage, "");
    color.validateEvent = true;
    color.value = "#abcdef";
    await clear();
    assert.equal(field.validateMessage, "请选择颜色");
  } finally {
    fixture.remove();
  }
}
