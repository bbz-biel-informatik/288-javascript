// docs/.vitepress/config.mts
import path8 from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "file:///Users/nicolasmuller/Repositories/bbz-biel/288-javascript/node_modules/vitepress/dist/node/index.js";

// site.config.mjs
var siteConfig = {
  title: "288 Javascript",
  description: "288 Javascript Kurs BBZ Biel Bienne",
  repoName: "288-javascript"
};
function normalizeBase(value) {
  if (!value || value === "/") {
    return "/";
  }
  const withLeadingSlash = value.startsWith("/") ? value : `/${value}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}
var base = normalizeBase(
  process.env.VITEPRESS_BASE ?? (siteConfig.repoName ? `/${siteConfig.repoName}/` : "/")
);

// scripts/content/navigation.mjs
import fs from "node:fs";
import path from "node:path";
var TITLE_OVERRIDES = {
  modul: "Modul",
  jsgame: "JSGame",
  initBBZGame: "initBBZGame",
  isColliding: "isColliding",
  isKeyPressed: "isKeyPressed",
  moveElement: "moveElement",
  setPosition: "setPosition"
};
var SECTION_ENTRY_ORDER = {};
var SUBCHAPTER_ORDER = ["Inhalt.md", "Aufgaben.md"];
function stripNumericPrefix(segment) {
  return segment.replace(/^\d+(?:-\d+)*-(.+)$/i, "$1");
}
function normalizeGerman(value) {
  return value.replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
}
function slugifySegment(value) {
  return normalizeGerman(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase();
}
function humanizeName(name) {
  const withoutExtension = name.replace(/\.md$/i, "").trim();
  if (TITLE_OVERRIDES[withoutExtension]) {
    return TITLE_OVERRIDES[withoutExtension];
  }
  if (withoutExtension.includes(" - ")) {
    return withoutExtension.replace(/\s+/g, " ").trim();
  }
  const normalized = withoutExtension.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}
function getEntryOrder(sectionSlug, relativeDir, entryName) {
  if (relativeDir !== "") {
    const index2 = SUBCHAPTER_ORDER.indexOf(entryName);
    return index2 === -1 ? Number.POSITIVE_INFINITY : index2;
  }
  const order = SECTION_ENTRY_ORDER[sectionSlug];
  if (!order) {
    return Number.POSITIVE_INFINITY;
  }
  const index = order.indexOf(entryName);
  return index === -1 ? Number.POSITIVE_INFINITY : index;
}
function sortEntries(entries, sectionSlug = null, relativeDir = "") {
  return entries.sort((left, right) => {
    const leftOrder = getEntryOrder(sectionSlug, relativeDir, left.name);
    const rightOrder = getEntryOrder(sectionSlug, relativeDir, right.name);
    if (leftOrder !== rightOrder) {
      return leftOrder - rightOrder;
    }
    return left.name.localeCompare(right.name, "de-CH", {
      numeric: true,
      sensitivity: "base"
    });
  });
}
function getTopLevelSections(contentRoot) {
  if (!fs.existsSync(contentRoot)) {
    return [];
  }
  return sortEntries(
    fs.readdirSync(contentRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
  );
}
function toRouteSegments(relativePath) {
  return relativePath.split(path.sep).filter(Boolean).map((segment) => segment.replace(/\.md$/i, "")).filter((segment, index, segments) => !(segment.toLowerCase() === "index" && index === segments.length - 1)).map((segment) => slugifySegment(segment)).filter(Boolean);
}
function toLink(sectionSlug, relativePath) {
  const segments = toRouteSegments(relativePath);
  return segments.length === 0 ? `/${sectionSlug}/` : `/${sectionSlug}/${segments.join("/")}`;
}
function stripNumericPrefixesFromRoute(routePath) {
  const hasTrailingSlash = routePath.endsWith("/");
  const segments = routePath.split("/").filter(Boolean).map(stripNumericPrefix);
  const rebuilt = `/${segments.join("/")}`;
  return hasTrailingSlash ? `${rebuilt}/` : rebuilt;
}
function registerAlias(aliasMap, aliasPath, canonicalPath) {
  if (aliasPath === canonicalPath) {
    return;
  }
  const existing = aliasMap.get(aliasPath);
  if (existing && existing !== canonicalPath) {
    aliasMap.set(aliasPath, null);
    return;
  }
  if (!existing) {
    aliasMap.set(aliasPath, canonicalPath);
  }
}
function toRewriteTarget(relativePath) {
  const [sectionName, ...rest] = relativePath.split(path.sep);
  const sectionSlug = slugifySegment(sectionName);
  const lastSegment = rest.at(-1) ?? "";
  const isIndexFile = lastSegment.toLowerCase() === "index.md";
  const withoutExtension = rest.map((segment) => segment.replace(/\.md$/i, ""));
  const cleaned = withoutExtension.filter((segment, index) => !(segment.toLowerCase() === "index" && index === withoutExtension.length - 1)).map((segment) => slugifySegment(segment)).filter(Boolean);
  if (cleaned.length === 0) {
    return `${sectionSlug}/index.md`;
  }
  return isIndexFile ? `${sectionSlug}/${cleaned.join("/")}/index.md` : `${sectionSlug}/${cleaned.join("/")}.md`;
}
function buildDirectoryItems(sectionSlug, absoluteDir, relativeDir = "") {
  const entries = sortEntries(
    fs.readdirSync(absoluteDir, { withFileTypes: true }).filter((entry) => !entry.name.startsWith(".")),
    sectionSlug,
    relativeDir
  );
  const items = [];
  const indexFile = path.join(absoluteDir, "index.md");
  const hasIndex = fs.existsSync(indexFile);
  const contentEntries = entries.filter(
    (entry) => entry.isDirectory() || entry.isFile() && entry.name.toLowerCase().endsWith(".md") && entry.name.toLowerCase() !== "index.md"
  );
  if (relativeDir === "") {
    items.push({ text: "Index", link: `/${sectionSlug}/` });
  }
  for (const entry of contentEntries) {
    if (entry.isFile()) {
      const relativeFile = path.join(relativeDir, entry.name);
      items.push({
        text: humanizeName(entry.name),
        link: toLink(sectionSlug, relativeFile)
      });
      continue;
    }
    const childRelativeDir = path.join(relativeDir, entry.name);
    const childAbsoluteDir = path.join(absoluteDir, entry.name);
    const childItems = buildDirectoryItems(sectionSlug, childAbsoluteDir, childRelativeDir);
    const childIndexPath = path.join(childAbsoluteDir, "index.md");
    const childTitle = humanizeName(entry.name);
    if (fs.existsSync(childIndexPath) && childItems.length === 1) {
      items.push({
        text: childTitle,
        link: toLink(sectionSlug, path.join(childRelativeDir, "index.md"))
      });
      continue;
    }
    if (fs.existsSync(childIndexPath)) {
      childItems.unshift({
        text: childTitle,
        link: toLink(sectionSlug, path.join(childRelativeDir, "index.md"))
      });
    }
    items.push({
      text: childTitle,
      collapsed: true,
      items: childItems
    });
  }
  if (relativeDir !== "" && hasIndex && contentEntries.length === 0) {
    return [
      {
        text: humanizeName(path.basename(absoluteDir)),
        link: toLink(sectionSlug, path.join(relativeDir, "index.md"))
      }
    ];
  }
  return items;
}
function createContentNavigation({ docsRoot: docsRoot2 }) {
  const contentRoot = path.join(docsRoot2, "content");
  const sections = getTopLevelSections(contentRoot);
  const nav2 = [];
  const sidebar2 = {};
  const rewrites2 = {};
  const aliasCandidates = /* @__PURE__ */ new Map();
  for (const section of sections) {
    const sectionSlug = slugifySegment(section.name);
    const sectionTitle = TITLE_OVERRIDES[section.name] ?? humanizeName(section.name);
    const sectionDir = path.join(contentRoot, section.name);
    const sidebarItems = buildDirectoryItems(sectionSlug, sectionDir);
    nav2.push({
      text: sectionTitle,
      link: `/${sectionSlug}/`
    });
    sidebar2[`/${sectionSlug}/`] = [
      {
        text: sectionTitle,
        items: sidebarItems
      }
    ];
    const stack = [sectionDir];
    while (stack.length > 0) {
      const currentDir = stack.pop();
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);
        if (entry.isDirectory()) {
          stack.push(fullPath);
          continue;
        }
        if (!entry.name.toLowerCase().endsWith(".md")) {
          continue;
        }
        const relativePath = path.relative(contentRoot, fullPath);
        const canonicalPath = toLink(sectionSlug, path.relative(sectionDir, fullPath));
        rewrites2[path.join("content", relativePath).split(path.sep).join("/")] = toRewriteTarget(relativePath);
        registerAlias(aliasCandidates, stripNumericPrefixesFromRoute(canonicalPath), canonicalPath);
      }
    }
  }
  const linkAliases2 = new Map(
    Array.from(aliasCandidates.entries()).filter(([, canonicalPath]) => canonicalPath !== null)
  );
  return { nav: nav2, sidebar: sidebar2, rewrites: rewrites2, linkAliases: linkAliases2 };
}

// scripts/assets/vite-plugin.mjs
import { createReadStream } from "node:fs";
import crypto from "node:crypto";
import fs2 from "node:fs/promises";
import syncFs from "node:fs";
import path2 from "node:path";
var zipsUrlPrefix = "/assets/zips/";
function getZipNameFromRequest(requestUrl, base2) {
  const pathname = decodeURIComponent(new URL(requestUrl, "http://localhost").pathname);
  const prefixes = [zipsUrlPrefix];
  if (base2 && base2 !== "/") {
    prefixes.push(`${base2}${zipsUrlPrefix.slice(1)}`);
  }
  const zipName = prefixes.filter((prefix) => pathname.startsWith(prefix)).map((prefix) => pathname.slice(prefix.length)).find(Boolean);
  if (!zipName || zipName !== path2.basename(zipName) || !zipName.endsWith(".zip")) {
    return null;
  }
  return zipName;
}
async function copyZipAssets(sourceRoot, outputRoot) {
  try {
    await fs2.access(sourceRoot);
  } catch {
    return;
  }
  const targetRoot = path2.join(outputRoot, "assets", "zips");
  await fs2.rm(targetRoot, { recursive: true, force: true });
  await fs2.mkdir(targetRoot, { recursive: true });
  const entries = await fs2.readdir(sourceRoot, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".zip")) {
      continue;
    }
    await fs2.copyFile(path2.join(sourceRoot, entry.name), path2.join(targetRoot, entry.name));
  }
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function getZipAssetVersion(zipName, zipsRoot, zipVersionCache) {
  const filePath = path2.join(zipsRoot, zipName);
  try {
    const stats = syncFs.statSync(filePath);
    const cached = zipVersionCache.get(filePath);
    if (cached && cached.mtimeMs === stats.mtimeMs && cached.size === stats.size) {
      return cached.version;
    }
    const version = crypto.createHash("sha256").update(syncFs.readFileSync(filePath)).digest("hex").slice(0, 12);
    zipVersionCache.set(filePath, {
      mtimeMs: stats.mtimeMs,
      size: stats.size,
      version
    });
    return version;
  } catch {
    return null;
  }
}
function createZipUrlPattern(base2) {
  const prefixes = [zipsUrlPrefix];
  if (base2 && base2 !== "/") {
    prefixes.push(`${base2}${zipsUrlPrefix.slice(1)}`);
  }
  return new RegExp(
    `(${prefixes.map(escapeRegExp).join("|")})([A-Za-z0-9._-]+\\.zip)(\\?[^"'\\s<>)]*)?`,
    "g"
  );
}
function addZipUrlVersions(source, { zipsRoot, base: base2, zipVersionCache }) {
  const zipUrlPattern = createZipUrlPattern(base2);
  return source.replace(zipUrlPattern, (match, prefix, zipName, query = "") => {
    const version = getZipAssetVersion(zipName, zipsRoot, zipVersionCache);
    if (!version) {
      return match;
    }
    const searchParams = new URLSearchParams(query.startsWith("?") ? query.slice(1) : "");
    searchParams.set("v", version);
    return `${prefix}${zipName}?${searchParams.toString()}`;
  });
}
function createZipAssetsPlugin({ docsRoot: docsRoot2, base: base2 }) {
  const zipsRoot = path2.join(docsRoot2, "assets", "zips");
  const copiedOutputRoots = /* @__PURE__ */ new Set();
  const zipVersionCache = /* @__PURE__ */ new Map();
  let resolvedConfig;
  return {
    name: "zip-assets",
    configResolved(config) {
      resolvedConfig = config;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || req.method !== "GET" && req.method !== "HEAD") {
          next();
          return;
        }
        const zipName = getZipNameFromRequest(req.url, base2);
        if (!zipName) {
          next();
          return;
        }
        const filePath = path2.join(zipsRoot, zipName);
        try {
          await fs2.access(filePath);
        } catch {
          next();
          return;
        }
        res.setHeader("Content-Type", "application/zip");
        res.setHeader("Content-Disposition", `attachment; filename="${zipName}"`);
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        createReadStream(filePath).pipe(res);
      });
    },
    generateBundle(options, bundle) {
      for (const asset of Object.values(bundle)) {
        if (asset.type === "chunk") {
          asset.code = addZipUrlVersions(asset.code, { zipsRoot, base: base2, zipVersionCache });
          continue;
        }
        if (asset.type === "asset" && typeof asset.source === "string") {
          asset.source = addZipUrlVersions(asset.source, { zipsRoot, base: base2, zipVersionCache });
        }
      }
    },
    async writeBundle(options) {
      const outputRoot = options.dir ? path2.resolve(options.dir) : path2.resolve(resolvedConfig.root, resolvedConfig.build.outDir);
      if (copiedOutputRoots.has(outputRoot)) {
        return;
      }
      copiedOutputRoots.add(outputRoot);
      await copyZipAssets(zipsRoot, outputRoot);
    }
  };
}

// scripts/content/vite-plugin.mjs
import crypto2 from "node:crypto";
import fs3 from "node:fs";
import path3 from "node:path";
var zipsPathPrefix = "/assets/zips/";
function getZipAssetName(pathname, base2) {
  const prefixes = [zipsPathPrefix];
  if (base2 && base2 !== "/") {
    prefixes.push(`${base2}${zipsPathPrefix.slice(1)}`);
  }
  const zipName = prefixes.filter((prefix) => pathname.startsWith(prefix)).map((prefix) => pathname.slice(prefix.length)).find(Boolean);
  if (!zipName || zipName !== path3.basename(zipName) || !zipName.endsWith(".zip")) {
    return null;
  }
  return zipName;
}
function getZipAssetVersion2(zipName, docsRoot2, zipVersionCache) {
  const filePath = path3.join(docsRoot2, "assets", "zips", zipName);
  try {
    const stats = fs3.statSync(filePath);
    const cached = zipVersionCache.get(filePath);
    if (cached && cached.mtimeMs === stats.mtimeMs && cached.size === stats.size) {
      return cached.version;
    }
    const version = crypto2.createHash("sha256").update(fs3.readFileSync(filePath)).digest("hex").slice(0, 12);
    zipVersionCache.set(filePath, {
      mtimeMs: stats.mtimeMs,
      size: stats.size,
      version
    });
    return version;
  } catch {
    return null;
  }
}
function rewriteZipAssetUrl(url, { docsRoot: docsRoot2, base: base2, zipVersionCache }) {
  if (!url.startsWith("/") || url.startsWith("//")) {
    return url;
  }
  const parsed = new URL(url, "https://example.com");
  const zipName = getZipAssetName(parsed.pathname, base2);
  if (!zipName) {
    return url;
  }
  const version = getZipAssetVersion2(zipName, docsRoot2, zipVersionCache);
  if (!version) {
    return url;
  }
  parsed.searchParams.set("v", version);
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}
function rewriteInternalUrl(url, context) {
  const { linkAliases: linkAliases2 } = context;
  if (!url.startsWith("/") || url.startsWith("//")) {
    return url;
  }
  const parsed = new URL(url, "https://example.com");
  const alias = linkAliases2.get(parsed.pathname) ?? linkAliases2.get(parsed.pathname.endsWith("/") ? parsed.pathname.slice(0, -1) : `${parsed.pathname}/`);
  if (!alias) {
    return rewriteZipAssetUrl(url, context);
  }
  return rewriteZipAssetUrl(`${alias}${parsed.search}${parsed.hash}`, context);
}
function rewriteMarkdownLinks(source, context) {
  const markdownLinkPattern = /(!?\[[^\]]*]\()([^) \t\n]+)(\))/g;
  const htmlAttributePattern = /((?:href|src)=["'])(\/[^"']+)(["'])/g;
  const withMarkdownLinks = source.replace(markdownLinkPattern, (fullMatch, prefix, url, suffix) => {
    return `${prefix}${rewriteInternalUrl(url, context)}${suffix}`;
  });
  return withMarkdownLinks.replace(htmlAttributePattern, (fullMatch, prefix, url, suffix) => {
    return `${prefix}${rewriteInternalUrl(url, context)}${suffix}`;
  });
}
function createContentStructurePlugin({ docsRoot: docsRoot2, linkAliases: linkAliases2, base: base2 }) {
  const contentRoot = path3.join(docsRoot2, "content");
  const vitepressRoot = path3.join(docsRoot2, ".vitepress");
  const configPath = path3.join(vitepressRoot, "config.mts");
  const zipVersionCache = /* @__PURE__ */ new Map();
  let restartTimer;
  const transformContext = { docsRoot: docsRoot2, linkAliases: linkAliases2, base: base2, zipVersionCache };
  return {
    name: "content-structure-restart",
    transform(code, id) {
      const cleanId = id.split("?", 1)[0];
      if (!cleanId.startsWith(docsRoot2) || cleanId.startsWith(vitepressRoot) || !cleanId.endsWith(".md")) {
        return null;
      }
      return rewriteMarkdownLinks(code, transformContext);
    },
    configureServer(server) {
      server.watcher.add(contentRoot);
      const structureEvents = ["add", "unlink", "addDir", "unlinkDir"];
      const scheduleRestart = (event, filePath) => {
        if (!structureEvents.includes(event) || !path3.resolve(filePath).startsWith(contentRoot)) {
          return;
        }
        clearTimeout(restartTimer);
        restartTimer = setTimeout(() => {
          server.config.logger.info("Content tree changed: reloading config to rebuild generated navigation.");
          server.watcher.emit("change", configPath);
        }, 120);
      };
      server.watcher.on("all", scheduleRestart);
    }
  };
}

// scripts/excalidraw/vite-plugin.mjs
import path5 from "node:path";

// scripts/excalidraw/export.mjs
import fs4 from "node:fs/promises";
import path4 from "node:path";
import { JSDOM } from "file:///Users/nicolasmuller/Repositories/bbz-biel/288-javascript/node_modules/jsdom/lib/api.js";
var EXCALIDRAW_SUFFIX = ".excalidraw.json";
var exportUtilsPromise;
function createFontFaceStub() {
  return class FakeFontFace {
    constructor(family, source, descriptors = {}) {
      this.family = family;
      this.source = source;
      this.style = descriptors.style ?? "normal";
      this.weight = descriptors.weight ?? "400";
      this.stretch = descriptors.stretch ?? "normal";
      this.display = descriptors.display ?? "swap";
      this.unicodeRange = descriptors.unicodeRange ?? "U+0-10FFFF";
      this.status = "loaded";
    }
    async load() {
      return this;
    }
  };
}
function defineTemporaryGlobal(modifiedGlobals, key, descriptor) {
  modifiedGlobals.push({
    key,
    hadOwnProperty: Object.prototype.hasOwnProperty.call(globalThis, key),
    previousDescriptor: Object.getOwnPropertyDescriptor(globalThis, key)
  });
  Object.defineProperty(globalThis, key, {
    ...descriptor,
    configurable: true
  });
}
async function withBrowserGlobals(run) {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://example.com/"
  });
  const modifiedGlobals = [];
  for (const key of Reflect.ownKeys(dom.window)) {
    if (key in globalThis) {
      continue;
    }
    defineTemporaryGlobal(modifiedGlobals, key, Object.getOwnPropertyDescriptor(dom.window, key));
  }
  defineTemporaryGlobal(modifiedGlobals, "devicePixelRatio", {
    value: 1,
    writable: true
  });
  defineTemporaryGlobal(modifiedGlobals, "FontFace", {
    value: createFontFaceStub(),
    writable: true
  });
  if (!document.fonts) {
    document.fonts = {
      add() {
      },
      ready: Promise.resolve()
    };
  }
  try {
    return await run();
  } finally {
    for (const entry of modifiedGlobals.reverse()) {
      if (entry.hadOwnProperty && entry.previousDescriptor) {
        Object.defineProperty(globalThis, entry.key, entry.previousDescriptor);
      } else {
        delete globalThis[entry.key];
      }
    }
  }
}
async function ensureRuntime() {
  if (!exportUtilsPromise) {
    exportUtilsPromise = withBrowserGlobals(() => import("file:///Users/nicolasmuller/Repositories/bbz-biel/288-javascript/node_modules/@excalidraw/utils/dist/prod/index.js"));
  }
  return exportUtilsPromise;
}
async function walkFiles(rootDir) {
  const entries = await fs4.readdir(rootDir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path4.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walkFiles(fullPath));
      continue;
    }
    files.push(fullPath);
  }
  return files;
}
function getDiagramDirectories(docsRoot2) {
  return {
    diagramsDir: path4.join(docsRoot2, "assets", "diagrams"),
    imagesDir: path4.join(docsRoot2, "assets", "images")
  };
}
function isExcalidrawSource(filePath, directories) {
  return filePath.startsWith(directories.diagramsDir) && filePath.endsWith(EXCALIDRAW_SUFFIX);
}
function getSvgOutputPath(sourcePath, directories) {
  const relativePath = path4.relative(directories.diagramsDir, sourcePath);
  const svgRelativePath = relativePath.replace(/\.excalidraw\.json$/, ".svg");
  return path4.join(directories.imagesDir, svgRelativePath);
}
async function exportExcalidrawFile(sourcePath, directories) {
  const { exportToSvg } = await ensureRuntime();
  const raw = await fs4.readFile(sourcePath, "utf8");
  const diagram = JSON.parse(raw);
  const svg = await withBrowserGlobals(
    () => exportToSvg({
      elements: diagram.elements ?? [],
      appState: {
        viewBackgroundColor: "#ffffff",
        exportBackground: true,
        ...diagram.appState ?? {}
      },
      files: diagram.files ?? {}
    })
  );
  const outputPath = getSvgOutputPath(sourcePath, directories);
  await fs4.mkdir(path4.dirname(outputPath), { recursive: true });
  await fs4.writeFile(outputPath, `${svg.outerHTML}
`, "utf8");
  return outputPath;
}
async function removeGeneratedSvg(sourcePath, directories) {
  const outputPath = getSvgOutputPath(sourcePath, directories);
  await fs4.rm(outputPath, { force: true });
  return outputPath;
}
async function exportAllExcalidrawFiles(docsRoot2) {
  const directories = getDiagramDirectories(docsRoot2);
  let files = [];
  try {
    files = await walkFiles(directories.diagramsDir);
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
  const sources = files.filter((filePath) => isExcalidrawSource(filePath, directories));
  const outputs = [];
  for (const sourcePath of sources) {
    outputs.push(await exportExcalidrawFile(sourcePath, directories));
  }
  return outputs;
}

// scripts/excalidraw/vite-plugin.mjs
function createExcalidrawExportPlugin({ docsRoot: docsRoot2 }) {
  const directories = getDiagramDirectories(docsRoot2);
  return {
    name: "local-excalidraw-export",
    async buildStart() {
      await exportAllExcalidrawFiles(docsRoot2);
    },
    configureServer(server) {
      const logger = server.config.logger;
      exportAllExcalidrawFiles(docsRoot2).catch((error) => {
        logger.error(`Failed to export Excalidraw diagrams: ${error.message}`);
      });
      const exportAndReload = async (filePath, action) => {
        if (!isExcalidrawSource(filePath, directories)) {
          return;
        }
        if (action === "unlink") {
          const removedPath = await removeGeneratedSvg(filePath, directories);
          logger.info(`Removed generated SVG ${path5.relative(docsRoot2, removedPath)}`);
        } else {
          const outputPath = await exportExcalidrawFile(filePath, directories);
          logger.info(`Exported ${path5.relative(docsRoot2, outputPath)}`);
        }
        server.ws.send({ type: "full-reload" });
      };
      const onAdd = (filePath) => {
        exportAndReload(filePath, "add").catch((error) => logger.error(error.message));
      };
      const onChange = (filePath) => {
        exportAndReload(filePath, "change").catch((error) => logger.error(error.message));
      };
      const onUnlink = (filePath) => {
        exportAndReload(filePath, "unlink").catch((error) => logger.error(error.message));
      };
      server.watcher.on("add", onAdd);
      server.watcher.on("change", onChange);
      server.watcher.on("unlink", onUnlink);
      return () => {
        server.watcher.off("add", onAdd);
        server.watcher.off("change", onChange);
        server.watcher.off("unlink", onUnlink);
      };
    }
  };
}

// scripts/content/solutions-plugin.mjs
import path7 from "node:path";

// scripts/content/solutions.mjs
import fs5 from "node:fs";
import path6 from "node:path";
import { pathToFileURL } from "node:url";
var solutionBlockPattern = /<details>\s*<summary>[^<]*L(?:ö|oe)sung[^<]*<\/summary>[\s\S]*?<\/details>\n*/gi;
function slugifySegment2(value) {
  return value.replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase();
}
function getChapterSlug(filePath, docsRoot2) {
  const contentRoot = path6.join(docsRoot2, "content");
  const relative = path6.relative(contentRoot, filePath);
  if (relative.startsWith("..")) {
    return null;
  }
  const segments = relative.split(path6.sep);
  if (segments.length < 2) {
    return null;
  }
  const chapter = segments.length > 2 ? segments[1] : segments[1].replace(/\.md$/i, "");
  return slugifySegment2(chapter);
}
async function loadSolutionsConfig(repoRoot2) {
  const configPath = path6.join(repoRoot2, "loesungen.config.mjs");
  if (!fs5.existsSync(configPath)) {
    return { standard: true, kapitel: {}, hinweisAnzeigen: false, hinweisText: "" };
  }
  const moduleUrl = `${pathToFileURL(configPath).href}?t=${fs5.statSync(configPath).mtimeMs}`;
  const imported = await import(moduleUrl);
  const config = imported.loesungenConfig ?? imported.default ?? {};
  return {
    standard: config.standard ?? false,
    kapitel: config.kapitel ?? {},
    hinweisAnzeigen: config.hinweisAnzeigen ?? false,
    hinweisText: config.hinweisText ?? "Die L\xF6sungen sind aktuell ausgeblendet."
  };
}
function areSolutionsVisible(chapterSlug, config) {
  if (chapterSlug && Object.prototype.hasOwnProperty.call(config.kapitel, chapterSlug)) {
    return config.kapitel[chapterSlug] === true;
  }
  return config.standard === true;
}
function removeSolutions(source, config) {
  if (!solutionBlockPattern.test(source)) {
    solutionBlockPattern.lastIndex = 0;
    return source;
  }
  solutionBlockPattern.lastIndex = 0;
  const withoutSolutions = source.replace(solutionBlockPattern, "");
  if (!config.hinweisAnzeigen) {
    return withoutSolutions;
  }
  const lines = withoutSolutions.split("\n");
  const headingIndex = lines.findIndex((line) => line.startsWith("# "));
  if (headingIndex === -1) {
    return withoutSolutions;
  }
  lines.splice(headingIndex + 1, 0, "", `> \u{1F512} ${config.hinweisText}`);
  return lines.join("\n");
}

// scripts/content/solutions-plugin.mjs
function createSolutionsPlugin({ docsRoot: docsRoot2, repoRoot: repoRoot2 }) {
  const configPath = path7.join(repoRoot2, "loesungen.config.mjs");
  const vitepressRoot = path7.join(docsRoot2, ".vitepress");
  const vitepressConfigPath = path7.join(vitepressRoot, "config.mts");
  let config;
  return {
    name: "loesungen",
    // "pre" sorgt dafür, dass wir das rohe Markdown sehen und nicht das fertige Vue-Modul.
    enforce: "pre",
    async buildStart() {
      config = await loadSolutionsConfig(repoRoot2);
    },
    async transform(code, id) {
      const cleanId = id.split("?", 1)[0];
      if (!cleanId.startsWith(docsRoot2) || cleanId.startsWith(vitepressRoot) || !cleanId.endsWith(".md")) {
        return null;
      }
      config = config ?? await loadSolutionsConfig(repoRoot2);
      const chapterSlug = getChapterSlug(cleanId, docsRoot2);
      if (areSolutionsVisible(chapterSlug, config)) {
        return null;
      }
      return removeSolutions(code, config);
    },
    configureServer(server) {
      server.watcher.add(configPath);
      server.watcher.on("change", async (filePath) => {
        if (path7.resolve(filePath) !== configPath) {
          return;
        }
        config = await loadSolutionsConfig(repoRoot2);
        server.config.logger.info("loesungen.config.mjs ge\xE4ndert: Seiten werden neu aufgebaut.");
        server.watcher.emit("change", vitepressConfigPath);
      });
    }
  };
}

// docs/.vitepress/config.mts
var __vite_injected_original_import_meta_url = "file:///Users/nicolasmuller/Repositories/bbz-biel/288-javascript/docs/.vitepress/config.mts";
var docsRoot = path8.resolve(path8.dirname(fileURLToPath(__vite_injected_original_import_meta_url)), "..");
var repoRoot = path8.resolve(docsRoot, "..");
var { nav, sidebar, rewrites, linkAliases } = createContentNavigation({ docsRoot });
var config_default = defineConfig({
  title: siteConfig.title,
  description: siteConfig.description,
  lang: "de-CH",
  base,
  cleanUrls: true,
  rewrites,
  lastUpdated: true,
  appearance: false,
  head: [
    ["meta", { name: "theme-color", content: "#165f68" }],
    ["meta", { name: "apple-mobile-web-app-title", content: siteConfig.title }]
  ],
  vite: {
    plugins: [
      createSolutionsPlugin({ docsRoot, repoRoot }),
      createContentStructurePlugin({ docsRoot, linkAliases, base }),
      createExcalidrawExportPlugin({ docsRoot }),
      createZipAssetsPlugin({ docsRoot, base })
    ]
  },
  themeConfig: {
    logo: "/logo.png",
    search: {
      provider: "local"
    },
    nav,
    sidebar,
    outline: {
      level: [2, 3],
      label: "Auf dieser Seite"
    },
    footer: {
      message: "Markdown-first Unterrichtsmaterialien mit einer gemeinsamen VitePress-Basis.",
      copyright: "Pflege den Base Path in site.config.mjs."
    }
  }
});
export {
  config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiZG9jcy8udml0ZXByZXNzL2NvbmZpZy5tdHMiLCAic2l0ZS5jb25maWcubWpzIiwgInNjcmlwdHMvY29udGVudC9uYXZpZ2F0aW9uLm1qcyIsICJzY3JpcHRzL2Fzc2V0cy92aXRlLXBsdWdpbi5tanMiLCAic2NyaXB0cy9jb250ZW50L3ZpdGUtcGx1Z2luLm1qcyIsICJzY3JpcHRzL2V4Y2FsaWRyYXcvdml0ZS1wbHVnaW4ubWpzIiwgInNjcmlwdHMvZXhjYWxpZHJhdy9leHBvcnQubWpzIiwgInNjcmlwdHMvY29udGVudC9zb2x1dGlvbnMtcGx1Z2luLm1qcyIsICJzY3JpcHRzL2NvbnRlbnQvc29sdXRpb25zLm1qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIi9Vc2Vycy9uaWNvbGFzbXVsbGVyL1JlcG9zaXRvcmllcy9iYnotYmllbC8yODgtamF2YXNjcmlwdC9kb2NzLy52aXRlcHJlc3NcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9Vc2Vycy9uaWNvbGFzbXVsbGVyL1JlcG9zaXRvcmllcy9iYnotYmllbC8yODgtamF2YXNjcmlwdC9kb2NzLy52aXRlcHJlc3MvY29uZmlnLm10c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvZG9jcy8udml0ZXByZXNzL2NvbmZpZy5tdHNcIjtpbXBvcnQgcGF0aCBmcm9tIFwibm9kZTpwYXRoXCI7XG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSBcIm5vZGU6dXJsXCI7XG5pbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tIFwidml0ZXByZXNzXCI7XG5pbXBvcnQgeyBiYXNlLCBzaXRlQ29uZmlnIH0gZnJvbSBcIi4uLy4uL3NpdGUuY29uZmlnLm1qc1wiO1xuaW1wb3J0IHsgY3JlYXRlQ29udGVudE5hdmlnYXRpb24gfSBmcm9tIFwiLi4vLi4vc2NyaXB0cy9jb250ZW50L25hdmlnYXRpb24ubWpzXCI7XG5pbXBvcnQgeyBjcmVhdGVaaXBBc3NldHNQbHVnaW4gfSBmcm9tIFwiLi4vLi4vc2NyaXB0cy9hc3NldHMvdml0ZS1wbHVnaW4ubWpzXCI7XG5pbXBvcnQgeyBjcmVhdGVDb250ZW50U3RydWN0dXJlUGx1Z2luIH0gZnJvbSBcIi4uLy4uL3NjcmlwdHMvY29udGVudC92aXRlLXBsdWdpbi5tanNcIjtcbmltcG9ydCB7IGNyZWF0ZUV4Y2FsaWRyYXdFeHBvcnRQbHVnaW4gfSBmcm9tIFwiLi4vLi4vc2NyaXB0cy9leGNhbGlkcmF3L3ZpdGUtcGx1Z2luLm1qc1wiO1xuaW1wb3J0IHsgY3JlYXRlU29sdXRpb25zUGx1Z2luIH0gZnJvbSBcIi4uLy4uL3NjcmlwdHMvY29udGVudC9zb2x1dGlvbnMtcGx1Z2luLm1qc1wiO1xuXG5jb25zdCBkb2NzUm9vdCA9IHBhdGgucmVzb2x2ZShwYXRoLmRpcm5hbWUoZmlsZVVSTFRvUGF0aChpbXBvcnQubWV0YS51cmwpKSwgXCIuLlwiKTtcbmNvbnN0IHJlcG9Sb290ID0gcGF0aC5yZXNvbHZlKGRvY3NSb290LCBcIi4uXCIpO1xuY29uc3QgeyBuYXYsIHNpZGViYXIsIHJld3JpdGVzLCBsaW5rQWxpYXNlcyB9ID0gY3JlYXRlQ29udGVudE5hdmlnYXRpb24oeyBkb2NzUm9vdCB9KTtcblxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcbiAgdGl0bGU6IHNpdGVDb25maWcudGl0bGUsXG4gIGRlc2NyaXB0aW9uOiBzaXRlQ29uZmlnLmRlc2NyaXB0aW9uLFxuICBsYW5nOiBcImRlLUNIXCIsXG4gIGJhc2UsXG4gIGNsZWFuVXJsczogdHJ1ZSxcbiAgcmV3cml0ZXMsXG4gIGxhc3RVcGRhdGVkOiB0cnVlLFxuICBhcHBlYXJhbmNlOiBmYWxzZSxcbiAgaGVhZDogW1xuICAgIFtcIm1ldGFcIiwgeyBuYW1lOiBcInRoZW1lLWNvbG9yXCIsIGNvbnRlbnQ6IFwiIzE2NWY2OFwiIH1dLFxuICAgIFtcIm1ldGFcIiwgeyBuYW1lOiBcImFwcGxlLW1vYmlsZS13ZWItYXBwLXRpdGxlXCIsIGNvbnRlbnQ6IHNpdGVDb25maWcudGl0bGUgfV1cbiAgXSxcbiAgdml0ZToge1xuICAgIHBsdWdpbnM6IFtcbiAgICAgIGNyZWF0ZVNvbHV0aW9uc1BsdWdpbih7IGRvY3NSb290LCByZXBvUm9vdCB9KSxcbiAgICAgIGNyZWF0ZUNvbnRlbnRTdHJ1Y3R1cmVQbHVnaW4oeyBkb2NzUm9vdCwgbGlua0FsaWFzZXMsIGJhc2UgfSksXG4gICAgICBjcmVhdGVFeGNhbGlkcmF3RXhwb3J0UGx1Z2luKHsgZG9jc1Jvb3QgfSksXG4gICAgICBjcmVhdGVaaXBBc3NldHNQbHVnaW4oeyBkb2NzUm9vdCwgYmFzZSB9KVxuICAgIF1cbiAgfSxcbiAgdGhlbWVDb25maWc6IHtcbiAgICBsb2dvOiBcIi9sb2dvLnBuZ1wiLFxuICAgIHNlYXJjaDoge1xuICAgICAgcHJvdmlkZXI6IFwibG9jYWxcIlxuICAgIH0sXG4gICAgbmF2LFxuICAgIHNpZGViYXIsXG4gICAgb3V0bGluZToge1xuICAgICAgbGV2ZWw6IFsyLCAzXSxcbiAgICAgIGxhYmVsOiBcIkF1ZiBkaWVzZXIgU2VpdGVcIlxuICAgIH0sXG4gICAgZm9vdGVyOiB7XG4gICAgICBtZXNzYWdlOiBcIk1hcmtkb3duLWZpcnN0IFVudGVycmljaHRzbWF0ZXJpYWxpZW4gbWl0IGVpbmVyIGdlbWVpbnNhbWVuIFZpdGVQcmVzcy1CYXNpcy5cIixcbiAgICAgIGNvcHlyaWdodDogXCJQZmxlZ2UgZGVuIEJhc2UgUGF0aCBpbiBzaXRlLmNvbmZpZy5tanMuXCJcbiAgICB9XG4gIH1cbn0pO1xuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHRcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9Vc2Vycy9uaWNvbGFzbXVsbGVyL1JlcG9zaXRvcmllcy9iYnotYmllbC8yODgtamF2YXNjcmlwdC9zaXRlLmNvbmZpZy5tanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL1VzZXJzL25pY29sYXNtdWxsZXIvUmVwb3NpdG9yaWVzL2Jiei1iaWVsLzI4OC1qYXZhc2NyaXB0L3NpdGUuY29uZmlnLm1qc1wiO2V4cG9ydCBjb25zdCBzaXRlQ29uZmlnID0ge1xuICB0aXRsZTogXCIyODggSmF2YXNjcmlwdFwiLFxuICBkZXNjcmlwdGlvbjogXCIyODggSmF2YXNjcmlwdCBLdXJzIEJCWiBCaWVsIEJpZW5uZVwiLFxuICByZXBvTmFtZTogXCIyODgtamF2YXNjcmlwdFwiLFxufTtcblxuZnVuY3Rpb24gbm9ybWFsaXplQmFzZSh2YWx1ZSkge1xuICBpZiAoIXZhbHVlIHx8IHZhbHVlID09PSBcIi9cIikge1xuICAgIHJldHVybiBcIi9cIjtcbiAgfVxuXG4gIGNvbnN0IHdpdGhMZWFkaW5nU2xhc2ggPSB2YWx1ZS5zdGFydHNXaXRoKFwiL1wiKSA/IHZhbHVlIDogYC8ke3ZhbHVlfWA7XG4gIHJldHVybiB3aXRoTGVhZGluZ1NsYXNoLmVuZHNXaXRoKFwiL1wiKVxuICAgID8gd2l0aExlYWRpbmdTbGFzaFxuICAgIDogYCR7d2l0aExlYWRpbmdTbGFzaH0vYDtcbn1cblxuZXhwb3J0IGNvbnN0IGJhc2UgPSBub3JtYWxpemVCYXNlKFxuICBwcm9jZXNzLmVudi5WSVRFUFJFU1NfQkFTRSA/P1xuICAgIChzaXRlQ29uZmlnLnJlcG9OYW1lID8gYC8ke3NpdGVDb25maWcucmVwb05hbWV9L2AgOiBcIi9cIiksXG4pO1xuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9jb250ZW50XCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9jb250ZW50L25hdmlnYXRpb24ubWpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9Vc2Vycy9uaWNvbGFzbXVsbGVyL1JlcG9zaXRvcmllcy9iYnotYmllbC8yODgtamF2YXNjcmlwdC9zY3JpcHRzL2NvbnRlbnQvbmF2aWdhdGlvbi5tanNcIjtpbXBvcnQgZnMgZnJvbSBcIm5vZGU6ZnNcIjtcbmltcG9ydCBwYXRoIGZyb20gXCJub2RlOnBhdGhcIjtcblxuY29uc3QgVElUTEVfT1ZFUlJJREVTID0ge1xuICBtb2R1bDogXCJNb2R1bFwiLFxuICBqc2dhbWU6IFwiSlNHYW1lXCIsXG4gIGluaXRCQlpHYW1lOiBcImluaXRCQlpHYW1lXCIsXG4gIGlzQ29sbGlkaW5nOiBcImlzQ29sbGlkaW5nXCIsXG4gIGlzS2V5UHJlc3NlZDogXCJpc0tleVByZXNzZWRcIixcbiAgbW92ZUVsZW1lbnQ6IFwibW92ZUVsZW1lbnRcIixcbiAgc2V0UG9zaXRpb246IFwic2V0UG9zaXRpb25cIlxufTtcblxuY29uc3QgU0VDVElPTl9FTlRSWV9PUkRFUiA9IHt9O1xuXG4vLyBVbnRlcmthcGl0ZWwgb2huZSBOdW1tZXI6IEluaGFsdCBrb21tdCBpbW1lciB2b3IgQXVmZ2FiZW4uXG5jb25zdCBTVUJDSEFQVEVSX09SREVSID0gW1wiSW5oYWx0Lm1kXCIsIFwiQXVmZ2FiZW4ubWRcIl07XG5cbmZ1bmN0aW9uIHN0cmlwTnVtZXJpY1ByZWZpeChzZWdtZW50KSB7XG4gIHJldHVybiBzZWdtZW50LnJlcGxhY2UoL15cXGQrKD86LVxcZCspKi0oLispJC9pLCBcIiQxXCIpO1xufVxuXG5mdW5jdGlvbiBub3JtYWxpemVHZXJtYW4odmFsdWUpIHtcbiAgcmV0dXJuIHZhbHVlXG4gICAgLnJlcGxhY2UoL1x1MDBDNC9nLCBcIkFlXCIpXG4gICAgLnJlcGxhY2UoL1x1MDBENi9nLCBcIk9lXCIpXG4gICAgLnJlcGxhY2UoL1x1MDBEQy9nLCBcIlVlXCIpXG4gICAgLnJlcGxhY2UoL1x1MDBFNC9nLCBcImFlXCIpXG4gICAgLnJlcGxhY2UoL1x1MDBGNi9nLCBcIm9lXCIpXG4gICAgLnJlcGxhY2UoL1x1MDBGQy9nLCBcInVlXCIpXG4gICAgLnJlcGxhY2UoL1x1MDBERi9nLCBcInNzXCIpO1xufVxuXG5mdW5jdGlvbiBzbHVnaWZ5U2VnbWVudCh2YWx1ZSkge1xuICByZXR1cm4gbm9ybWFsaXplR2VybWFuKHZhbHVlKVxuICAgIC5ub3JtYWxpemUoXCJORktEXCIpXG4gICAgLnJlcGxhY2UoL1tcXHUwMzAwLVxcdTAzNmZdL2csIFwiXCIpXG4gICAgLnJlcGxhY2UoL1teYS16QS1aMC05XSsvZywgXCItXCIpXG4gICAgLnJlcGxhY2UoL14tK3wtKyQvZywgXCJcIilcbiAgICAudG9Mb3dlckNhc2UoKTtcbn1cblxuZnVuY3Rpb24gaHVtYW5pemVOYW1lKG5hbWUpIHtcbiAgY29uc3Qgd2l0aG91dEV4dGVuc2lvbiA9IG5hbWUucmVwbGFjZSgvXFwubWQkL2ksIFwiXCIpLnRyaW0oKTtcblxuICBpZiAoVElUTEVfT1ZFUlJJREVTW3dpdGhvdXRFeHRlbnNpb25dKSB7XG4gICAgcmV0dXJuIFRJVExFX09WRVJSSURFU1t3aXRob3V0RXh0ZW5zaW9uXTtcbiAgfVxuXG4gIGlmICh3aXRob3V0RXh0ZW5zaW9uLmluY2x1ZGVzKFwiIC0gXCIpKSB7XG4gICAgcmV0dXJuIHdpdGhvdXRFeHRlbnNpb24ucmVwbGFjZSgvXFxzKy9nLCBcIiBcIikudHJpbSgpO1xuICB9XG5cbiAgY29uc3Qgbm9ybWFsaXplZCA9IHdpdGhvdXRFeHRlbnNpb25cbiAgICAucmVwbGFjZSgvWy1fXSsvZywgXCIgXCIpXG4gICAgLnJlcGxhY2UoL1xccysvZywgXCIgXCIpXG4gICAgLnRyaW0oKTtcblxuICByZXR1cm4gbm9ybWFsaXplZC5jaGFyQXQoMCkudG9VcHBlckNhc2UoKSArIG5vcm1hbGl6ZWQuc2xpY2UoMSk7XG59XG5cbmZ1bmN0aW9uIGdldEVudHJ5T3JkZXIoc2VjdGlvblNsdWcsIHJlbGF0aXZlRGlyLCBlbnRyeU5hbWUpIHtcbiAgaWYgKHJlbGF0aXZlRGlyICE9PSBcIlwiKSB7XG4gICAgY29uc3QgaW5kZXggPSBTVUJDSEFQVEVSX09SREVSLmluZGV4T2YoZW50cnlOYW1lKTtcbiAgICByZXR1cm4gaW5kZXggPT09IC0xID8gTnVtYmVyLlBPU0lUSVZFX0lORklOSVRZIDogaW5kZXg7XG4gIH1cblxuICBjb25zdCBvcmRlciA9IFNFQ1RJT05fRU5UUllfT1JERVJbc2VjdGlvblNsdWddO1xuXG4gIGlmICghb3JkZXIpIHtcbiAgICByZXR1cm4gTnVtYmVyLlBPU0lUSVZFX0lORklOSVRZO1xuICB9XG5cbiAgY29uc3QgaW5kZXggPSBvcmRlci5pbmRleE9mKGVudHJ5TmFtZSk7XG4gIHJldHVybiBpbmRleCA9PT0gLTEgPyBOdW1iZXIuUE9TSVRJVkVfSU5GSU5JVFkgOiBpbmRleDtcbn1cblxuZnVuY3Rpb24gc29ydEVudHJpZXMoZW50cmllcywgc2VjdGlvblNsdWcgPSBudWxsLCByZWxhdGl2ZURpciA9IFwiXCIpIHtcbiAgcmV0dXJuIGVudHJpZXMuc29ydCgobGVmdCwgcmlnaHQpID0+IHtcbiAgICBjb25zdCBsZWZ0T3JkZXIgPSBnZXRFbnRyeU9yZGVyKHNlY3Rpb25TbHVnLCByZWxhdGl2ZURpciwgbGVmdC5uYW1lKTtcbiAgICBjb25zdCByaWdodE9yZGVyID0gZ2V0RW50cnlPcmRlcihzZWN0aW9uU2x1ZywgcmVsYXRpdmVEaXIsIHJpZ2h0Lm5hbWUpO1xuXG4gICAgaWYgKGxlZnRPcmRlciAhPT0gcmlnaHRPcmRlcikge1xuICAgICAgcmV0dXJuIGxlZnRPcmRlciAtIHJpZ2h0T3JkZXI7XG4gICAgfVxuXG4gICAgcmV0dXJuIGxlZnQubmFtZS5sb2NhbGVDb21wYXJlKHJpZ2h0Lm5hbWUsIFwiZGUtQ0hcIiwge1xuICAgICAgbnVtZXJpYzogdHJ1ZSxcbiAgICAgIHNlbnNpdGl2aXR5OiBcImJhc2VcIlxuICAgIH0pO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gZ2V0VG9wTGV2ZWxTZWN0aW9ucyhjb250ZW50Um9vdCkge1xuICBpZiAoIWZzLmV4aXN0c1N5bmMoY29udGVudFJvb3QpKSB7XG4gICAgcmV0dXJuIFtdO1xuICB9XG5cbiAgcmV0dXJuIHNvcnRFbnRyaWVzKFxuICAgIGZzXG4gICAgICAucmVhZGRpclN5bmMoY29udGVudFJvb3QsIHsgd2l0aEZpbGVUeXBlczogdHJ1ZSB9KVxuICAgICAgLmZpbHRlcigoZW50cnkpID0+IGVudHJ5LmlzRGlyZWN0b3J5KCkgJiYgIWVudHJ5Lm5hbWUuc3RhcnRzV2l0aChcIi5cIikpXG4gICk7XG59XG5cbmZ1bmN0aW9uIHRvUm91dGVTZWdtZW50cyhyZWxhdGl2ZVBhdGgpIHtcbiAgcmV0dXJuIHJlbGF0aXZlUGF0aFxuICAgIC5zcGxpdChwYXRoLnNlcClcbiAgICAuZmlsdGVyKEJvb2xlYW4pXG4gICAgLm1hcCgoc2VnbWVudCkgPT4gc2VnbWVudC5yZXBsYWNlKC9cXC5tZCQvaSwgXCJcIikpXG4gICAgLmZpbHRlcigoc2VnbWVudCwgaW5kZXgsIHNlZ21lbnRzKSA9PiAhKHNlZ21lbnQudG9Mb3dlckNhc2UoKSA9PT0gXCJpbmRleFwiICYmIGluZGV4ID09PSBzZWdtZW50cy5sZW5ndGggLSAxKSlcbiAgICAubWFwKChzZWdtZW50KSA9PiBzbHVnaWZ5U2VnbWVudChzZWdtZW50KSlcbiAgICAuZmlsdGVyKEJvb2xlYW4pO1xufVxuXG5mdW5jdGlvbiB0b0xpbmsoc2VjdGlvblNsdWcsIHJlbGF0aXZlUGF0aCkge1xuICBjb25zdCBzZWdtZW50cyA9IHRvUm91dGVTZWdtZW50cyhyZWxhdGl2ZVBhdGgpO1xuICByZXR1cm4gc2VnbWVudHMubGVuZ3RoID09PSAwID8gYC8ke3NlY3Rpb25TbHVnfS9gIDogYC8ke3NlY3Rpb25TbHVnfS8ke3NlZ21lbnRzLmpvaW4oXCIvXCIpfWA7XG59XG5cbmZ1bmN0aW9uIHN0cmlwTnVtZXJpY1ByZWZpeGVzRnJvbVJvdXRlKHJvdXRlUGF0aCkge1xuICBjb25zdCBoYXNUcmFpbGluZ1NsYXNoID0gcm91dGVQYXRoLmVuZHNXaXRoKFwiL1wiKTtcbiAgY29uc3Qgc2VnbWVudHMgPSByb3V0ZVBhdGguc3BsaXQoXCIvXCIpLmZpbHRlcihCb29sZWFuKS5tYXAoc3RyaXBOdW1lcmljUHJlZml4KTtcbiAgY29uc3QgcmVidWlsdCA9IGAvJHtzZWdtZW50cy5qb2luKFwiL1wiKX1gO1xuICByZXR1cm4gaGFzVHJhaWxpbmdTbGFzaCA/IGAke3JlYnVpbHR9L2AgOiByZWJ1aWx0O1xufVxuXG5mdW5jdGlvbiByZWdpc3RlckFsaWFzKGFsaWFzTWFwLCBhbGlhc1BhdGgsIGNhbm9uaWNhbFBhdGgpIHtcbiAgaWYgKGFsaWFzUGF0aCA9PT0gY2Fub25pY2FsUGF0aCkge1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IGV4aXN0aW5nID0gYWxpYXNNYXAuZ2V0KGFsaWFzUGF0aCk7XG5cbiAgaWYgKGV4aXN0aW5nICYmIGV4aXN0aW5nICE9PSBjYW5vbmljYWxQYXRoKSB7XG4gICAgYWxpYXNNYXAuc2V0KGFsaWFzUGF0aCwgbnVsbCk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKCFleGlzdGluZykge1xuICAgIGFsaWFzTWFwLnNldChhbGlhc1BhdGgsIGNhbm9uaWNhbFBhdGgpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHRvUmV3cml0ZVRhcmdldChyZWxhdGl2ZVBhdGgpIHtcbiAgY29uc3QgW3NlY3Rpb25OYW1lLCAuLi5yZXN0XSA9IHJlbGF0aXZlUGF0aC5zcGxpdChwYXRoLnNlcCk7XG4gIGNvbnN0IHNlY3Rpb25TbHVnID0gc2x1Z2lmeVNlZ21lbnQoc2VjdGlvbk5hbWUpO1xuICBjb25zdCBsYXN0U2VnbWVudCA9IHJlc3QuYXQoLTEpID8/IFwiXCI7XG4gIGNvbnN0IGlzSW5kZXhGaWxlID0gbGFzdFNlZ21lbnQudG9Mb3dlckNhc2UoKSA9PT0gXCJpbmRleC5tZFwiO1xuICBjb25zdCB3aXRob3V0RXh0ZW5zaW9uID0gcmVzdC5tYXAoKHNlZ21lbnQpID0+IHNlZ21lbnQucmVwbGFjZSgvXFwubWQkL2ksIFwiXCIpKTtcbiAgY29uc3QgY2xlYW5lZCA9IHdpdGhvdXRFeHRlbnNpb25cbiAgICAuZmlsdGVyKChzZWdtZW50LCBpbmRleCkgPT4gIShzZWdtZW50LnRvTG93ZXJDYXNlKCkgPT09IFwiaW5kZXhcIiAmJiBpbmRleCA9PT0gd2l0aG91dEV4dGVuc2lvbi5sZW5ndGggLSAxKSlcbiAgICAubWFwKChzZWdtZW50KSA9PiBzbHVnaWZ5U2VnbWVudChzZWdtZW50KSlcbiAgICAuZmlsdGVyKEJvb2xlYW4pO1xuXG4gIGlmIChjbGVhbmVkLmxlbmd0aCA9PT0gMCkge1xuICAgIHJldHVybiBgJHtzZWN0aW9uU2x1Z30vaW5kZXgubWRgO1xuICB9XG5cbiAgcmV0dXJuIGlzSW5kZXhGaWxlID8gYCR7c2VjdGlvblNsdWd9LyR7Y2xlYW5lZC5qb2luKFwiL1wiKX0vaW5kZXgubWRgIDogYCR7c2VjdGlvblNsdWd9LyR7Y2xlYW5lZC5qb2luKFwiL1wiKX0ubWRgO1xufVxuXG5mdW5jdGlvbiBidWlsZERpcmVjdG9yeUl0ZW1zKHNlY3Rpb25TbHVnLCBhYnNvbHV0ZURpciwgcmVsYXRpdmVEaXIgPSBcIlwiKSB7XG4gIGNvbnN0IGVudHJpZXMgPSBzb3J0RW50cmllcyhcbiAgICBmc1xuICAgICAgLnJlYWRkaXJTeW5jKGFic29sdXRlRGlyLCB7IHdpdGhGaWxlVHlwZXM6IHRydWUgfSlcbiAgICAgIC5maWx0ZXIoKGVudHJ5KSA9PiAhZW50cnkubmFtZS5zdGFydHNXaXRoKFwiLlwiKSksXG4gICAgc2VjdGlvblNsdWcsXG4gICAgcmVsYXRpdmVEaXJcbiAgKTtcblxuICBjb25zdCBpdGVtcyA9IFtdO1xuICBjb25zdCBpbmRleEZpbGUgPSBwYXRoLmpvaW4oYWJzb2x1dGVEaXIsIFwiaW5kZXgubWRcIik7XG4gIGNvbnN0IGhhc0luZGV4ID0gZnMuZXhpc3RzU3luYyhpbmRleEZpbGUpO1xuICBjb25zdCBjb250ZW50RW50cmllcyA9IGVudHJpZXMuZmlsdGVyKFxuICAgIChlbnRyeSkgPT5cbiAgICAgIGVudHJ5LmlzRGlyZWN0b3J5KCkgfHwgKGVudHJ5LmlzRmlsZSgpICYmIGVudHJ5Lm5hbWUudG9Mb3dlckNhc2UoKS5lbmRzV2l0aChcIi5tZFwiKSAmJiBlbnRyeS5uYW1lLnRvTG93ZXJDYXNlKCkgIT09IFwiaW5kZXgubWRcIilcbiAgKTtcblxuICBpZiAocmVsYXRpdmVEaXIgPT09IFwiXCIpIHtcbiAgICBpdGVtcy5wdXNoKHsgdGV4dDogXCJJbmRleFwiLCBsaW5rOiBgLyR7c2VjdGlvblNsdWd9L2AgfSk7XG4gIH1cblxuICBmb3IgKGNvbnN0IGVudHJ5IG9mIGNvbnRlbnRFbnRyaWVzKSB7XG4gICAgaWYgKGVudHJ5LmlzRmlsZSgpKSB7XG4gICAgICBjb25zdCByZWxhdGl2ZUZpbGUgPSBwYXRoLmpvaW4ocmVsYXRpdmVEaXIsIGVudHJ5Lm5hbWUpO1xuICAgICAgaXRlbXMucHVzaCh7XG4gICAgICAgIHRleHQ6IGh1bWFuaXplTmFtZShlbnRyeS5uYW1lKSxcbiAgICAgICAgbGluazogdG9MaW5rKHNlY3Rpb25TbHVnLCByZWxhdGl2ZUZpbGUpXG4gICAgICB9KTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIGNvbnN0IGNoaWxkUmVsYXRpdmVEaXIgPSBwYXRoLmpvaW4ocmVsYXRpdmVEaXIsIGVudHJ5Lm5hbWUpO1xuICAgIGNvbnN0IGNoaWxkQWJzb2x1dGVEaXIgPSBwYXRoLmpvaW4oYWJzb2x1dGVEaXIsIGVudHJ5Lm5hbWUpO1xuICAgIGNvbnN0IGNoaWxkSXRlbXMgPSBidWlsZERpcmVjdG9yeUl0ZW1zKHNlY3Rpb25TbHVnLCBjaGlsZEFic29sdXRlRGlyLCBjaGlsZFJlbGF0aXZlRGlyKTtcbiAgICBjb25zdCBjaGlsZEluZGV4UGF0aCA9IHBhdGguam9pbihjaGlsZEFic29sdXRlRGlyLCBcImluZGV4Lm1kXCIpO1xuICAgIGNvbnN0IGNoaWxkVGl0bGUgPSBodW1hbml6ZU5hbWUoZW50cnkubmFtZSk7XG5cbiAgICBpZiAoZnMuZXhpc3RzU3luYyhjaGlsZEluZGV4UGF0aCkgJiYgY2hpbGRJdGVtcy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGl0ZW1zLnB1c2goe1xuICAgICAgICB0ZXh0OiBjaGlsZFRpdGxlLFxuICAgICAgICBsaW5rOiB0b0xpbmsoc2VjdGlvblNsdWcsIHBhdGguam9pbihjaGlsZFJlbGF0aXZlRGlyLCBcImluZGV4Lm1kXCIpKVxuICAgICAgfSk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBpZiAoZnMuZXhpc3RzU3luYyhjaGlsZEluZGV4UGF0aCkpIHtcbiAgICAgIGNoaWxkSXRlbXMudW5zaGlmdCh7XG4gICAgICAgIHRleHQ6IGNoaWxkVGl0bGUsXG4gICAgICAgIGxpbms6IHRvTGluayhzZWN0aW9uU2x1ZywgcGF0aC5qb2luKGNoaWxkUmVsYXRpdmVEaXIsIFwiaW5kZXgubWRcIikpXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpdGVtcy5wdXNoKHtcbiAgICAgIHRleHQ6IGNoaWxkVGl0bGUsXG4gICAgICBjb2xsYXBzZWQ6IHRydWUsXG4gICAgICBpdGVtczogY2hpbGRJdGVtc1xuICAgIH0pO1xuICB9XG5cbiAgaWYgKHJlbGF0aXZlRGlyICE9PSBcIlwiICYmIGhhc0luZGV4ICYmIGNvbnRlbnRFbnRyaWVzLmxlbmd0aCA9PT0gMCkge1xuICAgIHJldHVybiBbXG4gICAgICB7XG4gICAgICAgIHRleHQ6IGh1bWFuaXplTmFtZShwYXRoLmJhc2VuYW1lKGFic29sdXRlRGlyKSksXG4gICAgICAgIGxpbms6IHRvTGluayhzZWN0aW9uU2x1ZywgcGF0aC5qb2luKHJlbGF0aXZlRGlyLCBcImluZGV4Lm1kXCIpKVxuICAgICAgfVxuICAgIF07XG4gIH1cblxuICByZXR1cm4gaXRlbXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVDb250ZW50TmF2aWdhdGlvbih7IGRvY3NSb290IH0pIHtcbiAgY29uc3QgY29udGVudFJvb3QgPSBwYXRoLmpvaW4oZG9jc1Jvb3QsIFwiY29udGVudFwiKTtcbiAgY29uc3Qgc2VjdGlvbnMgPSBnZXRUb3BMZXZlbFNlY3Rpb25zKGNvbnRlbnRSb290KTtcbiAgY29uc3QgbmF2ID0gW107XG4gIGNvbnN0IHNpZGViYXIgPSB7fTtcbiAgY29uc3QgcmV3cml0ZXMgPSB7fTtcbiAgY29uc3QgYWxpYXNDYW5kaWRhdGVzID0gbmV3IE1hcCgpO1xuXG4gIGZvciAoY29uc3Qgc2VjdGlvbiBvZiBzZWN0aW9ucykge1xuICAgIGNvbnN0IHNlY3Rpb25TbHVnID0gc2x1Z2lmeVNlZ21lbnQoc2VjdGlvbi5uYW1lKTtcbiAgICBjb25zdCBzZWN0aW9uVGl0bGUgPSBUSVRMRV9PVkVSUklERVNbc2VjdGlvbi5uYW1lXSA/PyBodW1hbml6ZU5hbWUoc2VjdGlvbi5uYW1lKTtcbiAgICBjb25zdCBzZWN0aW9uRGlyID0gcGF0aC5qb2luKGNvbnRlbnRSb290LCBzZWN0aW9uLm5hbWUpO1xuICAgIGNvbnN0IHNpZGViYXJJdGVtcyA9IGJ1aWxkRGlyZWN0b3J5SXRlbXMoc2VjdGlvblNsdWcsIHNlY3Rpb25EaXIpO1xuXG4gICAgbmF2LnB1c2goe1xuICAgICAgdGV4dDogc2VjdGlvblRpdGxlLFxuICAgICAgbGluazogYC8ke3NlY3Rpb25TbHVnfS9gXG4gICAgfSk7XG5cbiAgICBzaWRlYmFyW2AvJHtzZWN0aW9uU2x1Z30vYF0gPSBbXG4gICAgICB7XG4gICAgICAgIHRleHQ6IHNlY3Rpb25UaXRsZSxcbiAgICAgICAgaXRlbXM6IHNpZGViYXJJdGVtc1xuICAgICAgfVxuICAgIF07XG5cbiAgICBjb25zdCBzdGFjayA9IFtzZWN0aW9uRGlyXTtcblxuICAgIHdoaWxlIChzdGFjay5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBjdXJyZW50RGlyID0gc3RhY2sucG9wKCk7XG4gICAgICBjb25zdCBlbnRyaWVzID0gZnMucmVhZGRpclN5bmMoY3VycmVudERpciwgeyB3aXRoRmlsZVR5cGVzOiB0cnVlIH0pO1xuXG4gICAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIGVudHJpZXMpIHtcbiAgICAgICAgY29uc3QgZnVsbFBhdGggPSBwYXRoLmpvaW4oY3VycmVudERpciwgZW50cnkubmFtZSk7XG5cbiAgICAgICAgaWYgKGVudHJ5LmlzRGlyZWN0b3J5KCkpIHtcbiAgICAgICAgICBzdGFjay5wdXNoKGZ1bGxQYXRoKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICghZW50cnkubmFtZS50b0xvd2VyQ2FzZSgpLmVuZHNXaXRoKFwiLm1kXCIpKSB7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCByZWxhdGl2ZVBhdGggPSBwYXRoLnJlbGF0aXZlKGNvbnRlbnRSb290LCBmdWxsUGF0aCk7XG4gICAgICAgIGNvbnN0IGNhbm9uaWNhbFBhdGggPSB0b0xpbmsoc2VjdGlvblNsdWcsIHBhdGgucmVsYXRpdmUoc2VjdGlvbkRpciwgZnVsbFBhdGgpKTtcbiAgICAgICAgcmV3cml0ZXNbcGF0aC5qb2luKFwiY29udGVudFwiLCByZWxhdGl2ZVBhdGgpLnNwbGl0KHBhdGguc2VwKS5qb2luKFwiL1wiKV0gPSB0b1Jld3JpdGVUYXJnZXQocmVsYXRpdmVQYXRoKTtcbiAgICAgICAgcmVnaXN0ZXJBbGlhcyhhbGlhc0NhbmRpZGF0ZXMsIHN0cmlwTnVtZXJpY1ByZWZpeGVzRnJvbVJvdXRlKGNhbm9uaWNhbFBhdGgpLCBjYW5vbmljYWxQYXRoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBsaW5rQWxpYXNlcyA9IG5ldyBNYXAoXG4gICAgQXJyYXkuZnJvbShhbGlhc0NhbmRpZGF0ZXMuZW50cmllcygpKS5maWx0ZXIoKFssIGNhbm9uaWNhbFBhdGhdKSA9PiBjYW5vbmljYWxQYXRoICE9PSBudWxsKVxuICApO1xuXG4gIHJldHVybiB7IG5hdiwgc2lkZWJhciwgcmV3cml0ZXMsIGxpbmtBbGlhc2VzIH07XG59XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIi9Vc2Vycy9uaWNvbGFzbXVsbGVyL1JlcG9zaXRvcmllcy9iYnotYmllbC8yODgtamF2YXNjcmlwdC9zY3JpcHRzL2Fzc2V0c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL1VzZXJzL25pY29sYXNtdWxsZXIvUmVwb3NpdG9yaWVzL2Jiei1iaWVsLzI4OC1qYXZhc2NyaXB0L3NjcmlwdHMvYXNzZXRzL3ZpdGUtcGx1Z2luLm1qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9hc3NldHMvdml0ZS1wbHVnaW4ubWpzXCI7aW1wb3J0IHsgY3JlYXRlUmVhZFN0cmVhbSB9IGZyb20gXCJub2RlOmZzXCI7XG5pbXBvcnQgY3J5cHRvIGZyb20gXCJub2RlOmNyeXB0b1wiO1xuaW1wb3J0IGZzIGZyb20gXCJub2RlOmZzL3Byb21pc2VzXCI7XG5pbXBvcnQgc3luY0ZzIGZyb20gXCJub2RlOmZzXCI7XG5pbXBvcnQgcGF0aCBmcm9tIFwibm9kZTpwYXRoXCI7XG5cbmNvbnN0IHppcHNVcmxQcmVmaXggPSBcIi9hc3NldHMvemlwcy9cIjtcblxuZnVuY3Rpb24gZ2V0WmlwTmFtZUZyb21SZXF1ZXN0KHJlcXVlc3RVcmwsIGJhc2UpIHtcbiAgY29uc3QgcGF0aG5hbWUgPSBkZWNvZGVVUklDb21wb25lbnQobmV3IFVSTChyZXF1ZXN0VXJsLCBcImh0dHA6Ly9sb2NhbGhvc3RcIikucGF0aG5hbWUpO1xuICBjb25zdCBwcmVmaXhlcyA9IFt6aXBzVXJsUHJlZml4XTtcblxuICBpZiAoYmFzZSAmJiBiYXNlICE9PSBcIi9cIikge1xuICAgIHByZWZpeGVzLnB1c2goYCR7YmFzZX0ke3ppcHNVcmxQcmVmaXguc2xpY2UoMSl9YCk7XG4gIH1cblxuICBjb25zdCB6aXBOYW1lID0gcHJlZml4ZXNcbiAgICAuZmlsdGVyKChwcmVmaXgpID0+IHBhdGhuYW1lLnN0YXJ0c1dpdGgocHJlZml4KSlcbiAgICAubWFwKChwcmVmaXgpID0+IHBhdGhuYW1lLnNsaWNlKHByZWZpeC5sZW5ndGgpKVxuICAgIC5maW5kKEJvb2xlYW4pO1xuXG4gIGlmICghemlwTmFtZSB8fCB6aXBOYW1lICE9PSBwYXRoLmJhc2VuYW1lKHppcE5hbWUpIHx8ICF6aXBOYW1lLmVuZHNXaXRoKFwiLnppcFwiKSkge1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcmV0dXJuIHppcE5hbWU7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGNvcHlaaXBBc3NldHMoc291cmNlUm9vdCwgb3V0cHV0Um9vdCkge1xuICB0cnkge1xuICAgIGF3YWl0IGZzLmFjY2Vzcyhzb3VyY2VSb290KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgY29uc3QgdGFyZ2V0Um9vdCA9IHBhdGguam9pbihvdXRwdXRSb290LCBcImFzc2V0c1wiLCBcInppcHNcIik7XG4gIGF3YWl0IGZzLnJtKHRhcmdldFJvb3QsIHsgcmVjdXJzaXZlOiB0cnVlLCBmb3JjZTogdHJ1ZSB9KTtcbiAgYXdhaXQgZnMubWtkaXIodGFyZ2V0Um9vdCwgeyByZWN1cnNpdmU6IHRydWUgfSk7XG5cbiAgY29uc3QgZW50cmllcyA9IGF3YWl0IGZzLnJlYWRkaXIoc291cmNlUm9vdCwgeyB3aXRoRmlsZVR5cGVzOiB0cnVlIH0pO1xuXG4gIGZvciAoY29uc3QgZW50cnkgb2YgZW50cmllcykge1xuICAgIGlmICghZW50cnkuaXNGaWxlKCkgfHwgIWVudHJ5Lm5hbWUuZW5kc1dpdGgoXCIuemlwXCIpKSB7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBhd2FpdCBmcy5jb3B5RmlsZShwYXRoLmpvaW4oc291cmNlUm9vdCwgZW50cnkubmFtZSksIHBhdGguam9pbih0YXJnZXRSb290LCBlbnRyeS5uYW1lKSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZXNjYXBlUmVnRXhwKHZhbHVlKSB7XG4gIHJldHVybiB2YWx1ZS5yZXBsYWNlKC9bLiorP14ke30oKXxbXFxdXFxcXF0vZywgXCJcXFxcJCZcIik7XG59XG5cbmZ1bmN0aW9uIGdldFppcEFzc2V0VmVyc2lvbih6aXBOYW1lLCB6aXBzUm9vdCwgemlwVmVyc2lvbkNhY2hlKSB7XG4gIGNvbnN0IGZpbGVQYXRoID0gcGF0aC5qb2luKHppcHNSb290LCB6aXBOYW1lKTtcblxuICB0cnkge1xuICAgIGNvbnN0IHN0YXRzID0gc3luY0ZzLnN0YXRTeW5jKGZpbGVQYXRoKTtcbiAgICBjb25zdCBjYWNoZWQgPSB6aXBWZXJzaW9uQ2FjaGUuZ2V0KGZpbGVQYXRoKTtcblxuICAgIGlmIChjYWNoZWQgJiYgY2FjaGVkLm10aW1lTXMgPT09IHN0YXRzLm10aW1lTXMgJiYgY2FjaGVkLnNpemUgPT09IHN0YXRzLnNpemUpIHtcbiAgICAgIHJldHVybiBjYWNoZWQudmVyc2lvbjtcbiAgICB9XG5cbiAgICBjb25zdCB2ZXJzaW9uID0gY3J5cHRvXG4gICAgICAuY3JlYXRlSGFzaChcInNoYTI1NlwiKVxuICAgICAgLnVwZGF0ZShzeW5jRnMucmVhZEZpbGVTeW5jKGZpbGVQYXRoKSlcbiAgICAgIC5kaWdlc3QoXCJoZXhcIilcbiAgICAgIC5zbGljZSgwLCAxMik7XG5cbiAgICB6aXBWZXJzaW9uQ2FjaGUuc2V0KGZpbGVQYXRoLCB7XG4gICAgICBtdGltZU1zOiBzdGF0cy5tdGltZU1zLFxuICAgICAgc2l6ZTogc3RhdHMuc2l6ZSxcbiAgICAgIHZlcnNpb25cbiAgICB9KTtcblxuICAgIHJldHVybiB2ZXJzaW9uO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiBjcmVhdGVaaXBVcmxQYXR0ZXJuKGJhc2UpIHtcbiAgY29uc3QgcHJlZml4ZXMgPSBbemlwc1VybFByZWZpeF07XG5cbiAgaWYgKGJhc2UgJiYgYmFzZSAhPT0gXCIvXCIpIHtcbiAgICBwcmVmaXhlcy5wdXNoKGAke2Jhc2V9JHt6aXBzVXJsUHJlZml4LnNsaWNlKDEpfWApO1xuICB9XG5cbiAgcmV0dXJuIG5ldyBSZWdFeHAoXG4gICAgYCgke3ByZWZpeGVzLm1hcChlc2NhcGVSZWdFeHApLmpvaW4oXCJ8XCIpfSkoW0EtWmEtejAtOS5fLV0rXFxcXC56aXApKFxcXFw/W15cIidcXFxcczw+KV0qKT9gLFxuICAgIFwiZ1wiXG4gICk7XG59XG5cbmZ1bmN0aW9uIGFkZFppcFVybFZlcnNpb25zKHNvdXJjZSwgeyB6aXBzUm9vdCwgYmFzZSwgemlwVmVyc2lvbkNhY2hlIH0pIHtcbiAgY29uc3QgemlwVXJsUGF0dGVybiA9IGNyZWF0ZVppcFVybFBhdHRlcm4oYmFzZSk7XG5cbiAgcmV0dXJuIHNvdXJjZS5yZXBsYWNlKHppcFVybFBhdHRlcm4sIChtYXRjaCwgcHJlZml4LCB6aXBOYW1lLCBxdWVyeSA9IFwiXCIpID0+IHtcbiAgICBjb25zdCB2ZXJzaW9uID0gZ2V0WmlwQXNzZXRWZXJzaW9uKHppcE5hbWUsIHppcHNSb290LCB6aXBWZXJzaW9uQ2FjaGUpO1xuXG4gICAgaWYgKCF2ZXJzaW9uKSB7XG4gICAgICByZXR1cm4gbWF0Y2g7XG4gICAgfVxuXG4gICAgY29uc3Qgc2VhcmNoUGFyYW1zID0gbmV3IFVSTFNlYXJjaFBhcmFtcyhxdWVyeS5zdGFydHNXaXRoKFwiP1wiKSA/IHF1ZXJ5LnNsaWNlKDEpIDogXCJcIik7XG4gICAgc2VhcmNoUGFyYW1zLnNldChcInZcIiwgdmVyc2lvbik7XG5cbiAgICByZXR1cm4gYCR7cHJlZml4fSR7emlwTmFtZX0/JHtzZWFyY2hQYXJhbXMudG9TdHJpbmcoKX1gO1xuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVppcEFzc2V0c1BsdWdpbih7IGRvY3NSb290LCBiYXNlIH0pIHtcbiAgY29uc3Qgemlwc1Jvb3QgPSBwYXRoLmpvaW4oZG9jc1Jvb3QsIFwiYXNzZXRzXCIsIFwiemlwc1wiKTtcbiAgY29uc3QgY29waWVkT3V0cHV0Um9vdHMgPSBuZXcgU2V0KCk7XG4gIGNvbnN0IHppcFZlcnNpb25DYWNoZSA9IG5ldyBNYXAoKTtcbiAgbGV0IHJlc29sdmVkQ29uZmlnO1xuXG4gIHJldHVybiB7XG4gICAgbmFtZTogXCJ6aXAtYXNzZXRzXCIsXG4gICAgY29uZmlnUmVzb2x2ZWQoY29uZmlnKSB7XG4gICAgICByZXNvbHZlZENvbmZpZyA9IGNvbmZpZztcbiAgICB9LFxuICAgIGNvbmZpZ3VyZVNlcnZlcihzZXJ2ZXIpIHtcbiAgICAgIHNlcnZlci5taWRkbGV3YXJlcy51c2UoYXN5bmMgKHJlcSwgcmVzLCBuZXh0KSA9PiB7XG4gICAgICAgIGlmICghcmVxLnVybCB8fCAocmVxLm1ldGhvZCAhPT0gXCJHRVRcIiAmJiByZXEubWV0aG9kICE9PSBcIkhFQURcIikpIHtcbiAgICAgICAgICBuZXh0KCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgemlwTmFtZSA9IGdldFppcE5hbWVGcm9tUmVxdWVzdChyZXEudXJsLCBiYXNlKTtcblxuICAgICAgICBpZiAoIXppcE5hbWUpIHtcbiAgICAgICAgICBuZXh0KCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZmlsZVBhdGggPSBwYXRoLmpvaW4oemlwc1Jvb3QsIHppcE5hbWUpO1xuXG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgYXdhaXQgZnMuYWNjZXNzKGZpbGVQYXRoKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgbmV4dCgpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHJlcy5zZXRIZWFkZXIoXCJDb250ZW50LVR5cGVcIiwgXCJhcHBsaWNhdGlvbi96aXBcIik7XG4gICAgICAgIHJlcy5zZXRIZWFkZXIoXCJDb250ZW50LURpc3Bvc2l0aW9uXCIsIGBhdHRhY2htZW50OyBmaWxlbmFtZT1cIiR7emlwTmFtZX1cImApO1xuXG4gICAgICAgIGlmIChyZXEubWV0aG9kID09PSBcIkhFQURcIikge1xuICAgICAgICAgIHJlcy5lbmQoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBjcmVhdGVSZWFkU3RyZWFtKGZpbGVQYXRoKS5waXBlKHJlcyk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIGdlbmVyYXRlQnVuZGxlKG9wdGlvbnMsIGJ1bmRsZSkge1xuICAgICAgZm9yIChjb25zdCBhc3NldCBvZiBPYmplY3QudmFsdWVzKGJ1bmRsZSkpIHtcbiAgICAgICAgaWYgKGFzc2V0LnR5cGUgPT09IFwiY2h1bmtcIikge1xuICAgICAgICAgIGFzc2V0LmNvZGUgPSBhZGRaaXBVcmxWZXJzaW9ucyhhc3NldC5jb2RlLCB7IHppcHNSb290LCBiYXNlLCB6aXBWZXJzaW9uQ2FjaGUgfSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoYXNzZXQudHlwZSA9PT0gXCJhc3NldFwiICYmIHR5cGVvZiBhc3NldC5zb3VyY2UgPT09IFwic3RyaW5nXCIpIHtcbiAgICAgICAgICBhc3NldC5zb3VyY2UgPSBhZGRaaXBVcmxWZXJzaW9ucyhhc3NldC5zb3VyY2UsIHsgemlwc1Jvb3QsIGJhc2UsIHppcFZlcnNpb25DYWNoZSB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG4gICAgYXN5bmMgd3JpdGVCdW5kbGUob3B0aW9ucykge1xuICAgICAgY29uc3Qgb3V0cHV0Um9vdCA9IG9wdGlvbnMuZGlyXG4gICAgICAgID8gcGF0aC5yZXNvbHZlKG9wdGlvbnMuZGlyKVxuICAgICAgICA6IHBhdGgucmVzb2x2ZShyZXNvbHZlZENvbmZpZy5yb290LCByZXNvbHZlZENvbmZpZy5idWlsZC5vdXREaXIpO1xuXG4gICAgICBpZiAoY29waWVkT3V0cHV0Um9vdHMuaGFzKG91dHB1dFJvb3QpKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29waWVkT3V0cHV0Um9vdHMuYWRkKG91dHB1dFJvb3QpO1xuICAgICAgYXdhaXQgY29weVppcEFzc2V0cyh6aXBzUm9vdCwgb3V0cHV0Um9vdCk7XG4gICAgfVxuICB9O1xufVxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9jb250ZW50XCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9jb250ZW50L3ZpdGUtcGx1Z2luLm1qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9jb250ZW50L3ZpdGUtcGx1Z2luLm1qc1wiO2ltcG9ydCBjcnlwdG8gZnJvbSBcIm5vZGU6Y3J5cHRvXCI7XG5pbXBvcnQgZnMgZnJvbSBcIm5vZGU6ZnNcIjtcbmltcG9ydCBwYXRoIGZyb20gXCJub2RlOnBhdGhcIjtcblxuY29uc3Qgemlwc1BhdGhQcmVmaXggPSBcIi9hc3NldHMvemlwcy9cIjtcblxuZnVuY3Rpb24gZ2V0WmlwQXNzZXROYW1lKHBhdGhuYW1lLCBiYXNlKSB7XG4gIGNvbnN0IHByZWZpeGVzID0gW3ppcHNQYXRoUHJlZml4XTtcblxuICBpZiAoYmFzZSAmJiBiYXNlICE9PSBcIi9cIikge1xuICAgIHByZWZpeGVzLnB1c2goYCR7YmFzZX0ke3ppcHNQYXRoUHJlZml4LnNsaWNlKDEpfWApO1xuICB9XG5cbiAgY29uc3QgemlwTmFtZSA9IHByZWZpeGVzXG4gICAgLmZpbHRlcigocHJlZml4KSA9PiBwYXRobmFtZS5zdGFydHNXaXRoKHByZWZpeCkpXG4gICAgLm1hcCgocHJlZml4KSA9PiBwYXRobmFtZS5zbGljZShwcmVmaXgubGVuZ3RoKSlcbiAgICAuZmluZChCb29sZWFuKTtcblxuICBpZiAoIXppcE5hbWUgfHwgemlwTmFtZSAhPT0gcGF0aC5iYXNlbmFtZSh6aXBOYW1lKSB8fCAhemlwTmFtZS5lbmRzV2l0aChcIi56aXBcIikpIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHJldHVybiB6aXBOYW1lO1xufVxuXG5mdW5jdGlvbiBnZXRaaXBBc3NldFZlcnNpb24oemlwTmFtZSwgZG9jc1Jvb3QsIHppcFZlcnNpb25DYWNoZSkge1xuICBjb25zdCBmaWxlUGF0aCA9IHBhdGguam9pbihkb2NzUm9vdCwgXCJhc3NldHNcIiwgXCJ6aXBzXCIsIHppcE5hbWUpO1xuXG4gIHRyeSB7XG4gICAgY29uc3Qgc3RhdHMgPSBmcy5zdGF0U3luYyhmaWxlUGF0aCk7XG4gICAgY29uc3QgY2FjaGVkID0gemlwVmVyc2lvbkNhY2hlLmdldChmaWxlUGF0aCk7XG5cbiAgICBpZiAoY2FjaGVkICYmIGNhY2hlZC5tdGltZU1zID09PSBzdGF0cy5tdGltZU1zICYmIGNhY2hlZC5zaXplID09PSBzdGF0cy5zaXplKSB7XG4gICAgICByZXR1cm4gY2FjaGVkLnZlcnNpb247XG4gICAgfVxuXG4gICAgY29uc3QgdmVyc2lvbiA9IGNyeXB0b1xuICAgICAgLmNyZWF0ZUhhc2goXCJzaGEyNTZcIilcbiAgICAgIC51cGRhdGUoZnMucmVhZEZpbGVTeW5jKGZpbGVQYXRoKSlcbiAgICAgIC5kaWdlc3QoXCJoZXhcIilcbiAgICAgIC5zbGljZSgwLCAxMik7XG5cbiAgICB6aXBWZXJzaW9uQ2FjaGUuc2V0KGZpbGVQYXRoLCB7XG4gICAgICBtdGltZU1zOiBzdGF0cy5tdGltZU1zLFxuICAgICAgc2l6ZTogc3RhdHMuc2l6ZSxcbiAgICAgIHZlcnNpb25cbiAgICB9KTtcblxuICAgIHJldHVybiB2ZXJzaW9uO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiByZXdyaXRlWmlwQXNzZXRVcmwodXJsLCB7IGRvY3NSb290LCBiYXNlLCB6aXBWZXJzaW9uQ2FjaGUgfSkge1xuICBpZiAoIXVybC5zdGFydHNXaXRoKFwiL1wiKSB8fCB1cmwuc3RhcnRzV2l0aChcIi8vXCIpKSB7XG4gICAgcmV0dXJuIHVybDtcbiAgfVxuXG4gIGNvbnN0IHBhcnNlZCA9IG5ldyBVUkwodXJsLCBcImh0dHBzOi8vZXhhbXBsZS5jb21cIik7XG4gIGNvbnN0IHppcE5hbWUgPSBnZXRaaXBBc3NldE5hbWUocGFyc2VkLnBhdGhuYW1lLCBiYXNlKTtcblxuICBpZiAoIXppcE5hbWUpIHtcbiAgICByZXR1cm4gdXJsO1xuICB9XG5cbiAgY29uc3QgdmVyc2lvbiA9IGdldFppcEFzc2V0VmVyc2lvbih6aXBOYW1lLCBkb2NzUm9vdCwgemlwVmVyc2lvbkNhY2hlKTtcblxuICBpZiAoIXZlcnNpb24pIHtcbiAgICByZXR1cm4gdXJsO1xuICB9XG5cbiAgcGFyc2VkLnNlYXJjaFBhcmFtcy5zZXQoXCJ2XCIsIHZlcnNpb24pO1xuICByZXR1cm4gYCR7cGFyc2VkLnBhdGhuYW1lfSR7cGFyc2VkLnNlYXJjaH0ke3BhcnNlZC5oYXNofWA7XG59XG5cbmZ1bmN0aW9uIHJld3JpdGVJbnRlcm5hbFVybCh1cmwsIGNvbnRleHQpIHtcbiAgY29uc3QgeyBsaW5rQWxpYXNlcyB9ID0gY29udGV4dDtcblxuICBpZiAoIXVybC5zdGFydHNXaXRoKFwiL1wiKSB8fCB1cmwuc3RhcnRzV2l0aChcIi8vXCIpKSB7XG4gICAgcmV0dXJuIHVybDtcbiAgfVxuXG4gIGNvbnN0IHBhcnNlZCA9IG5ldyBVUkwodXJsLCBcImh0dHBzOi8vZXhhbXBsZS5jb21cIik7XG4gIGNvbnN0IGFsaWFzID1cbiAgICBsaW5rQWxpYXNlcy5nZXQocGFyc2VkLnBhdGhuYW1lKSA/P1xuICAgIGxpbmtBbGlhc2VzLmdldChwYXJzZWQucGF0aG5hbWUuZW5kc1dpdGgoXCIvXCIpID8gcGFyc2VkLnBhdGhuYW1lLnNsaWNlKDAsIC0xKSA6IGAke3BhcnNlZC5wYXRobmFtZX0vYCk7XG5cbiAgaWYgKCFhbGlhcykge1xuICAgIHJldHVybiByZXdyaXRlWmlwQXNzZXRVcmwodXJsLCBjb250ZXh0KTtcbiAgfVxuXG4gIHJldHVybiByZXdyaXRlWmlwQXNzZXRVcmwoYCR7YWxpYXN9JHtwYXJzZWQuc2VhcmNofSR7cGFyc2VkLmhhc2h9YCwgY29udGV4dCk7XG59XG5cbmZ1bmN0aW9uIHJld3JpdGVNYXJrZG93bkxpbmtzKHNvdXJjZSwgY29udGV4dCkge1xuICBjb25zdCBtYXJrZG93bkxpbmtQYXR0ZXJuID0gLyghP1xcW1teXFxdXSpdXFwoKShbXikgXFx0XFxuXSspKFxcKSkvZztcbiAgY29uc3QgaHRtbEF0dHJpYnV0ZVBhdHRlcm4gPSAvKCg/OmhyZWZ8c3JjKT1bXCInXSkoXFwvW15cIiddKykoW1wiJ10pL2c7XG5cbiAgY29uc3Qgd2l0aE1hcmtkb3duTGlua3MgPSBzb3VyY2UucmVwbGFjZShtYXJrZG93bkxpbmtQYXR0ZXJuLCAoZnVsbE1hdGNoLCBwcmVmaXgsIHVybCwgc3VmZml4KSA9PiB7XG4gICAgcmV0dXJuIGAke3ByZWZpeH0ke3Jld3JpdGVJbnRlcm5hbFVybCh1cmwsIGNvbnRleHQpfSR7c3VmZml4fWA7XG4gIH0pO1xuXG4gIHJldHVybiB3aXRoTWFya2Rvd25MaW5rcy5yZXBsYWNlKGh0bWxBdHRyaWJ1dGVQYXR0ZXJuLCAoZnVsbE1hdGNoLCBwcmVmaXgsIHVybCwgc3VmZml4KSA9PiB7XG4gICAgcmV0dXJuIGAke3ByZWZpeH0ke3Jld3JpdGVJbnRlcm5hbFVybCh1cmwsIGNvbnRleHQpfSR7c3VmZml4fWA7XG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQ29udGVudFN0cnVjdHVyZVBsdWdpbih7IGRvY3NSb290LCBsaW5rQWxpYXNlcywgYmFzZSB9KSB7XG4gIGNvbnN0IGNvbnRlbnRSb290ID0gcGF0aC5qb2luKGRvY3NSb290LCBcImNvbnRlbnRcIik7XG4gIGNvbnN0IHZpdGVwcmVzc1Jvb3QgPSBwYXRoLmpvaW4oZG9jc1Jvb3QsIFwiLnZpdGVwcmVzc1wiKTtcbiAgY29uc3QgY29uZmlnUGF0aCA9IHBhdGguam9pbih2aXRlcHJlc3NSb290LCBcImNvbmZpZy5tdHNcIik7XG4gIGNvbnN0IHppcFZlcnNpb25DYWNoZSA9IG5ldyBNYXAoKTtcbiAgbGV0IHJlc3RhcnRUaW1lcjtcbiAgY29uc3QgdHJhbnNmb3JtQ29udGV4dCA9IHsgZG9jc1Jvb3QsIGxpbmtBbGlhc2VzLCBiYXNlLCB6aXBWZXJzaW9uQ2FjaGUgfTtcblxuICByZXR1cm4ge1xuICAgIG5hbWU6IFwiY29udGVudC1zdHJ1Y3R1cmUtcmVzdGFydFwiLFxuICAgIHRyYW5zZm9ybShjb2RlLCBpZCkge1xuICAgICAgY29uc3QgY2xlYW5JZCA9IGlkLnNwbGl0KFwiP1wiLCAxKVswXTtcblxuICAgICAgaWYgKCFjbGVhbklkLnN0YXJ0c1dpdGgoZG9jc1Jvb3QpIHx8IGNsZWFuSWQuc3RhcnRzV2l0aCh2aXRlcHJlc3NSb290KSB8fCAhY2xlYW5JZC5lbmRzV2l0aChcIi5tZFwiKSkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHJld3JpdGVNYXJrZG93bkxpbmtzKGNvZGUsIHRyYW5zZm9ybUNvbnRleHQpO1xuICAgIH0sXG4gICAgY29uZmlndXJlU2VydmVyKHNlcnZlcikge1xuICAgICAgc2VydmVyLndhdGNoZXIuYWRkKGNvbnRlbnRSb290KTtcblxuICAgICAgLy8gU2lkZWJhciB1bmQgUmV3cml0ZXMgZW50c3RlaGVuIGJlaW0gTGFkZW4gZGVyIENvbmZpZy4gVml0ZSdzIHNlcnZlci5yZXN0YXJ0KCkgYmVoXHUwMEU0bHQgZGllIGFsdGVcbiAgICAgIC8vIFZpdGVQcmVzcy1Db25maWcsIGRlc2hhbGIgbWVsZGVuIHdpciBlaW5lIENvbmZpZy1cdTAwQzRuZGVydW5nOiBWaXRlUHJlc3MgbGllc3QgZGFubiBhbGxlcyBuZXUgZWluLlxuICAgICAgY29uc3Qgc3RydWN0dXJlRXZlbnRzID0gW1wiYWRkXCIsIFwidW5saW5rXCIsIFwiYWRkRGlyXCIsIFwidW5saW5rRGlyXCJdO1xuICAgICAgY29uc3Qgc2NoZWR1bGVSZXN0YXJ0ID0gKGV2ZW50LCBmaWxlUGF0aCkgPT4ge1xuICAgICAgICBpZiAoIXN0cnVjdHVyZUV2ZW50cy5pbmNsdWRlcyhldmVudCkgfHwgIXBhdGgucmVzb2x2ZShmaWxlUGF0aCkuc3RhcnRzV2l0aChjb250ZW50Um9vdCkpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBjbGVhclRpbWVvdXQocmVzdGFydFRpbWVyKTtcbiAgICAgICAgcmVzdGFydFRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgc2VydmVyLmNvbmZpZy5sb2dnZXIuaW5mbyhcIkNvbnRlbnQgdHJlZSBjaGFuZ2VkOiByZWxvYWRpbmcgY29uZmlnIHRvIHJlYnVpbGQgZ2VuZXJhdGVkIG5hdmlnYXRpb24uXCIpO1xuICAgICAgICAgIHNlcnZlci53YXRjaGVyLmVtaXQoXCJjaGFuZ2VcIiwgY29uZmlnUGF0aCk7XG4gICAgICAgIH0sIDEyMCk7XG4gICAgICB9O1xuXG4gICAgICAvLyBLZWluZSBGdW5rdGlvbiB6dXJcdTAwRkNja2dlYmVuOiBWaXRlIHJ1ZnQgc2llIGRpcmVrdCBuYWNoIGRlbSBTdGFydCBhdWYgdW5kIGRpZSBMaXN0ZW5lciB3XHUwMEU0cmVuIHdpZWRlciB3ZWcuXG4gICAgICBzZXJ2ZXIud2F0Y2hlci5vbihcImFsbFwiLCBzY2hlZHVsZVJlc3RhcnQpO1xuICAgIH1cbiAgfTtcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL1VzZXJzL25pY29sYXNtdWxsZXIvUmVwb3NpdG9yaWVzL2Jiei1iaWVsLzI4OC1qYXZhc2NyaXB0L3NjcmlwdHMvZXhjYWxpZHJhd1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL1VzZXJzL25pY29sYXNtdWxsZXIvUmVwb3NpdG9yaWVzL2Jiei1iaWVsLzI4OC1qYXZhc2NyaXB0L3NjcmlwdHMvZXhjYWxpZHJhdy92aXRlLXBsdWdpbi5tanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL1VzZXJzL25pY29sYXNtdWxsZXIvUmVwb3NpdG9yaWVzL2Jiei1iaWVsLzI4OC1qYXZhc2NyaXB0L3NjcmlwdHMvZXhjYWxpZHJhdy92aXRlLXBsdWdpbi5tanNcIjtpbXBvcnQgcGF0aCBmcm9tIFwibm9kZTpwYXRoXCI7XG5pbXBvcnQge1xuICBleHBvcnRBbGxFeGNhbGlkcmF3RmlsZXMsXG4gIGV4cG9ydEV4Y2FsaWRyYXdGaWxlLFxuICBnZXREaWFncmFtRGlyZWN0b3JpZXMsXG4gIGlzRXhjYWxpZHJhd1NvdXJjZSxcbiAgcmVtb3ZlR2VuZXJhdGVkU3ZnXG59IGZyb20gXCIuL2V4cG9ydC5tanNcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUV4Y2FsaWRyYXdFeHBvcnRQbHVnaW4oeyBkb2NzUm9vdCB9KSB7XG4gIGNvbnN0IGRpcmVjdG9yaWVzID0gZ2V0RGlhZ3JhbURpcmVjdG9yaWVzKGRvY3NSb290KTtcblxuICByZXR1cm4ge1xuICAgIG5hbWU6IFwibG9jYWwtZXhjYWxpZHJhdy1leHBvcnRcIixcbiAgICBhc3luYyBidWlsZFN0YXJ0KCkge1xuICAgICAgYXdhaXQgZXhwb3J0QWxsRXhjYWxpZHJhd0ZpbGVzKGRvY3NSb290KTtcbiAgICB9LFxuICAgIGNvbmZpZ3VyZVNlcnZlcihzZXJ2ZXIpIHtcbiAgICAgIGNvbnN0IGxvZ2dlciA9IHNlcnZlci5jb25maWcubG9nZ2VyO1xuXG4gICAgICBleHBvcnRBbGxFeGNhbGlkcmF3RmlsZXMoZG9jc1Jvb3QpLmNhdGNoKChlcnJvcikgPT4ge1xuICAgICAgICBsb2dnZXIuZXJyb3IoYEZhaWxlZCB0byBleHBvcnQgRXhjYWxpZHJhdyBkaWFncmFtczogJHtlcnJvci5tZXNzYWdlfWApO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGV4cG9ydEFuZFJlbG9hZCA9IGFzeW5jIChmaWxlUGF0aCwgYWN0aW9uKSA9PiB7XG4gICAgICAgIGlmICghaXNFeGNhbGlkcmF3U291cmNlKGZpbGVQYXRoLCBkaXJlY3RvcmllcykpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoYWN0aW9uID09PSBcInVubGlua1wiKSB7XG4gICAgICAgICAgY29uc3QgcmVtb3ZlZFBhdGggPSBhd2FpdCByZW1vdmVHZW5lcmF0ZWRTdmcoZmlsZVBhdGgsIGRpcmVjdG9yaWVzKTtcbiAgICAgICAgICBsb2dnZXIuaW5mbyhgUmVtb3ZlZCBnZW5lcmF0ZWQgU1ZHICR7cGF0aC5yZWxhdGl2ZShkb2NzUm9vdCwgcmVtb3ZlZFBhdGgpfWApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IG91dHB1dFBhdGggPSBhd2FpdCBleHBvcnRFeGNhbGlkcmF3RmlsZShmaWxlUGF0aCwgZGlyZWN0b3JpZXMpO1xuICAgICAgICAgIGxvZ2dlci5pbmZvKGBFeHBvcnRlZCAke3BhdGgucmVsYXRpdmUoZG9jc1Jvb3QsIG91dHB1dFBhdGgpfWApO1xuICAgICAgICB9XG5cbiAgICAgICAgc2VydmVyLndzLnNlbmQoeyB0eXBlOiBcImZ1bGwtcmVsb2FkXCIgfSk7XG4gICAgICB9O1xuXG4gICAgICBjb25zdCBvbkFkZCA9IChmaWxlUGF0aCkgPT4ge1xuICAgICAgICBleHBvcnRBbmRSZWxvYWQoZmlsZVBhdGgsIFwiYWRkXCIpLmNhdGNoKChlcnJvcikgPT4gbG9nZ2VyLmVycm9yKGVycm9yLm1lc3NhZ2UpKTtcbiAgICAgIH07XG4gICAgICBjb25zdCBvbkNoYW5nZSA9IChmaWxlUGF0aCkgPT4ge1xuICAgICAgICBleHBvcnRBbmRSZWxvYWQoZmlsZVBhdGgsIFwiY2hhbmdlXCIpLmNhdGNoKChlcnJvcikgPT4gbG9nZ2VyLmVycm9yKGVycm9yLm1lc3NhZ2UpKTtcbiAgICAgIH07XG4gICAgICBjb25zdCBvblVubGluayA9IChmaWxlUGF0aCkgPT4ge1xuICAgICAgICBleHBvcnRBbmRSZWxvYWQoZmlsZVBhdGgsIFwidW5saW5rXCIpLmNhdGNoKChlcnJvcikgPT4gbG9nZ2VyLmVycm9yKGVycm9yLm1lc3NhZ2UpKTtcbiAgICAgIH07XG5cbiAgICAgIHNlcnZlci53YXRjaGVyLm9uKFwiYWRkXCIsIG9uQWRkKTtcbiAgICAgIHNlcnZlci53YXRjaGVyLm9uKFwiY2hhbmdlXCIsIG9uQ2hhbmdlKTtcbiAgICAgIHNlcnZlci53YXRjaGVyLm9uKFwidW5saW5rXCIsIG9uVW5saW5rKTtcblxuICAgICAgcmV0dXJuICgpID0+IHtcbiAgICAgICAgc2VydmVyLndhdGNoZXIub2ZmKFwiYWRkXCIsIG9uQWRkKTtcbiAgICAgICAgc2VydmVyLndhdGNoZXIub2ZmKFwiY2hhbmdlXCIsIG9uQ2hhbmdlKTtcbiAgICAgICAgc2VydmVyLndhdGNoZXIub2ZmKFwidW5saW5rXCIsIG9uVW5saW5rKTtcbiAgICAgIH07XG4gICAgfVxuICB9O1xufVxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9leGNhbGlkcmF3XCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9leGNhbGlkcmF3L2V4cG9ydC5tanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL1VzZXJzL25pY29sYXNtdWxsZXIvUmVwb3NpdG9yaWVzL2Jiei1iaWVsLzI4OC1qYXZhc2NyaXB0L3NjcmlwdHMvZXhjYWxpZHJhdy9leHBvcnQubWpzXCI7aW1wb3J0IGZzIGZyb20gXCJub2RlOmZzL3Byb21pc2VzXCI7XG5pbXBvcnQgcGF0aCBmcm9tIFwibm9kZTpwYXRoXCI7XG5pbXBvcnQgeyBKU0RPTSB9IGZyb20gXCJqc2RvbVwiO1xuXG5jb25zdCBFWENBTElEUkFXX1NVRkZJWCA9IFwiLmV4Y2FsaWRyYXcuanNvblwiO1xuXG5sZXQgZXhwb3J0VXRpbHNQcm9taXNlO1xuXG5mdW5jdGlvbiBjcmVhdGVGb250RmFjZVN0dWIoKSB7XG4gIHJldHVybiBjbGFzcyBGYWtlRm9udEZhY2Uge1xuICAgIGNvbnN0cnVjdG9yKGZhbWlseSwgc291cmNlLCBkZXNjcmlwdG9ycyA9IHt9KSB7XG4gICAgICB0aGlzLmZhbWlseSA9IGZhbWlseTtcbiAgICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgICAgdGhpcy5zdHlsZSA9IGRlc2NyaXB0b3JzLnN0eWxlID8/IFwibm9ybWFsXCI7XG4gICAgICB0aGlzLndlaWdodCA9IGRlc2NyaXB0b3JzLndlaWdodCA/PyBcIjQwMFwiO1xuICAgICAgdGhpcy5zdHJldGNoID0gZGVzY3JpcHRvcnMuc3RyZXRjaCA/PyBcIm5vcm1hbFwiO1xuICAgICAgdGhpcy5kaXNwbGF5ID0gZGVzY3JpcHRvcnMuZGlzcGxheSA/PyBcInN3YXBcIjtcbiAgICAgIHRoaXMudW5pY29kZVJhbmdlID0gZGVzY3JpcHRvcnMudW5pY29kZVJhbmdlID8/IFwiVSswLTEwRkZGRlwiO1xuICAgICAgdGhpcy5zdGF0dXMgPSBcImxvYWRlZFwiO1xuICAgIH1cblxuICAgIGFzeW5jIGxvYWQoKSB7XG4gICAgICByZXR1cm4gdGhpcztcbiAgICB9XG4gIH07XG59XG5cbmZ1bmN0aW9uIGRlZmluZVRlbXBvcmFyeUdsb2JhbChtb2RpZmllZEdsb2JhbHMsIGtleSwgZGVzY3JpcHRvcikge1xuICBtb2RpZmllZEdsb2JhbHMucHVzaCh7XG4gICAga2V5LFxuICAgIGhhZE93blByb3BlcnR5OiBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoZ2xvYmFsVGhpcywga2V5KSxcbiAgICBwcmV2aW91c0Rlc2NyaXB0b3I6IE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoZ2xvYmFsVGhpcywga2V5KVxuICB9KTtcblxuICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZ2xvYmFsVGhpcywga2V5LCB7XG4gICAgLi4uZGVzY3JpcHRvcixcbiAgICBjb25maWd1cmFibGU6IHRydWVcbiAgfSk7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHdpdGhCcm93c2VyR2xvYmFscyhydW4pIHtcbiAgY29uc3QgZG9tID0gbmV3IEpTRE9NKFwiPCFkb2N0eXBlIGh0bWw+PGh0bWw+PGJvZHk+PC9ib2R5PjwvaHRtbD5cIiwge1xuICAgIHVybDogXCJodHRwczovL2V4YW1wbGUuY29tL1wiXG4gIH0pO1xuICBjb25zdCBtb2RpZmllZEdsb2JhbHMgPSBbXTtcblxuICBmb3IgKGNvbnN0IGtleSBvZiBSZWZsZWN0Lm93bktleXMoZG9tLndpbmRvdykpIHtcbiAgICBpZiAoa2V5IGluIGdsb2JhbFRoaXMpIHtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIGRlZmluZVRlbXBvcmFyeUdsb2JhbChtb2RpZmllZEdsb2JhbHMsIGtleSwgT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihkb20ud2luZG93LCBrZXkpKTtcbiAgfVxuXG4gIGRlZmluZVRlbXBvcmFyeUdsb2JhbChtb2RpZmllZEdsb2JhbHMsIFwiZGV2aWNlUGl4ZWxSYXRpb1wiLCB7XG4gICAgdmFsdWU6IDEsXG4gICAgd3JpdGFibGU6IHRydWVcbiAgfSk7XG4gIGRlZmluZVRlbXBvcmFyeUdsb2JhbChtb2RpZmllZEdsb2JhbHMsIFwiRm9udEZhY2VcIiwge1xuICAgIHZhbHVlOiBjcmVhdGVGb250RmFjZVN0dWIoKSxcbiAgICB3cml0YWJsZTogdHJ1ZVxuICB9KTtcblxuICBpZiAoIWRvY3VtZW50LmZvbnRzKSB7XG4gICAgZG9jdW1lbnQuZm9udHMgPSB7XG4gICAgICBhZGQoKSB7fSxcbiAgICAgIHJlYWR5OiBQcm9taXNlLnJlc29sdmUoKVxuICAgIH07XG4gIH1cblxuICB0cnkge1xuICAgIHJldHVybiBhd2FpdCBydW4oKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIG1vZGlmaWVkR2xvYmFscy5yZXZlcnNlKCkpIHtcbiAgICAgIGlmIChlbnRyeS5oYWRPd25Qcm9wZXJ0eSAmJiBlbnRyeS5wcmV2aW91c0Rlc2NyaXB0b3IpIHtcbiAgICAgICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KGdsb2JhbFRoaXMsIGVudHJ5LmtleSwgZW50cnkucHJldmlvdXNEZXNjcmlwdG9yKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRlbGV0ZSBnbG9iYWxUaGlzW2VudHJ5LmtleV07XG4gICAgICB9XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGVuc3VyZVJ1bnRpbWUoKSB7XG4gIGlmICghZXhwb3J0VXRpbHNQcm9taXNlKSB7XG4gICAgZXhwb3J0VXRpbHNQcm9taXNlID0gd2l0aEJyb3dzZXJHbG9iYWxzKCgpID0+IGltcG9ydChcIkBleGNhbGlkcmF3L3V0aWxzXCIpKTtcbiAgfVxuXG4gIHJldHVybiBleHBvcnRVdGlsc1Byb21pc2U7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHdhbGtGaWxlcyhyb290RGlyKSB7XG4gIGNvbnN0IGVudHJpZXMgPSBhd2FpdCBmcy5yZWFkZGlyKHJvb3REaXIsIHsgd2l0aEZpbGVUeXBlczogdHJ1ZSB9KTtcbiAgY29uc3QgZmlsZXMgPSBbXTtcblxuICBmb3IgKGNvbnN0IGVudHJ5IG9mIGVudHJpZXMpIHtcbiAgICBjb25zdCBmdWxsUGF0aCA9IHBhdGguam9pbihyb290RGlyLCBlbnRyeS5uYW1lKTtcblxuICAgIGlmIChlbnRyeS5pc0RpcmVjdG9yeSgpKSB7XG4gICAgICBmaWxlcy5wdXNoKC4uLihhd2FpdCB3YWxrRmlsZXMoZnVsbFBhdGgpKSk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBmaWxlcy5wdXNoKGZ1bGxQYXRoKTtcbiAgfVxuXG4gIHJldHVybiBmaWxlcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldERpYWdyYW1EaXJlY3Rvcmllcyhkb2NzUm9vdCkge1xuICByZXR1cm4ge1xuICAgIGRpYWdyYW1zRGlyOiBwYXRoLmpvaW4oZG9jc1Jvb3QsIFwiYXNzZXRzXCIsIFwiZGlhZ3JhbXNcIiksXG4gICAgaW1hZ2VzRGlyOiBwYXRoLmpvaW4oZG9jc1Jvb3QsIFwiYXNzZXRzXCIsIFwiaW1hZ2VzXCIpXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0V4Y2FsaWRyYXdTb3VyY2UoZmlsZVBhdGgsIGRpcmVjdG9yaWVzKSB7XG4gIHJldHVybiBmaWxlUGF0aC5zdGFydHNXaXRoKGRpcmVjdG9yaWVzLmRpYWdyYW1zRGlyKSAmJiBmaWxlUGF0aC5lbmRzV2l0aChFWENBTElEUkFXX1NVRkZJWCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTdmdPdXRwdXRQYXRoKHNvdXJjZVBhdGgsIGRpcmVjdG9yaWVzKSB7XG4gIGNvbnN0IHJlbGF0aXZlUGF0aCA9IHBhdGgucmVsYXRpdmUoZGlyZWN0b3JpZXMuZGlhZ3JhbXNEaXIsIHNvdXJjZVBhdGgpO1xuICBjb25zdCBzdmdSZWxhdGl2ZVBhdGggPSByZWxhdGl2ZVBhdGgucmVwbGFjZSgvXFwuZXhjYWxpZHJhd1xcLmpzb24kLywgXCIuc3ZnXCIpO1xuICByZXR1cm4gcGF0aC5qb2luKGRpcmVjdG9yaWVzLmltYWdlc0Rpciwgc3ZnUmVsYXRpdmVQYXRoKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGV4cG9ydEV4Y2FsaWRyYXdGaWxlKHNvdXJjZVBhdGgsIGRpcmVjdG9yaWVzKSB7XG4gIGNvbnN0IHsgZXhwb3J0VG9TdmcgfSA9IGF3YWl0IGVuc3VyZVJ1bnRpbWUoKTtcbiAgY29uc3QgcmF3ID0gYXdhaXQgZnMucmVhZEZpbGUoc291cmNlUGF0aCwgXCJ1dGY4XCIpO1xuICBjb25zdCBkaWFncmFtID0gSlNPTi5wYXJzZShyYXcpO1xuICBjb25zdCBzdmcgPSBhd2FpdCB3aXRoQnJvd3Nlckdsb2JhbHMoKCkgPT5cbiAgICBleHBvcnRUb1N2Zyh7XG4gICAgICBlbGVtZW50czogZGlhZ3JhbS5lbGVtZW50cyA/PyBbXSxcbiAgICAgIGFwcFN0YXRlOiB7XG4gICAgICAgIHZpZXdCYWNrZ3JvdW5kQ29sb3I6IFwiI2ZmZmZmZlwiLFxuICAgICAgICBleHBvcnRCYWNrZ3JvdW5kOiB0cnVlLFxuICAgICAgICAuLi4oZGlhZ3JhbS5hcHBTdGF0ZSA/PyB7fSlcbiAgICAgIH0sXG4gICAgICBmaWxlczogZGlhZ3JhbS5maWxlcyA/PyB7fVxuICAgIH0pXG4gICk7XG5cbiAgY29uc3Qgb3V0cHV0UGF0aCA9IGdldFN2Z091dHB1dFBhdGgoc291cmNlUGF0aCwgZGlyZWN0b3JpZXMpO1xuICBhd2FpdCBmcy5ta2RpcihwYXRoLmRpcm5hbWUob3V0cHV0UGF0aCksIHsgcmVjdXJzaXZlOiB0cnVlIH0pO1xuICBhd2FpdCBmcy53cml0ZUZpbGUob3V0cHV0UGF0aCwgYCR7c3ZnLm91dGVySFRNTH1cXG5gLCBcInV0ZjhcIik7XG4gIHJldHVybiBvdXRwdXRQYXRoO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcmVtb3ZlR2VuZXJhdGVkU3ZnKHNvdXJjZVBhdGgsIGRpcmVjdG9yaWVzKSB7XG4gIGNvbnN0IG91dHB1dFBhdGggPSBnZXRTdmdPdXRwdXRQYXRoKHNvdXJjZVBhdGgsIGRpcmVjdG9yaWVzKTtcbiAgYXdhaXQgZnMucm0ob3V0cHV0UGF0aCwgeyBmb3JjZTogdHJ1ZSB9KTtcbiAgcmV0dXJuIG91dHB1dFBhdGg7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBleHBvcnRBbGxFeGNhbGlkcmF3RmlsZXMoZG9jc1Jvb3QpIHtcbiAgY29uc3QgZGlyZWN0b3JpZXMgPSBnZXREaWFncmFtRGlyZWN0b3JpZXMoZG9jc1Jvb3QpO1xuICBsZXQgZmlsZXMgPSBbXTtcblxuICB0cnkge1xuICAgIGZpbGVzID0gYXdhaXQgd2Fsa0ZpbGVzKGRpcmVjdG9yaWVzLmRpYWdyYW1zRGlyKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBpZiAoZXJyb3IgJiYgZXJyb3IuY29kZSA9PT0gXCJFTk9FTlRcIikge1xuICAgICAgcmV0dXJuIFtdO1xuICAgIH1cblxuICAgIHRocm93IGVycm9yO1xuICB9XG5cbiAgY29uc3Qgc291cmNlcyA9IGZpbGVzLmZpbHRlcigoZmlsZVBhdGgpID0+IGlzRXhjYWxpZHJhd1NvdXJjZShmaWxlUGF0aCwgZGlyZWN0b3JpZXMpKTtcbiAgY29uc3Qgb3V0cHV0cyA9IFtdO1xuXG4gIGZvciAoY29uc3Qgc291cmNlUGF0aCBvZiBzb3VyY2VzKSB7XG4gICAgb3V0cHV0cy5wdXNoKGF3YWl0IGV4cG9ydEV4Y2FsaWRyYXdGaWxlKHNvdXJjZVBhdGgsIGRpcmVjdG9yaWVzKSk7XG4gIH1cblxuICByZXR1cm4gb3V0cHV0cztcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL1VzZXJzL25pY29sYXNtdWxsZXIvUmVwb3NpdG9yaWVzL2Jiei1iaWVsLzI4OC1qYXZhc2NyaXB0L3NjcmlwdHMvY29udGVudFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL1VzZXJzL25pY29sYXNtdWxsZXIvUmVwb3NpdG9yaWVzL2Jiei1iaWVsLzI4OC1qYXZhc2NyaXB0L3NjcmlwdHMvY29udGVudC9zb2x1dGlvbnMtcGx1Z2luLm1qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9jb250ZW50L3NvbHV0aW9ucy1wbHVnaW4ubWpzXCI7aW1wb3J0IHBhdGggZnJvbSBcIm5vZGU6cGF0aFwiO1xuXG5pbXBvcnQge1xuICBhcmVTb2x1dGlvbnNWaXNpYmxlLFxuICBnZXRDaGFwdGVyU2x1ZyxcbiAgbG9hZFNvbHV0aW9uc0NvbmZpZyxcbiAgcmVtb3ZlU29sdXRpb25zXG59IGZyb20gXCIuL3NvbHV0aW9ucy5tanNcIjtcblxuLy8gRW50ZmVybnQgZGllIExcdTAwRjZzdW5nZW4gYmVyZWl0cyBhdXMgZGVtIE1hcmtkb3duLCBiZXZvciBWaXRlUHJlc3MgZGFyYXVzIEhUTUwgbWFjaHQuXG4vLyBEYWR1cmNoIHN0ZWhlbiBhdXNnZWJsZW5kZXRlIExcdTAwRjZzdW5nZW4gd2VkZXIgaW0gSFRNTCBub2NoIGltIFN1Y2hpbmRleC5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVTb2x1dGlvbnNQbHVnaW4oeyBkb2NzUm9vdCwgcmVwb1Jvb3QgfSkge1xuICBjb25zdCBjb25maWdQYXRoID0gcGF0aC5qb2luKHJlcG9Sb290LCBcImxvZXN1bmdlbi5jb25maWcubWpzXCIpO1xuICBjb25zdCB2aXRlcHJlc3NSb290ID0gcGF0aC5qb2luKGRvY3NSb290LCBcIi52aXRlcHJlc3NcIik7XG4gIGNvbnN0IHZpdGVwcmVzc0NvbmZpZ1BhdGggPSBwYXRoLmpvaW4odml0ZXByZXNzUm9vdCwgXCJjb25maWcubXRzXCIpO1xuXG4gIGxldCBjb25maWc7XG5cbiAgcmV0dXJuIHtcbiAgICBuYW1lOiBcImxvZXN1bmdlblwiLFxuICAgIC8vIFwicHJlXCIgc29yZ3QgZGFmXHUwMEZDciwgZGFzcyB3aXIgZGFzIHJvaGUgTWFya2Rvd24gc2VoZW4gdW5kIG5pY2h0IGRhcyBmZXJ0aWdlIFZ1ZS1Nb2R1bC5cbiAgICBlbmZvcmNlOiBcInByZVwiLFxuICAgIGFzeW5jIGJ1aWxkU3RhcnQoKSB7XG4gICAgICBjb25maWcgPSBhd2FpdCBsb2FkU29sdXRpb25zQ29uZmlnKHJlcG9Sb290KTtcbiAgICB9LFxuICAgIGFzeW5jIHRyYW5zZm9ybShjb2RlLCBpZCkge1xuICAgICAgY29uc3QgY2xlYW5JZCA9IGlkLnNwbGl0KFwiP1wiLCAxKVswXTtcblxuICAgICAgaWYgKCFjbGVhbklkLnN0YXJ0c1dpdGgoZG9jc1Jvb3QpIHx8IGNsZWFuSWQuc3RhcnRzV2l0aCh2aXRlcHJlc3NSb290KSB8fCAhY2xlYW5JZC5lbmRzV2l0aChcIi5tZFwiKSkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgY29uZmlnID0gY29uZmlnID8/IChhd2FpdCBsb2FkU29sdXRpb25zQ29uZmlnKHJlcG9Sb290KSk7XG5cbiAgICAgIGNvbnN0IGNoYXB0ZXJTbHVnID0gZ2V0Q2hhcHRlclNsdWcoY2xlYW5JZCwgZG9jc1Jvb3QpO1xuXG4gICAgICBpZiAoYXJlU29sdXRpb25zVmlzaWJsZShjaGFwdGVyU2x1ZywgY29uZmlnKSkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHJlbW92ZVNvbHV0aW9ucyhjb2RlLCBjb25maWcpO1xuICAgIH0sXG4gICAgY29uZmlndXJlU2VydmVyKHNlcnZlcikge1xuICAgICAgc2VydmVyLndhdGNoZXIuYWRkKGNvbmZpZ1BhdGgpO1xuXG4gICAgICBzZXJ2ZXIud2F0Y2hlci5vbihcImNoYW5nZVwiLCBhc3luYyAoZmlsZVBhdGgpID0+IHtcbiAgICAgICAgaWYgKHBhdGgucmVzb2x2ZShmaWxlUGF0aCkgIT09IGNvbmZpZ1BhdGgpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBjb25maWcgPSBhd2FpdCBsb2FkU29sdXRpb25zQ29uZmlnKHJlcG9Sb290KTtcbiAgICAgICAgc2VydmVyLmNvbmZpZy5sb2dnZXIuaW5mbyhcImxvZXN1bmdlbi5jb25maWcubWpzIGdlXHUwMEU0bmRlcnQ6IFNlaXRlbiB3ZXJkZW4gbmV1IGF1ZmdlYmF1dC5cIik7XG4gICAgICAgIHNlcnZlci53YXRjaGVyLmVtaXQoXCJjaGFuZ2VcIiwgdml0ZXByZXNzQ29uZmlnUGF0aCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH07XG59XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIi9Vc2Vycy9uaWNvbGFzbXVsbGVyL1JlcG9zaXRvcmllcy9iYnotYmllbC8yODgtamF2YXNjcmlwdC9zY3JpcHRzL2NvbnRlbnRcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9Vc2Vycy9uaWNvbGFzbXVsbGVyL1JlcG9zaXRvcmllcy9iYnotYmllbC8yODgtamF2YXNjcmlwdC9zY3JpcHRzL2NvbnRlbnQvc29sdXRpb25zLm1qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vVXNlcnMvbmljb2xhc211bGxlci9SZXBvc2l0b3JpZXMvYmJ6LWJpZWwvMjg4LWphdmFzY3JpcHQvc2NyaXB0cy9jb250ZW50L3NvbHV0aW9ucy5tanNcIjtpbXBvcnQgZnMgZnJvbSBcIm5vZGU6ZnNcIjtcbmltcG9ydCBwYXRoIGZyb20gXCJub2RlOnBhdGhcIjtcbmltcG9ydCB7IHBhdGhUb0ZpbGVVUkwgfSBmcm9tIFwibm9kZTp1cmxcIjtcblxuLy8gRW50ZmVybnQgPGRldGFpbHM+LUJsXHUwMEY2Y2tlLCBkZXJlbiA8c3VtbWFyeT4gZGFzIFdvcnQgXCJMXHUwMEY2c3VuZ1wiIGVudGhcdTAwRTRsdC5cbmNvbnN0IHNvbHV0aW9uQmxvY2tQYXR0ZXJuID0gLzxkZXRhaWxzPlxccyo8c3VtbWFyeT5bXjxdKkwoPzpcdTAwRjZ8b2Upc3VuZ1tePF0qPFxcL3N1bW1hcnk+W1xcc1xcU10qPzxcXC9kZXRhaWxzPlxcbiovZ2k7XG5cbmZ1bmN0aW9uIHNsdWdpZnlTZWdtZW50KHZhbHVlKSB7XG4gIHJldHVybiB2YWx1ZVxuICAgIC5yZXBsYWNlKC9cdTAwQzQvZywgXCJBZVwiKVxuICAgIC5yZXBsYWNlKC9cdTAwRDYvZywgXCJPZVwiKVxuICAgIC5yZXBsYWNlKC9cdTAwREMvZywgXCJVZVwiKVxuICAgIC5yZXBsYWNlKC9cdTAwRTQvZywgXCJhZVwiKVxuICAgIC5yZXBsYWNlKC9cdTAwRjYvZywgXCJvZVwiKVxuICAgIC5yZXBsYWNlKC9cdTAwRkMvZywgXCJ1ZVwiKVxuICAgIC5yZXBsYWNlKC9cdTAwREYvZywgXCJzc1wiKVxuICAgIC5ub3JtYWxpemUoXCJORktEXCIpXG4gICAgLnJlcGxhY2UoL1tcdTAzMDAtXHUwMzZGXS9nLCBcIlwiKVxuICAgIC5yZXBsYWNlKC9bXmEtekEtWjAtOV0rL2csIFwiLVwiKVxuICAgIC5yZXBsYWNlKC9eLSt8LSskL2csIFwiXCIpXG4gICAgLnRvTG93ZXJDYXNlKCk7XG59XG5cbi8vIEF1cyBkb2NzL2NvbnRlbnQvbW9kdWwvNCAtIFZhcmlhYmxlbi9BdWZnYWJlbi5tZCB3aXJkIFwiNC12YXJpYWJsZW5cIi5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDaGFwdGVyU2x1ZyhmaWxlUGF0aCwgZG9jc1Jvb3QpIHtcbiAgY29uc3QgY29udGVudFJvb3QgPSBwYXRoLmpvaW4oZG9jc1Jvb3QsIFwiY29udGVudFwiKTtcbiAgY29uc3QgcmVsYXRpdmUgPSBwYXRoLnJlbGF0aXZlKGNvbnRlbnRSb290LCBmaWxlUGF0aCk7XG5cbiAgaWYgKHJlbGF0aXZlLnN0YXJ0c1dpdGgoXCIuLlwiKSkge1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgY29uc3Qgc2VnbWVudHMgPSByZWxhdGl2ZS5zcGxpdChwYXRoLnNlcCk7XG5cbiAgLy8gc2VnbWVudHNbMF0gaXN0IGRlciBCZXJlaWNoIChtb2R1bCwganNnYW1lLCAuLi4pLCBkYW5hY2ggZm9sZ3QgZGFzIEthcGl0ZWwuXG4gIGlmIChzZWdtZW50cy5sZW5ndGggPCAyKSB7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBjb25zdCBjaGFwdGVyID0gc2VnbWVudHMubGVuZ3RoID4gMiA/IHNlZ21lbnRzWzFdIDogc2VnbWVudHNbMV0ucmVwbGFjZSgvXFwubWQkL2ksIFwiXCIpO1xuICByZXR1cm4gc2x1Z2lmeVNlZ21lbnQoY2hhcHRlcik7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU29sdXRpb25zQ29uZmlnKHJlcG9Sb290KSB7XG4gIGNvbnN0IGNvbmZpZ1BhdGggPSBwYXRoLmpvaW4ocmVwb1Jvb3QsIFwibG9lc3VuZ2VuLmNvbmZpZy5tanNcIik7XG5cbiAgaWYgKCFmcy5leGlzdHNTeW5jKGNvbmZpZ1BhdGgpKSB7XG4gICAgcmV0dXJuIHsgc3RhbmRhcmQ6IHRydWUsIGthcGl0ZWw6IHt9LCBoaW53ZWlzQW56ZWlnZW46IGZhbHNlLCBoaW53ZWlzVGV4dDogXCJcIiB9O1xuICB9XG5cbiAgLy8gQ2FjaGUtQnVzdGVyLCBkYW1pdCBkZXIgRGV2LVNlcnZlciBkaWUgRGF0ZWkgbmFjaCBlaW5lciBcdTAwQzRuZGVydW5nIG5ldSBlaW5saWVzdC5cbiAgY29uc3QgbW9kdWxlVXJsID0gYCR7cGF0aFRvRmlsZVVSTChjb25maWdQYXRoKS5ocmVmfT90PSR7ZnMuc3RhdFN5bmMoY29uZmlnUGF0aCkubXRpbWVNc31gO1xuICBjb25zdCBpbXBvcnRlZCA9IGF3YWl0IGltcG9ydChtb2R1bGVVcmwpO1xuICBjb25zdCBjb25maWcgPSBpbXBvcnRlZC5sb2VzdW5nZW5Db25maWcgPz8gaW1wb3J0ZWQuZGVmYXVsdCA/PyB7fTtcblxuICByZXR1cm4ge1xuICAgIHN0YW5kYXJkOiBjb25maWcuc3RhbmRhcmQgPz8gZmFsc2UsXG4gICAga2FwaXRlbDogY29uZmlnLmthcGl0ZWwgPz8ge30sXG4gICAgaGlud2Vpc0FuemVpZ2VuOiBjb25maWcuaGlud2Vpc0FuemVpZ2VuID8/IGZhbHNlLFxuICAgIGhpbndlaXNUZXh0OiBjb25maWcuaGlud2Vpc1RleHQgPz8gXCJEaWUgTFx1MDBGNnN1bmdlbiBzaW5kIGFrdHVlbGwgYXVzZ2VibGVuZGV0LlwiXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhcmVTb2x1dGlvbnNWaXNpYmxlKGNoYXB0ZXJTbHVnLCBjb25maWcpIHtcbiAgaWYgKGNoYXB0ZXJTbHVnICYmIE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChjb25maWcua2FwaXRlbCwgY2hhcHRlclNsdWcpKSB7XG4gICAgcmV0dXJuIGNvbmZpZy5rYXBpdGVsW2NoYXB0ZXJTbHVnXSA9PT0gdHJ1ZTtcbiAgfVxuXG4gIHJldHVybiBjb25maWcuc3RhbmRhcmQgPT09IHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW1vdmVTb2x1dGlvbnMoc291cmNlLCBjb25maWcpIHtcbiAgaWYgKCFzb2x1dGlvbkJsb2NrUGF0dGVybi50ZXN0KHNvdXJjZSkpIHtcbiAgICBzb2x1dGlvbkJsb2NrUGF0dGVybi5sYXN0SW5kZXggPSAwO1xuICAgIHJldHVybiBzb3VyY2U7XG4gIH1cblxuICBzb2x1dGlvbkJsb2NrUGF0dGVybi5sYXN0SW5kZXggPSAwO1xuICBjb25zdCB3aXRob3V0U29sdXRpb25zID0gc291cmNlLnJlcGxhY2Uoc29sdXRpb25CbG9ja1BhdHRlcm4sIFwiXCIpO1xuXG4gIGlmICghY29uZmlnLmhpbndlaXNBbnplaWdlbikge1xuICAgIHJldHVybiB3aXRob3V0U29sdXRpb25zO1xuICB9XG5cbiAgLy8gSGlud2VpcyBkaXJla3QgbmFjaCBkZXIgZXJzdGVuIFx1MDBEQ2JlcnNjaHJpZnQgZWluZlx1MDBGQ2dlbi5cbiAgY29uc3QgbGluZXMgPSB3aXRob3V0U29sdXRpb25zLnNwbGl0KFwiXFxuXCIpO1xuICBjb25zdCBoZWFkaW5nSW5kZXggPSBsaW5lcy5maW5kSW5kZXgoKGxpbmUpID0+IGxpbmUuc3RhcnRzV2l0aChcIiMgXCIpKTtcblxuICBpZiAoaGVhZGluZ0luZGV4ID09PSAtMSkge1xuICAgIHJldHVybiB3aXRob3V0U29sdXRpb25zO1xuICB9XG5cbiAgbGluZXMuc3BsaWNlKGhlYWRpbmdJbmRleCArIDEsIDAsIFwiXCIsIGA+IFx1RDgzRFx1REQxMiAke2NvbmZpZy5oaW53ZWlzVGV4dH1gKTtcbiAgcmV0dXJuIGxpbmVzLmpvaW4oXCJcXG5cIik7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQXFZLE9BQU9BLFdBQVU7QUFDdFosU0FBUyxxQkFBcUI7QUFDOUIsU0FBUyxvQkFBb0I7OztBQ0Z5VSxJQUFNLGFBQWE7QUFBQSxFQUN2WCxPQUFPO0FBQUEsRUFDUCxhQUFhO0FBQUEsRUFDYixVQUFVO0FBQ1o7QUFFQSxTQUFTLGNBQWMsT0FBTztBQUM1QixNQUFJLENBQUMsU0FBUyxVQUFVLEtBQUs7QUFDM0IsV0FBTztBQUFBLEVBQ1Q7QUFFQSxRQUFNLG1CQUFtQixNQUFNLFdBQVcsR0FBRyxJQUFJLFFBQVEsSUFBSSxLQUFLO0FBQ2xFLFNBQU8saUJBQWlCLFNBQVMsR0FBRyxJQUNoQyxtQkFDQSxHQUFHLGdCQUFnQjtBQUN6QjtBQUVPLElBQU0sT0FBTztBQUFBLEVBQ2xCLFFBQVEsSUFBSSxtQkFDVCxXQUFXLFdBQVcsSUFBSSxXQUFXLFFBQVEsTUFBTTtBQUN4RDs7O0FDcEI2WSxPQUFPLFFBQVE7QUFDNVosT0FBTyxVQUFVO0FBRWpCLElBQU0sa0JBQWtCO0FBQUEsRUFDdEIsT0FBTztBQUFBLEVBQ1AsUUFBUTtBQUFBLEVBQ1IsYUFBYTtBQUFBLEVBQ2IsYUFBYTtBQUFBLEVBQ2IsY0FBYztBQUFBLEVBQ2QsYUFBYTtBQUFBLEVBQ2IsYUFBYTtBQUNmO0FBRUEsSUFBTSxzQkFBc0IsQ0FBQztBQUc3QixJQUFNLG1CQUFtQixDQUFDLGFBQWEsYUFBYTtBQUVwRCxTQUFTLG1CQUFtQixTQUFTO0FBQ25DLFNBQU8sUUFBUSxRQUFRLHdCQUF3QixJQUFJO0FBQ3JEO0FBRUEsU0FBUyxnQkFBZ0IsT0FBTztBQUM5QixTQUFPLE1BQ0osUUFBUSxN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QztBQUFBLElBQzFDO0FBQUEsRUFDRjtBQUFBLEVBQ0EsYUFBYTtBQUFBLElBQ1gsTUFBTTtBQUFBLElBQ04sUUFBUTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsU0FBUztBQUFBLE1BQ1AsT0FBTyxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ1osT0FBTztBQUFBLElBQ1Q7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFdBQVc7QUFBQSxJQUNiO0FBQUEsRUFDRjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbInBhdGgiLCAiaW5kZXgiLCAiZG9jc1Jvb3QiLCAibmF2IiwgInNpZGViYXIiLCAicmV3cml0ZXMiLCAibGlua0FsaWFzZXMiLCAiZnMiLCAicGF0aCIsICJiYXNlIiwgInBhdGgiLCAiZnMiLCAiZG9jc1Jvb3QiLCAiY3J5cHRvIiwgImZzIiwgInBhdGgiLCAiYmFzZSIsICJwYXRoIiwgImdldFppcEFzc2V0VmVyc2lvbiIsICJkb2NzUm9vdCIsICJmcyIsICJjcnlwdG8iLCAibGlua0FsaWFzZXMiLCAicGF0aCIsICJmcyIsICJwYXRoIiwgImZzIiwgInBhdGgiLCAiZG9jc1Jvb3QiLCAiZG9jc1Jvb3QiLCAicGF0aCIsICJwYXRoIiwgImZzIiwgInBhdGgiLCAic2x1Z2lmeVNlZ21lbnQiLCAiZG9jc1Jvb3QiLCAicGF0aCIsICJyZXBvUm9vdCIsICJmcyIsICJkb2NzUm9vdCIsICJyZXBvUm9vdCIsICJwYXRoIiwgInBhdGgiXQp9Cg==
