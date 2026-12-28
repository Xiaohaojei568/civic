import type { ForwardRefExoticComponent, ReactNode, RefAttributes } from "react";
import type { ColumnScope, ColumnFilterScope, ColumnHeaderScope } from "../utils/columnSlots";
import type { CsdnProps } from "./react";
import { slottedComponent } from "./react-slots";

type ColumnElement = HTMLElementTagNameMap["csdn-table-column"];
interface Templates {
  renderCell?: (scope: ColumnScope) => ReactNode;
  renderHeader?: (scope: ColumnHeaderScope) => ReactNode;
  renderExpand?: (scope: ColumnScope) => ReactNode;
  renderFilterIcon?: (scope: ColumnFilterScope) => ReactNode;
}

export const CsdnTableColumn = slottedComponent("csdn-table-column") as
  ForwardRefExoticComponent<CsdnProps & Templates & RefAttributes<ColumnElement>>;
CsdnTableColumn.displayName = "CsdnTableColumn";
