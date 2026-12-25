// Civic Icons · 24 × 24 网格。最后一段路径用于第二种颜色。
const circle = "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0";
const square = "M3 6q0-3 3-3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3z";
// prettier-ignore
const paths = [
  ["search", "搜索", "编辑操作", "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0", "M16 16l5 5M7 10q0-2 2-3"],
  ["plus", "新增", "编辑操作", "M4 12h16", "M12 4v16"],
  ["minus", "减少", "编辑操作", "M4 12h16"],
  ["check", "确认", "编辑操作", "M3.5 12l5.5 5.5L20.5 6"],
  ["close", "关闭", "编辑操作", "M5 5l14 14M5 19 19 5"],
  ["edit", "编辑", "编辑操作", "M4 16 16 4q1.5-1.5 3 0l1 1q1.5 1.5 0 3L8 20l-5 1z", "M14 6l4 4m-5 11h8"],
  ["delete", "删除", "编辑操作", "M5 7l1 12q0 2 2 2h8q2 0 2-2l1-12M3 6h18M9 6V3h6v3", "M10 10v7m4-7v7"],
  ["copy", "复制", "编辑操作", "M9 11q0-2 2-2h8q2 0 2 2v8q0 2-2 2h-8q-2 0-2-2z", "M15 5q0-2-2-2H5Q3 3 3 5v8q0 2 2 2"],
  ["cut", "剪切", "编辑操作", "M10 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M10 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0", "M9 8l12 12M9 16 21 4"],
  ["refresh", "刷新", "编辑操作", "M4 9a8.5 8.5 0 0 1 15-2l1 2M20 15a8.5 8.5 0 0 1-15 2l-1-2", "M20 4v5h-5M4 20v-5h5"],
  ["undo", "撤销", "编辑操作", "M4 8h10q7 0 7 6t-7 6h-4", "M8 3 3 8l5 5"],
  ["redo", "重做", "编辑操作", "M20 8H10q-7 0-7 6t7 6h4", "M16 3l5 5-5 5"],
  ["filter", "筛选", "编辑操作", "M3 4h18v3l-7 7v5l-4 2v-7L3 7z", "M8 8h8"],
  ["settings", "设置", "编辑操作", "M3 6h6m5 0h7M3 12h11m5 0h2M3 18h3m5 0h10", "M14 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M19 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M11 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0"],
  ["more", "更多", "编辑操作", "M6 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M20 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0", "M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0"],
  ["arrow-left", "向左", "方向导航", "M15 5l-7 7 7 7"],
  ["arrow-right", "向右", "方向导航", "M9 5l7 7-7 7"],
  ["arrow-up", "向上", "方向导航", "M5 15l7-7 7 7"],
  ["arrow-down", "向下", "方向导航", "M5 9l7 7 7-7"],
  ["back", "返回", "方向导航", "M4 12h17", "M11 4l-8 8 8 8"],
  ["forward", "前进", "方向导航", "M3 12h17", "M13 4l8 8-8 8"],
  ["top", "回到顶部", "方向导航", "M12 21V8m-6 6 6-6 6 6", "M5 3h14"],
  ["expand", "全屏", "方向导航", "M3 9V4q0-1 1-1h5m6 18h5q1 0 1-1v-5", "M15 3h5q1 0 1 1v5M3 15v5q0 1 1 1h5"],
  ["shrink", "退出全屏", "方向导航", "M3 9h6V3m6 18v-6h6", "M15 3v6h6M3 15h6v6"],
  ["swap", "交换", "方向导航", "M3 8h17l-5-5", "M21 16H4l5 5"],
  ["home", "主页", "方向导航", "M3 10l9-8 9 8v9q0 2-2 2H5q-2 0-2-2z", "M9 21v-7h6v7"],
  ["compass", "指南针", "方向导航", "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0", "M17 7l-3 7-7 3 3-7z"],
  ["map", "地图", "方向导航", "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z", "M9 3v16m6-14v16"],
  ["pin", "定位", "方向导航", "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0", "M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0"],
  ["send", "发送", "方向导航", "M22 2l-7 20-4-9-9-4z", "M11 13 22 2"],
  ["folder", "文件夹", "文件管理", "M3 6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2z", "M3 10h18"],
  ["file", "文件", "文件管理", "M5 4q0-2 2-2h7l5 5v13q0 2-2 2H7q-2 0-2-2z", "M13 2v6h6"],
  ["document", "文档", "文件管理", "M5 4q0-2 2-2h7l5 5v13q0 2-2 2H7q-2 0-2-2zM13 2v6h6", "M9 12h6m-6 4h4"],
  ["notebook", "笔记", "文件管理", "M5 5q0-2 2-2h11q2 0 2 2v14q0 2-2 2H7q-2 0-2-2zM10 3v18", "M3 8h4m-4 8h4M14 8h2"],
  ["clipboard", "剪贴板", "文件管理", "M8 5H6q-2 0-2 2v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-2M8 3h8v4H8z", "M8 12h8m-8 5h5"],
  ["save", "保存", "文件管理", "M3 5q0-2 2-2h11l5 5v11q0 2-2 2H5q-2 0-2-2zM8 3v6h7V3", "M7 21v-7h10v7"],
  ["download", "下载", "文件管理", "M3 15v4q0 2 2 2h14q2 0 2-2v-4", "M12 3v12m-5-5 5 5 5-5"],
  ["upload", "上传", "文件管理", "M3 15v4q0 2 2 2h14q2 0 2-2v-4", "M12 15V3m-5 5 5-5 5 5"],
  ["cloud", "云端", "文件管理", "M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13.5 1A4.5 4.5 0 0 1 18 19z", "M9 10q1-3 4-2"],
  ["archive", "归档", "文件管理", "M3 3h18v5H3zM5 8v11q0 2 2 2h10q2 0 2-2V8", "M10 12h4"],
  ["attachment", "附件", "文件管理", "M20 10 10 20a5 5 0 0 1-7-7L13 3a3.5 3.5 0 0 1 5 5L9 17", "M9 17a2 2 0 0 1-3-3l8-8"],
  ["link", "链接", "文件管理", "M9 8l3-3a5 5 0 0 1 7 7l-3 3M15 16l-3 3a5 5 0 0 1-7-7l3-3", "M8 16l8-8"],
  ["external", "外部打开", "文件管理", "M10 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-5", "M14 3h7v7m0-7L10 14"],
  ["print", "打印", "文件管理", "M6 8V3h12v5M6 17H3V8h18v9h-3", "M6 14h12v7H6zM17 11h1"],
  ["inbox", "收件箱", "文件管理", "M2 13l4-9h12l4 9v6q0 1-2 1H4q-2 0-2-1z", "M2 13h6l2 3h4l2-3h6"],
  ["success", "成功", "状态反馈", circle, "M7.5 12l3 3 6-6"],
  ["error", "错误", "状态反馈", circle, "M9 9l6 6m-6 0 6-6"],
  ["warning", "警告", "状态反馈", "M10 4q2-3 4 0l8 14q1 3-2 3H4q-3 0-2-3z", "M12 9v5m0 3v.2"],
  ["info", "信息", "状态反馈", circle, "M11 11h1v6m-1 0h2M12 7v.2"],
  ["help", "帮助", "状态反馈", circle, "M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.2"],
  ["loading", "加载", "状态反馈", "M21 12a9 9 0 1 1-9-9", "M16 4q3 1 4 4"],
  ["clock", "时间", "状态反馈", circle, "M12 6v6l4 2"],
  ["calendar", "日历", "状态反馈", "M3 7q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2zM3 10h18M8 3v4m8-4v4", "M8 14h1m3 0h1m3 0h.1M8 17h1m3 0h1"],
  ["lock", "锁定", "状态反馈", "M4 12q0-2 2-2h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2zM7 10V7a5 5 0 0 1 10 0v3", "M12 14v3"],
  ["unlock", "解锁", "状态反馈", "M4 12q0-2 2-2h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2zM7 10V7a5 5 0 0 1 10 0", "M12 14v3"],
  ["eye", "查看", "状态反馈", "M2 12Q6 5 12 5t10 7q-4 7-10 7T2 12z", "M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0"],
  ["eye-off", "隐藏", "状态反馈", "M6 6q-3 2-4 6 4 7 10 7 3 0 5-2m-7-12q7-1 12 7l-2 3M9 9q-2 6 6 6", "M3 3l18 18"],
  ["shield", "安全", "状态反馈", "M12 2l8 3v6q0 7-8 11-8-4-8-11V5z", "M8 12l3 3 5-6"],
  ["bell", "通知", "状态反馈", "M4 17q2-3 2-7a6 6 0 0 1 12 0q0 4 2 7zM12 2v2", "M10 20q2 3 4 0"],
  ["flag", "标记", "状态反馈", "M5 22V3", "M5 4q4-3 8 0t7 0v10q-4 3-8 0t-7 0"],
  ["grid", "网格", "布局数据", "M3 3h7v7H3zM14 14h7v7h-7z", "M14 3h7v7h-7zM3 14h7v7H3z"],
  ["list", "列表", "布局数据", "M9 5h12M9 12h12M9 19h12", "M3 5h1m-1 7h1m-1 7h1"],
  ["layers", "图层", "布局数据", "M12 2 2 7l10 5 10-5zM2 16l10 5 10-5", "M2 11.5l10 5 10-5"],
  ["apps", "应用", "布局数据", "M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0", "M15 18h6m-3-3v6"],
  ["layout", "布局", "布局数据", square + "M3 9h18", "M10 9v12"],
  ["table", "表格", "布局数据", square + "M3 9h18M3 15h18", "M9 9v12m6-12v12"],
  ["menu", "菜单", "布局数据", "M3 5h18M3 19h18", "M3 12h13"],
  ["chart", "柱形图", "布局数据", "M3 3v16q0 2 2 2h16", "M8 16v-6m6 6V4m6 12V8"],
  ["trend", "趋势", "布局数据", "M3 18l6-7 4 4 8-10", "M15 5h6v6"],
  ["pie", "饼图", "布局数据", "M10 3a9 9 0 1 0 11 11H10z", "M14 2a9 9 0 0 1 8 8h-8z"],
  ["analytics", "分析", "布局数据", square, "M6 14l4-4 4 4 4-6"],
  ["database", "数据库", "布局数据", "M4 6a8 3.5 0 1 0 16 0 8 3.5 0 1 0-16 0v12a8 3.5 0 1 0 16 0V6", "M4 12a8 3.5 0 1 0 16 0"],
  ["tree", "树形", "布局数据", "M9 3h6v5H9zM2 16h6v5H2zM16 16h6v5h-6z", "M12 8v4m-7 4v-4h14v4"],
  ["sort", "排序", "布局数据", "M7 21V3L3 7m4-4 4 4", "M17 3v18l-4-4m4 4 4-4"],
  ["split", "分栏", "布局数据", square + "M12 3v18", "M6 12h2m8 0h2"],
  ["user", "用户", "社交沟通", "M4 21q0-7 8-7t8 7", "M16.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0"],
  ["users", "团队", "社交沟通", "M2 21q0-7 7-7t7 7M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0", "M17 4q5 3 0 7m1 4q4 1 4 6"],
  ["user-add", "添加用户", "社交沟通", "M2 21q0-7 7-7t7 7M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0", "M16 10h6m-3-3v6"],
  ["chat", "对话", "社交沟通", "M3 6q0-3 3-3h12q3 0 3 3v9q0 3-3 3H9l-6 4z", "M8 9h8m-8 4h5"],
  ["mail", "邮箱", "社交沟通", "M2 7q0-2 2-2h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2z", "M3 6l9 7 9-7"],
  ["phone", "电话", "社交沟通", "M4 3h5l2 5-3 3q2 3 5 5l3-3 5 2v5q0 2-3 1Q4 17 3 6q0-3 1-3z", "M15 3q5 1 6 6m-6-2 2 2"],
  ["heart", "喜欢", "社交沟通", "M12 21 4 13C-2 6 7 0 12 7c5-7 14-1 8 6z", "M6 9q0-1 1-1"],
  ["star", "收藏", "社交沟通", "M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z", "M12 10l-1 2h-1"],
  ["bookmark", "书签", "社交沟通", "M5 5q0-2 2-2h10q2 0 2 2v17l-7-5-7 5z", "M9 8h6"],
  ["share", "分享", "社交沟通", "M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0", "M8 11l8-5m-8 7 8 5"],
  ["smile", "微笑", "社交沟通", circle, "M8 9v1m8-1v1m-8 4q4 5 8 0"],
  ["at", "提及", "社交沟通", "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0", "M17 8v6q0 4 4 1A10 10 0 1 0 16 21"],
  ["tag", "标签", "社交沟通", "M3 3h9l10 10-9 9L3 12z", "M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0"],
  ["gift", "礼物", "社交沟通", "M3 8h18v5H3zM5 13v8h14v-8", "M12 21V8q-8 0-6-4t6 4q4-8 6-4t-6 4"],
  ["award", "奖章", "社交沟通", "M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-2 7 6-3 6 3-2-7", "M9 9l2 2 4-4"],
  ["picture", "图片", "媒体设备", square, "M3 17l5-5 4 4 3-3 6 6M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0"],
  ["camera", "摄影", "媒体设备", "M3 8q0-2 2-2h3l2-3h4l2 3h3q2 0 2 2v10q0 2-2 2H5q-2 0-2-2z", "M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0"],
  ["video", "视频", "媒体设备", "M3 7q0-2 2-2h9q2 0 2 2v10q0 2-2 2H5q-2 0-2-2z", "M16 10l6-4v12l-6-4"],
  ["play", "播放", "媒体设备", circle, "M10 7.5l7 4.5-7 4.5z"],
  ["pause", "暂停", "媒体设备", circle, "M9 8v8m6-8v8"],
  ["stop", "停止", "媒体设备", circle, "M8 8h8v8H8z"],
  ["volume", "音量", "媒体设备", "M3 9h4l6-5v16l-6-5H3z", "M17 9q3 3 0 6m2-10q6 7 0 14"],
  ["mute", "静音", "媒体设备", "M3 9h4l6-5v16l-6-5H3z", "M17 10l5 5m0-5-5 5"],
  ["mic", "话筒", "媒体设备", "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z", "M5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6"],
  ["headset", "耳机", "媒体设备", "M3 14v-3a9 9 0 0 1 18 0v3", "M3 13h5v7H5q-2 0-2-2zM21 13h-5v7h3q2 0 2-2z"],
  ["monitor", "显示器", "媒体设备", "M2 6q0-2 2-2h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z", "M12 17v4m-5 0h10"],
  ["mobile", "手机", "媒体设备", "M6 4q0-2 2-2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2z", "M10 5h4m-3 13h2"],
  ["wifi", "无线网络", "媒体设备", "M2 8q10-9 20 0M5 12q7-6 14 0", "M8 16q4-3 8 0m-4 4v.1"],
  ["battery", "电池", "媒体设备", "M2 8q0-2 2-2h13q2 0 2 2v8q0 2-2 2H4q-2 0-2-2zM22 10v4", "M6 10v4m4-4v4m4-4v4"],
  ["scan", "扫描", "媒体设备", "M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5", "M3 12h18"],
  ["sun", "日间", "灵感工具", "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0", "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"],
  ["moon", "夜间", "灵感工具", "M20 15A10 10 0 0 1 9 3a9.5 9.5 0 1 0 11 12z", "M17 3v6m-3-3h6"],
  ["sparkles", "灵感", "灵感工具", "M10 5q1 8 8 9-7 1-8 8-1-7-8-8 7-1 8-9z", "M18 2q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4z"],
  ["bolt", "闪电", "灵感工具", "M14 2 4 14h7l-1 8 10-12h-7z"],
  ["palette", "调色板", "灵感工具", "M12 2a10 10 0 0 0 0 20q3 0 2-3t3-4q5 0 5-5 0-7-10-8z", "M7 10v.4m4-4v.4m5 1v.4M8 15v.4"],
  ["pen", "钢笔", "灵感工具", "M3 21l3-12 9-3 3 3-3 9zM14 5l3-3 5 5-3 3z", "M3 21l7-7m3-2a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0"],
  ["code", "代码", "灵感工具", "M7 6l-5 6 5 6m10-12 5 6-5 6", "M14 4l-4 16"],
  ["terminal", "终端", "灵感工具", square, "M7 8l4 4-4 4m6 0h4"],
  ["box", "立方体", "灵感工具", "M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10", "M8 5l9 5v4"],
  ["globe", "全球", "灵感工具", circle, "M12 2q-9 10 0 20 9-10 0-20zM2 12h20"],
  ["cart", "购物车", "灵感工具", "M2 3h3l3 13h11l3-9H6", "M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M11 11h5"],
  ["wallet", "钱包", "灵感工具", "M20 9V6H5a2 2 0 0 1 0-4h12v4M3 4v15q0 2 2 2h15v-4", "M21 11h-5a3 3 0 0 0 0 6h5z"],
  ["building", "城市", "灵感工具", "M4 21V3h11v18M2 21h20m-7-12h5v12", "M8 7h3m-3 4h3m-3 4h3"],
  ["leaf", "叶子", "灵感工具", "M5 19Q-1 7 13 5q5-1 7-3 3 21-15 17z", "M2 22l13-13m-6 6h5"],
  ["rocket", "火箭", "灵感工具", "M6 13Q11 2 22 2q0 11-11 16zM6 13H2l4-6 5 1m0 10v4l6-4-1-5", "M16 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M6 18l-3 3"],
] as const;
export type IconName = (typeof paths)[number][0];
export interface Glyph {
  name: IconName;
  label: string;
  category: string;
  path: string;
  detail?: string;
}
export const icons: readonly Glyph[] = paths.map(([name, label, category, path, detail]) =>
  Object.freeze({ name, label, category, path, detail }),
);
const normalize = (name: string) => name.toLowerCase().replace(/[-_]/g, "");
const lookup = new Map(icons.map((item) => [normalize(item.name), item]));
export function getIcon(name: string) {
  return lookup.get(normalize(name));
}
export interface IconOptions {
  size?: number | string;
  color?: string;
  variant?: "line" | "duotone";
  accent?: string;
  strokeWidth?: number;
  label?: string;
}
const escapeXML = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
function paint(value: string | undefined, fallback: string) {
  return value &&
    /^(?:#[a-f\d]{3,8}|[a-z]+|(?:var|rgba?|hsla?)\([\w.% ,\-/#]+\))$/i.test(value) &&
    !/^url$/i.test(value)
    ? value
    : fallback;
}
export function iconSvg(name: string, options: IconOptions = {}) {
  const icon = getIcon(name);
  if (!icon) return "";
  const size = escapeXML(String(options.size || 24));
  const color = paint(options.color, "currentColor");
  const width = Math.max(0.5, Math.min(4, Number(options.strokeWidth) || 1.8));
  const duo = options.variant === "duotone";
  const label = options.label
    ? `role="img" aria-label="${escapeXML(options.label)}"`
    : 'aria-hidden="true"';
  const accent = paint(options.accent, "#12b3a1");
  const detail = icon.detail
    ? `<path d="${icon.detail}"${duo ? ' stroke="' + accent + '"' : ""}/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" ${label} fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"><path d="${icon.path}"/>${detail}</svg>`;
}
