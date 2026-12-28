import { bool, num, p, str, type Api } from "./shared";

export function addChoiceDocs(api: Record<string, Api>) {
  api.transfer.props.push(
    p("format", "{ noChecked?: string, hasChecked?: string }", "分别设置未勾选和勾选后的统计文字。用 ${checked} 表示已勾选数，${total} 表示筛选后的总数。"),
    bool("virtual-scroll", "只渲染可视区与附近几行。全选仍作用于全部筛选结果。"),
    num("item-size", "虚拟滚动时每行的固定像素高度。", 30),
  );
  api.switch.props.push(
    str("active-color", "开启时的轨道颜色。"),
    str("inactive-color", "关闭时的轨道颜色。"),
    str("border-color", "轨道边框颜色。"),
  );
  api.checkbox.props.push(str("tag", "分组容器，可用 div、span、section、fieldset 或 article。", "div"));
  api.checkbox.children!["csdn-checkbox"].props.push(
    str("controls", "半选时关联受控元素的 ID。与 aria-controls 同时提供时优先使用 aria-controls。"),
  );
  api.slider.props.push(
    p("input-size", "small | default | large", "show-input 开启时的数字输入框尺寸，默认跟随 size。"),
    str("tooltip-class", "数值提示层的附加类名。可使用 ::part(tooltip) 设置跨组件样式。"),
    str("placement", "提示框方位支持 top、bottom、left、right，并可追加 -start 或 -end 对齐。", "top"),
    bool("persistent", "隐藏提示后保留节点。关闭 show-tooltip 时始终移除节点。", true),
  );
}
