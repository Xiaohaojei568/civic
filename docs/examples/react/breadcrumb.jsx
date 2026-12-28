import { useState } from "react";
import { CsdnBreadcrumb, CsdnBreadcrumbItem, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [separator, setSeparator] = useState("›");
  return (
    <>
      <CsdnBreadcrumb separator={separator}>
        <CsdnBreadcrumbItem href="/">组件库</CsdnBreadcrumbItem>
        <CsdnBreadcrumbItem href="/#navigation">导航</CsdnBreadcrumbItem>
        <CsdnBreadcrumbItem>面包屑</CsdnBreadcrumbItem>
      </CsdnBreadcrumb>
      <CsdnSegmented value={separator} onValueChange={setSeparator} options={["›", "/", "·"]} />
    </>
  );
}
