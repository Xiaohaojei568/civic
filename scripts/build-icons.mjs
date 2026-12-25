import { build } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
const outDir = "icons-dist";
await build({
  configFile: false,
  publicDir: false,
  build: {
    outDir,
    emptyOutDir: true,
    lib: { entry: "src/icons/index.ts", formats: ["es"], fileName: () => "civic-icons.js" },
  },
});
const { icons, iconSvg } = await import("../icons-dist/civic-icons.js");
await mkdir(outDir + "/svg", { recursive: true });
const symbols = [];
for (const { name } of icons) {
  const svg = iconSvg(name);
  await writeFile(outDir + "/svg/" + name + ".svg", svg);
  symbols.push(
    svg
      .replace("<svg ", `<symbol id="cv-${name}" `)
      .replace('width="24" height="24" ', "")
      .replace("</svg>", "</symbol>"),
  );
}
await writeFile(
  outDir + "/civic-icons.svg",
  `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join("\n")}\n</svg>`,
);
await writeFile(
  outDir + "/README.md",
  `# Civic Icons

通过 HTTP 服务加载 ES 模块，无运行时依赖。

    <script type="module" src="./civic-icons.js"></script>
    <cv-icon name="rocket" size="32" color="#5554dc" variant="duotone" accent="#12b3a1" label="启动"></cv-icon>

也可直接使用 svg/ 内的静态文件，或同源 SVG 符号：

    <svg width="24" height="24"><use href="./civic-icons.svg#cv-rocket"></use></svg>

${icons.map((i) => "- " + i.name + " " + i.label).join("\n")}
`,
);
console.log(icons.length, "Civic Icons");
