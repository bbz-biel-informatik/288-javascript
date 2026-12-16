import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { createMarkdownRenderer } from "vitepress";

const execFileAsync = promisify(execFile);

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "google-chrome",
  "google-chrome-stable",
  "chromium",
  "chromium-browser",
].filter(Boolean);

const PRINT_MONO_THEME = {
  name: "print-mono",
  type: "light",
  colors: {
    "editor.background": "#ffffff",
    "editor.foreground": "#111111",
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#555555", fontStyle: "italic" },
    },
    {
      scope: [
        "keyword.control",
        "storage.type",
        "storage.modifier",
        "constant.language",
        "entity.name.tag",
      ],
      settings: { foreground: "#000000", fontStyle: "bold" },
    },
  ],
};

function printUsage() {
  console.log(`Verwendung:
  npm run pdf -- <datei.md> [ausgabe.pdf]
  npm run pdf -- <datei.md> --out <ausgabe.pdf> [--footer "Text"]

Beispiele:
  npm run pdf -- unterricht/übungen/Funktionen/aufgabe.md
  npm run pdf -- unterricht/übungen/Funktionen/aufgabe.md output/pdf/funktionen.pdf
  npm run pdf -- docs/content/modul/10\\ -\\ Cheatsheet.md --footer "288 JAVASCRIPT / CHEATSHEET"
`);
}

function parseArgs(argv) {
  let input = null;
  let output = null;
  let footer = "288 JAVASCRIPT";

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === "-h" || arg === "--help") {
      return { help: true };
    }

    if (arg === "-o" || arg === "--out") {
      output = argv[++i];
      continue;
    }

    if (arg === "--footer") {
      footer = argv[++i] ?? footer;
      continue;
    }

    if (arg.startsWith("-")) {
      throw new Error(`Unbekannte Option: ${arg}`);
    }

    if (!input) {
      input = arg;
    } else if (!output) {
      output = arg;
    } else {
      throw new Error(`Unerwartetes Argument: ${arg}`);
    }
  }

  return { help: false, input, output, footer };
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    if (candidate.includes(path.sep)) {
      if (await fileExists(candidate)) {
        return candidate;
      }
      continue;
    }

    try {
      const { stdout } = await execFileAsync("which", [candidate]);
      const resolved = stdout.trim();
      if (resolved) {
        return resolved;
      }
    } catch {
      // Try next candidate.
    }
  }

  throw new Error(
    "Kein Chrome/Chromium gefunden. Installiere Google Chrome oder setze CHROME_PATH.",
  );
}

function stripFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    return markdown;
  }
  return markdown.slice(match[0].length);
}

function escapeCssString(value) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ");
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHtml({ title, bodyHtml, baseHref, footerText }) {
  const safeFooter = escapeCssString(footerText);

  return `<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <base href="${escapeHtml(baseHref)}" />
    <title>${escapeHtml(title)}</title>
    <style>
      @page {
        size: A4 portrait;
        margin: 16mm 18mm 18mm 18mm;

        @bottom-left {
          content: "${safeFooter}";
          font-family: "Helvetica Neue", Helvetica, Arial, -apple-system, sans-serif;
          font-size: 7.5pt;
          letter-spacing: 0.06em;
          color: #555555;
          border-top: 0.5pt solid #cccccc;
          padding-top: 4pt;
          vertical-align: top;
        }

        @bottom-right {
          content: counter(page) " / " counter(pages);
          font-family: "Helvetica Neue", Helvetica, Arial, -apple-system, sans-serif;
          font-size: 7.5pt;
          color: #555555;
          border-top: 0.5pt solid #cccccc;
          padding-top: 4pt;
          vertical-align: top;
        }
      }

      * {
        box-sizing: border-box;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      html,
      body {
        margin: 0;
        padding: 0;
        background: #ffffff;
        color: #111111;
        font-family: "Helvetica Neue", Helvetica, Arial, -apple-system, sans-serif;
        font-size: 9.5pt;
        line-height: 1.5;
      }

      h1 {
        margin: 0 0 10pt;
        padding-bottom: 6pt;
        border-bottom: 1pt solid #000000;
        font-size: 16.5pt;
        font-weight: 700;
        line-height: 1.2;
        letter-spacing: -0.015em;
        color: #000000;
        break-after: avoid;
        page-break-after: avoid;
      }

      h2 {
        margin: 14pt 0 5pt;
        font-size: 11.5pt;
        font-weight: 700;
        line-height: 1.3;
        color: #000000;
        break-after: avoid;
        page-break-after: avoid;
      }

      h3 {
        margin: 10pt 0 4pt;
        font-size: 10pt;
        font-weight: 700;
        line-height: 1.35;
        color: #000000;
        break-after: avoid;
        page-break-after: avoid;
      }

      h4 {
        margin: 8pt 0 3pt;
        font-size: 9.5pt;
        font-weight: 700;
        color: #000000;
        break-after: avoid;
        page-break-after: avoid;
      }

      p {
        margin: 0 0 6pt;
        orphans: 3;
        widows: 3;
      }

      a {
        color: #000000;
        text-decoration: underline;
        text-decoration-thickness: 0.5pt;
        text-underline-offset: 2pt;
      }

      hr {
        border: none;
        border-top: 0.5pt solid #cccccc;
        margin: 11pt 0;
      }

      ul,
      ol {
        margin: 3pt 0 7pt;
        padding-left: 16pt;
      }

      li {
        margin: 2pt 0;
      }

      li > p {
        margin: 0 0 3pt;
      }

      li > ul,
      li > ol {
        margin: 2pt 0 3pt;
      }

      /* Inline code: crisp, minimal */
      :not(pre) > code {
        font-family: "SFMono-Regular", ui-monospace, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
        font-size: 8.6pt;
        padding: 0.5pt 2.2pt;
        border-radius: 2pt;
        background-color: #f2f2f2;
        color: #000000;
        word-break: break-word;
      }

      /* Code blocks: monochrome, sharp hairline frame */
      div[class*="language-"] {
        position: relative;
        margin: 7pt 0 9pt;
        border: 0.6pt solid #cccccc;
        border-radius: 2pt;
        background-color: #fafafa;
        break-inside: avoid;
        page-break-inside: avoid;
        overflow: hidden;
      }

      div[class*="language-"] > button.copy {
        display: none;
      }

      div[class*="language-"] > span.lang {
        position: absolute;
        top: 4pt;
        right: 7pt;
        font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
        font-size: 6.5pt;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #666666;
      }

      pre {
        margin: 0;
        padding: 7.5pt 10pt;
        background-color: transparent !important;
        font-family: "SFMono-Regular", ui-monospace, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
        font-size: 8.4pt;
        line-height: 1.48;
        color: #111111;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        tab-size: 2;
      }

      pre:not(.shiki) {
        margin: 7pt 0 9pt;
        border: 0.6pt solid #cccccc;
        border-radius: 2pt;
        background-color: #fafafa !important;
        break-inside: avoid;
        page-break-inside: avoid;
      }

      pre code {
        font-family: inherit;
        font-size: inherit;
        background: none;
        border: none;
        padding: 0;
        color: inherit;
      }

      pre .line {
        display: inline;
      }

      /* Blockquotes & custom blocks */
      blockquote,
      .custom-block {
        margin: 8pt 0 10pt;
        padding: 4pt 0 4pt 10pt;
        border-left: 1.5pt solid #111111;
        color: #222222;
        break-inside: avoid;
        page-break-inside: avoid;
      }

      blockquote > :last-child,
      .custom-block > :last-child {
        margin-bottom: 0;
      }

      .custom-block-title {
        font-weight: 700;
        color: #000000;
        margin-bottom: 3pt;
      }

      /* Tables: clean booktabs style */
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 8pt 0 10pt;
        font-size: 9pt;
      }

      thead {
        display: table-header-group;
      }

      tr {
        break-inside: avoid;
        page-break-inside: avoid;
      }

      th,
      td {
        text-align: left;
        padding: 5pt 7pt;
        border-bottom: 0.4pt solid #cccccc;
        vertical-align: top;
      }

      th {
        color: #000000;
        font-weight: 700;
        border-top: 1pt solid #000000;
        border-bottom: 0.8pt solid #000000;
      }

      /* Details blocks */
      details {
        margin: 7pt 0 9pt;
        padding: 6pt 9pt;
        border: 0.6pt solid #cccccc;
        border-radius: 2pt;
        break-inside: avoid;
      }

      summary {
        font-weight: 700;
        color: #000000;
      }

      /* Images */
      img {
        max-width: 100%;
        height: auto;
        display: block;
        margin: 8pt auto;
        break-inside: avoid;
        page-break-inside: avoid;
      }
    </style>
  </head>
  <body>
    <article class="document">
      ${bodyHtml}
    </article>
  </body>
</html>`;
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2));

  if (parsed.help || !parsed.input) {
    printUsage();
    process.exit(parsed.help ? 0 : 1);
  }

  const inputPath = path.resolve(process.cwd(), parsed.input);
  if (!(await fileExists(inputPath))) {
    throw new Error(`Datei nicht gefunden: ${parsed.input}`);
  }

  const baseName = path.basename(inputPath, path.extname(inputPath));
  const outputPath = parsed.output
    ? path.resolve(process.cwd(), parsed.output)
    : path.join(process.cwd(), "exports", `${baseName}.pdf`);

  const rawMarkdown = await fs.readFile(inputPath, "utf8");
  const markdown = stripFrontmatter(rawMarkdown);

  const srcDir = path.dirname(inputPath);
  const md = await createMarkdownRenderer(srcDir, {
    theme: PRINT_MONO_THEME,
    anchor: { permalink: false },
  });

  const bodyHtml = md.render(markdown);
  const titleMatch = markdown.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : path.basename(inputPath, ".md");

  const baseHref = pathToFileURL(srcDir + path.sep).href;
  const html = buildHtml({
    title,
    bodyHtml,
    baseHref,
    footerText: parsed.footer,
  });

  const chromePath = await findChrome();
  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  const tmpBase = process.platform === "win32" ? os.tmpdir() : "/tmp";
  const tmpDir = await fs.mkdtemp(path.join(tmpBase, "md-to-pdf-"));
  const tmpHtmlPath = path.join(tmpDir, "document.html");
  const tmpProfileDir = path.join(tmpDir, "chrome-profile");

  try {
    await fs.writeFile(tmpHtmlPath, html, "utf8");

    await execFileAsync(chromePath, [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--no-first-run",
      "--no-default-browser-check",
      `--user-data-dir=${tmpProfileDir}`,
      "--no-pdf-header-footer",
      `--print-to-pdf=${outputPath}`,
      pathToFileURL(tmpHtmlPath).href,
    ]);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }

  console.log(`PDF erstellt: ${path.relative(process.cwd(), outputPath)}`);
}

main().catch((error) => {
  console.error(`Fehler: ${error.message}`);
  process.exit(1);
});
