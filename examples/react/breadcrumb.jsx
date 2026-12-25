import { useState } from "react";
import { CvBreadcrumb, CvBreadcrumbItem, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [separator, setSeparator] = useState("›");
  return (
    <>
      <CvBreadcrumb separator={separator}>
        <CvBreadcrumbItem href="/">组件库</CvBreadcrumbItem>
        <CvBreadcrumbItem href="/#navigation">导航</CvBreadcrumbItem>
        <CvBreadcrumbItem>面包屑</CvBreadcrumbItem>
      </CvBreadcrumb>
      <CvSegmented value={separator} onValueChange={setSeparator} options={["›", "/", "·"]} />
    </>
  );
}
