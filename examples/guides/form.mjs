// 表单的字段、规则与操作由同一份配置同时生成三个框架的实现。
const input = (placeholder, props = {}) => ["input", { placeholder, ...props }];
const teams = ["产品设计", "应用研发", "质量保障"];
const activity = ["案例分享", "动手实践", "圆桌交流"];
const positions = [
  { label: "左对齐", value: "left" },
  { label: "右对齐", value: "right" },
  { label: "置顶", value: "top" },
];
const sizes = [
  { label: "大号", value: "large" },
  { label: "默认", value: "default" },
  { label: "小号", value: "small" },
];
const person = [
  ["姓名", "name", input("请输入姓名")],
  ["部门", "team", ["select", { options: teams, placeholder: "请选择部门", clearable: true }]],
];
export const formExamples = [
  {
    name: "典型表单",
    text: "用 `v-model` 将整张表绑定到一个对象。每个 `prop` 对应对象中的一个字段，选择器保存单个值，多选框组保存数组。填写活动名称、选择场地后点击创建活动，查看提交的数据。重置会恢复初始配置。",
    fields: [
      [
        "活动名称",
        "name",
        input("例如，周五设计工作坊", { clearable: true }),
        { required: true, message: "请输入活动名称" },
      ],
      [
        "活动场地",
        "venue",
        [
          "select",
          { options: ["创意工坊", "城市展厅", "线上会议"], placeholder: "请选择活动场地" },
        ],
        { required: true, message: "请选择场地" },
      ],
      ["活动日期", "date", ["date-picker", { placeholder: "选择日期", clearable: true }]],
      ["开始时间", "time", ["time-picker", { placeholder: "选择时间" }]],
      ["开放报名", "open", ["switch", { "active-text": "允许报名" }]],
      ["活动形式", "tags", ["checkbox-group", { options: activity }]],
      ["参加方式", "attendance", ["radio-group", { options: ["现场", "线上", "混合"] }]],
      ["活动说明", "note", input("填写日程和参加须知", { type: "textarea", rows: 3 })],
    ],
    model: {
      name: "",
      venue: "",
      date: "",
      time: "",
      open: true,
      tags: ["案例分享"],
      attendance: "现场",
      note: "",
    },
    submit: "创建活动",
  },
  {
    name: "行内表单",
    text: "开启 `inline` 将字段与操作排在同一行。输入姓名或选择部门后点击查询，查看传给列表的筛选条件。在较窄的容器中，表单项会换行。",
    props: { inline: true, "label-width": "42px" },
    fields: person,
    model: { name: "", team: "" },
    submit: "查询",
  },
  {
    name: "对齐方式",
    text: '切换上方的选项，观察 `label-position` 如何改变整张表的标签位置。最后一项单独指定了 `label-position="top"`，始终保持标签在上。用 `label-width` 对齐长度不同的标题。',
    control: ["position", "right", positions],
    props: { ":label-position": "position", "label-width": "112px" },
    fields: [
      ...person,
      [
        "个人简介",
        "about",
        input("简单介绍一下自己", { type: "textarea", rows: 2 }),
        { "label-position": "top" },
      ],
    ],
    model: { name: "周晴", team: "应用研发", about: "" },
  },
  {
    name: "表单校验",
    callback: true,
    text: "把每项的 `prop` 对应到 `rules` 中的同名字段。点击提交，空表单会显示两条提示。填写一个字再移开焦点，可查看长度提示。\n在 Vue、React 示例中，`submitForm` 由页面定义。它通过表单引用调用 `validate((valid, fields) => …)`，校验失败时可以从 `fields.email` 读取邮箱错误。HTML 示例使用提交按钮自动校验，通过后触发 `submit`。",
    fields: [
      ["姓名", "name", input("请输入 2 到 12 个字")],
      ["邮箱", "email", input("name@example.com")],
    ],
    props: {
      "scroll-to-error": true,
      rules: {
        name: [
          { required: true, message: "请填写姓名" },
          { min: 2, max: 12, message: "请输入 2 到 12 个字", trigger: "blur" },
        ],
        email: [
          { required: true, message: "请填写邮箱" },
          { type: "email", message: "请检查邮箱格式", trigger: "blur" },
        ],
      },
    },
    model: { name: "", email: "" },
    submit: "提交",
  },
  {
    name: "自定义校验规则",
    text: "`validator` 接收字段值和完整表单数据。第二次输入必须与第一次一致。试着输入不同的口令，确认错误后再改为相同内容。这里只用演示口令，页面不会展示或发送口令。",
    fields: [
      [
        "演示口令",
        "password",
        input("至少 6 位", { type: "password", autocomplete: "new-password" }),
      ],
      [
        "重复口令",
        "confirm",
        input("请再次输入", { type: "password", autocomplete: "new-password" }),
      ],
    ],
    props: {
      rules: {
        password: { required: true, min: 6, message: "请设置至少 6 位口令" },
        confirm: {
          required: true,
          message: "两次口令不一致",
          validator: (value, model) => value === model.password,
        },
      },
    },
    model: { password: "", confirm: "" },
    submit: "验证口令",
    private: true,
  },
  {
    name: "添加 / 删除表单项",
    text: "每个邮箱使用独立且稳定的 `prop`。点击添加邮箱，再移除中间一项，其他输入保持原值。提交时只校验当前保留的字段。点击重置恢复这些字段的初始值。",
    fields: [
      [
        "主邮箱",
        "main",
        input("name@example.com"),
        { required: true, rules: { type: "email", message: "邮箱格式不正确" } },
      ],
    ],
    model: { main: "" },
    dynamic: true,
    submit: "保存邮箱",
  },
  {
    name: "数字类型验证",
    text: '用数字输入框保留数值类型，规则中的 `type="integer"` 会检查整数，`min` 和 `max` 此时比较数值大小。尝试提交 0、2.5 或 51，再改为 12 验证一次。',
    fields: [["报名人数", "count", ["input-number", { step: 0.5, precision: 1 }]]],
    props: {
      rules: { count: { type: "integer", min: 1, max: 50, message: "请输入 1 至 50 之间的整数" } },
    },
    model: { count: 0 },
    submit: "验证人数",
  },
  {
    name: "尺寸控制",
    text: "修改表单的 `size`，输入框、选择器和按钮会一起变化。最后一个输入框单独设置为 `small`，可直接比较继承尺寸与局部设置的优先级。",
    control: ["size", "default", sizes],
    props: { ":size": "size" },
    fields: [...person, ["备注", "note", input("固定小号", { size: "small" })]],
    model: { name: "", team: "", note: "" },
    submit: "保存",
  },
  {
    name: "无障碍",
    text: "点击“收件人”标签可以聚焦对应的输入框。两个关联字段同时放入一个表单项时，用 `label` 分别声明读屏名称。依次按 Tab 键检查焦点顺序，提交空表单会把焦点定位到必填项。",
    fields: [
      ["收件人", "recipient", input("请输入姓名"), { required: true }],
      ["所在地区", "", null],
    ],
    group: true,
    props: { label: "收件地址", "scroll-to-error": true },
    model: { recipient: "" },
    submit: "检查姓名",
  },
  {
    name: "禁用表单",
    text: "用外部开关控制整张表的 `disabled`。取消锁定后可以修改姓名、选择部门，重新锁定时保留刚刚填写的内容。",
    control: ["locked", true],
    props: { ":disabled": "locked" },
    fields: person,
    model: { name: "吕安", team: "产品设计" },
    submit: "保存",
  },
  {
    name: "单独校验与清除错误",
    text: '点击检查邮箱，只执行 `validateField("email")`，姓名字段不会报错。再点全部验证查看两项的结果。`clearValidate()` 只清除提示，输入内容不会丢失。',
    fields: [
      ["姓名", "name", input("请输入姓名"), { required: true }],
      ["邮箱", "email", input("name@example.com"), { required: true }],
    ],
    props: { rules: { email: { required: true, type: "email", message: "请填写有效邮箱" } } },
    methods: true,
    model: { name: "", email: "" },
    submit: "全部验证",
  },
];
