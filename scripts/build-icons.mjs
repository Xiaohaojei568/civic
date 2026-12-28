import { build } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
const outDir = "dist/icons";
await build({
  configFile: false,
  publicDir: false,
  build: {
    outDir,
    emptyOutDir: true,
    lib: { entry: "src/icons/index.ts", formats: ["es"], fileName: () => "csdn-icons.js" },
  },
});
const { icons, iconSvg } = await import("../dist/icons/csdn-icons.js");
await mkdir(outDir + "/svg", { recursive: true });
const symbols = [];
for (const { name } of icons) {
  const svg = iconSvg(name);
  await writeFile(outDir + "/svg/" + name + ".svg", svg);
  symbols.push(
    svg
      .replace("<svg ", `<symbol id="csdn-${name}" `)
      .replace('width="24" height="24" ', "")
      .replace("</svg>", "</symbol>"),
  );
}
await writeFile(
  outDir + "/csdn-icons.svg",
  `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join("\n")}\n</svg>`,
);
await writeFile(
  outDir + "/README.md",
  `# CSDN Icons

通过 HTTP 服务加载 ES 模块，无运行时依赖。

    <script type="module" src="./csdn-icons.js"></script>
    <csdn-icon name="rocket" size="32" color="#5554dc" variant="duotone" accent="#12b3a1" label="启动"></csdn-icon>

也可直接使用 svg/ 内的静态文件，或同源 SVG 符号：

    <svg width="24" height="24"><use href="./csdn-icons.svg#csdn-rocket"></use></svg>

${icons.map((i) => "- " + i.name + " " + i.label).join("\n")}
`,
);
console.log(icons.length, "CSDN Icons");
