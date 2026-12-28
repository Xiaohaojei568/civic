import assert from "node:assert/strict";
import { exec } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join, relative, resolve } from "node:path";
import { promisify } from "node:util";

// 回环注册表只有一个版本。三个项目执行相同的安装命令，并检查未使用的框架没有被安装。
const run = promisify(exec);
const json = file => JSON.parse(readFileSync(file, "utf8"));
const project = json("package.json");
const pkg = json("dist/npm/package.json");
const { name, version } = pkg;
assert.equal(name, "csdn-ui");
assert.equal(project.name, name);
assert.equal(project.version, version);
assert.equal(pkg.publishConfig.tag, "latest");
assert.equal(pkg.publishConfig.access, "public");
const archive = name + "-" + version + ".tgz";
const data = readFileSync(join("dist", archive));
const integrity = "sha512-" + createHash("sha512").update(data).digest("base64");
const path = "/" + name + "/-/" + archive;
const registry = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/" + name) {
    const tarball = "http://127.0.0.1:" + registry.address().port + path;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({
      name,
      "dist-tags": { latest: version },
      versions: { [version]: { ...pkg, dist: { tarball, integrity } } },
    }));
  } else if (req.method === "GET" && req.url === path) {
    res.setHeader("content-type", "application/octet-stream");
    res.end(data);
  } else {
    res.writeHead(404).end();
  }
});
const root = mkdtempSync(resolve("tests/install-package-"));
try {
  await new Promise((ok, fail) => registry.once("error", fail).listen(0, "127.0.0.1", ok));
  const url = "http://127.0.0.1:" + registry.address().port;
  for (const mode of ["html", "vue", "react"]) {
    const cwd = join(root, mode);
    mkdirSync(cwd);
    // 现有框架使用本地依赖，测试无需连接外部注册表。
    const local = dep => "file:" + relative(cwd, resolve("node_modules", dep)).replaceAll("\\", "/");
    const dependencies = {};
    if (pkg.dependencies?.["lit-html"]) dependencies["lit-html"] = local("lit-html");
    if (mode !== "html") dependencies[mode] = local(mode);
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ private: true, dependencies }));
    const npm = async command => {
      await run("npm " + command + " --registry=" + url + " --ignore-scripts --no-audit --no-fund --fetch-retries=0", {
        cwd, env: { ...process.env, npm_config_cache: join(root, "cache") },
      });
      const modules = join(cwd, "node_modules");
      assert.deepEqual(json(join(modules, name, "package.json")), pkg);
      const { packages } = json(join(cwd, "package-lock.json"));
      assert.equal(packages["node_modules/" + name].integrity, integrity);
      for (const framework of ["vue", "react"]) {
        assert.equal(existsSync(join(modules, framework, "package.json")), framework === mode);
        assert.equal(Object.keys(packages).some(key => key.endsWith("node_modules/" + framework)), framework === mode);
      }
      for (const entry of ["index.js", "style.css", "components/button.js", "vue/index.js", "react/index.js"])
        assert(existsSync(join(modules, name, entry)), archive + " 缺少 " + entry);
    };
    await npm("install csdn-ui");
    await npm("ci");
    console.log(mode, name + "@" + version, "安装、锁文件重装与框架依赖检查通过");
  }
} finally {
  registry.close();
  rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}
