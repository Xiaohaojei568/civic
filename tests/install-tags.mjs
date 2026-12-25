import assert from "node:assert/strict";
import { exec } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join, relative, resolve } from "node:path";
import { promisify } from "node:util";

// 在回环地址提供实际压缩包。npm 只能从这里读取 civicui，其他依赖链接到本地仓库。
const run = promisify(exec);
const json = file => JSON.parse(readFileSync(file, "utf8"));
const modes = ["html", "vue", "react"];
const tags = {};
const versions = {};
const tarballs = new Map();
const registry = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/civicui") {
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ name: "civicui", "dist-tags": tags, versions }));
  } else if (req.method === "GET" && tarballs.has(req.url)) {
    res.setHeader("content-type", "application/octet-stream");
    res.end(tarballs.get(req.url));
  } else {
    res.writeHead(404).end();
  }
});
const root = mkdtempSync(resolve("tests/install-tags-"));
try {
  await new Promise((ok, fail) => registry.once("error", fail).listen(0, "127.0.0.1", ok));
  const url = "http://127.0.0.1:" + registry.address().port;
  for (const mode of modes) {
    const pkg = json("dist/" + mode + "/package.json");
    const { name, version, publishConfig } = pkg;
    assert.equal(name, "civicui");
    assert.equal(publishConfig.tag, mode === "html" ? "latest" : mode);
    const file = name + "-" + version + ".tgz";
    const data = readFileSync(file);
    const path = "/civicui/-/" + file;
    tarballs.set(path, data);
    tags[publishConfig.tag] = version;
    const integrity = "sha512-" + createHash("sha512").update(data).digest("base64");
    versions[version] = { ...pkg, dist: { tarball: url + path, integrity } };
  }
  assert.equal(Object.keys(versions).length, modes.length);
  for (const mode of modes) {
    const cwd = join(root, mode);
    mkdirSync(cwd);
    const local = dep => "file:" + relative(cwd, resolve("node_modules", dep)).replaceAll("\\", "/");
    const native = mode === "html";
    const dependencies = { "lit-html": local("lit-html") };
    if (!native) dependencies[mode] = local(mode);
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ private: true, dependencies }));
    const npm = async command => {
      await run("npm " + command + " --registry=" + url + " --ignore-scripts --no-audit --no-fund --fetch-retries=0", {
        cwd, env: { ...process.env, npm_config_cache: join(root, "cache") },
      });
      const installed = json(join(cwd, "node_modules/civicui/package.json"));
      assert.deepEqual(installed, json("dist/" + mode + "/package.json"));
      const entry = native ? "./components/*" : "./" + mode;
      assert(Object.hasOwn(installed.exports, entry));
      return json(join(cwd, "package.json")).dependencies.civicui;
    };
    const target = native ? "civicui" : "civicui@" + mode;
    const saved = await npm("install " + target);
    await npm("ci");
    console.log(target, "安装和锁文件重装通过，默认保存", saved);
    if (!native) {
      const pinned = await npm("install " + target + " --save-exact");
      assert.equal(pinned, tags[mode]);
      await npm("update civicui");
      console.log(target, "固定版本后更新通过", pinned);
    }
  }
} finally {
  registry.close();
  rmSync(root, { recursive: true, force: true });
}
