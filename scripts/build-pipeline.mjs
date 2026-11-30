import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Marked } from 'marked';
import hljs from 'highlight.js';

const ROOT_DIR = process.cwd();
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const WEB_OUT_DIR = path.join(DIST_DIR, 'web-portal');
const PDF_OUT_DIR = path.join(DIST_DIR, 'pdf');
const LOG_OUT_DIR = path.join(DIST_DIR, 'logs');
const PDF_FILE = path.join(PDF_OUT_DIR, 'JHCSC_Ebooks_NAS_System_Manual.pdf');
const BUILD_LOG_FILE = path.join(LOG_OUT_DIR, 'repository_build.log');

const logLines = [];
function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  logLines.push(line);
}

function slugify(text) {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/`/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');
}

function parseSummaryOrder(summaryPath) {
  const raw = fs.readFileSync(summaryPath, 'utf8');
  const entries = [];
  const regex = /^\*\s+\[([^\]]+)\]\(([^)]+\.md)\)/gm;
  let match;
  while ((match = regex.exec(raw)) !== null) {
    entries.push({ navTitle: match[1].trim(), file: match[2].trim() });
  }
  return entries;
}

function findBrowserExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('Neither Google Chrome nor Microsoft Edge was found for headless PDF compilation.');
}

async function main() {
  fs.mkdirSync(WEB_OUT_DIR, { recursive: true });
  fs.mkdirSync(PDF_OUT_DIR, { recursive: true });
  fs.mkdirSync(LOG_OUT_DIR, { recursive: true });

  log('=== SINGLE-SOURCING BUILD PIPELINE STARTED ===');
  const bookConfig = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'book.json'), 'utf8'));
  log(`Loaded SSG configuration from book.json: "${bookConfig.title}"`);

  const summaryPath = path.join(DOCS_DIR, 'SUMMARY.md');
  const chapters = parseSummaryOrder(summaryPath);
  log(`Parsed navigation index from docs/SUMMARY.md (${chapters.length} modular Markdown chapters):`);
  for (const ch of chapters) {
    const fullPath = path.join(DOCS_DIR, ch.file);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Missing Markdown source file referenced in SUMMARY.md: ${ch.file}`);
    }
    const stat = fs.statSync(fullPath);
    log(`  - ${ch.file} (${ch.navTitle}) [${stat.size} bytes]`);
  }

  // Stage 1: Compile Static Web Portal via HonKit (GitBook CLI)
  log('--- Stage 1: Compiling Static HTML Documentation Portal (HonKit SSG) ---');
  const honkitBin = path.join(ROOT_DIR, 'node_modules', 'honkit', 'bin', 'honkit.js');
  const honkitOutput = execFileSync(process.execPath, [honkitBin, 'build', ROOT_DIR, WEB_OUT_DIR], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  });
  for (const line of honkitOutput.split(/\r?\n/).filter(Boolean)) {
    log(`[HonKit] ${line}`);
  }

  // Verify generated HTML & search index
  const searchIndexPath = path.join(WEB_OUT_DIR, 'search_index.json');
  if (!fs.existsSync(searchIndexPath)) {
    throw new Error('HonKit search_index.json was not generated.');
  }
  log(`Verified search index generation: dist/web-portal/search_index.json (${fs.statSync(searchIndexPath).size} bytes)`);

  // Stage 1b: Apply Offline File-Protocol Compatibility Patch (for direct Google Drive / File Explorer viewing)
  log('--- Stage 1b: Applying Offline File-Explorer (file://) Navigation & Search Patch ---');
  let rawSearchJson = fs.readFileSync(searchIndexPath, 'utf8');
  rawSearchJson = rawSearchJson.replace(/"url":"\.\/"/g, '"url":"index.html"');
  fs.writeFileSync(searchIndexPath, rawSearchJson, 'utf8');

  const inlineSearchJsPath = path.join(WEB_OUT_DIR, 'gitbook', 'search_index_inline.js');
  fs.writeFileSync(
    inlineSearchJsPath,
    `window.__HONKIT_OFFLINE_SEARCH_INDEX__ = ${rawSearchJson};\n`,
    'utf8'
  );

  const searchLunrJsPath = path.join(
    WEB_OUT_DIR,
    'gitbook',
    '@honkit',
    'honkit-plugin-lunr',
    'search-lunr.js'
  );
  if (fs.existsSync(searchLunrJsPath)) {
    let lunrJs = fs.readFileSync(searchLunrJsPath, 'utf8');
    lunrJs = lunrJs.replace(
      'fetch(gitbook.state.basePath + "/search_index.json", { credentials: "same-origin" })',
      '(window.__HONKIT_OFFLINE_SEARCH_INDEX__ ? Promise.resolve({ ok: true, json: function () { return Promise.resolve(window.__HONKIT_OFFLINE_SEARCH_INDEX__); } }) : fetch(gitbook.state.basePath + "/search_index.json", { credentials: "same-origin" }))'
    );
    fs.writeFileSync(searchLunrJsPath, lunrJs, 'utf8');
  }

  const themeJsPath = path.join(WEB_OUT_DIR, 'gitbook', 'theme.js');
  if (fs.existsSync(themeJsPath)) {
    let themeJs = fs.readFileSync(themeJsPath, 'utf8');
    themeJs = themeJs.replace(
      'if(!ke||h){location.href=t;return}',
      'if(location.protocol==="file:"||!ke||h){location.href=t;return}'
    );
    fs.writeFileSync(themeJsPath, themeJs, 'utf8');
  }

  const htmlPortalFiles = fs.readdirSync(WEB_OUT_DIR).filter((f) => f.endsWith('.html'));
  for (const htmlFile of htmlPortalFiles) {
    const htmlFilePath = path.join(WEB_OUT_DIR, htmlFile);
    let htmlContent = fs.readFileSync(htmlFilePath, 'utf8');
    // Replace directory-style root links ("./" and ".") with explicit "index.html" so file:// never opens directory index
    htmlContent = htmlContent
      .replace(/href="\.\/"/g, 'href="index.html"')
      .replace(/data-path="\.\/"/g, 'data-path="index.html"')
      .replace(/<a href="\."(\s*>)/g, `<a href="${htmlFile}"$1`);

    if (!htmlContent.includes('gitbook/search_index_inline.js')) {
      htmlContent = htmlContent.replace(
        '<script src="gitbook/boot.js"></script>',
        '<script src="gitbook/search_index_inline.js"></script>\n    <script src="gitbook/boot.js"></script>'
      );
    }
    fs.writeFileSync(htmlFilePath, htmlContent, 'utf8');
  }
  log(`Patched ${htmlPortalFiles.length} HTML pages + Lunr search index for seamless offline file:// browsing.`);

  // Stage 2: Compile Single-Source PDF Manual from the exact same Markdown files
  log('--- Stage 2: Compiling Single-Source PDF Manual ---');
  const marked = new Marked({
    gfm: true,
    breaks: false
  });

  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const id = slugify(html);
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      code({ text, lang }) {
        const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
        const highlighted = hljs.highlight(text, { language }).value;
        return `<pre><code class="hljs language-${language}">${highlighted}</code></pre>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        let resolvedHref = href || '';
        // Rewrite internal .md cross-references into internal PDF chapter/section anchors
        const mdMatch = /^([a-zA-Z0-9_-]+\.md)(?:#(.+))?$/.exec(resolvedHref);
        if (mdMatch) {
          const targetFile = mdMatch[1];
          const targetHash = mdMatch[2];
          const docId = 'doc-' + targetFile.replace(/\.md$/i, '').toLowerCase();
          resolvedHref = targetHash ? `#${targetHash}` : `#${docId}`;
        }
        const titleAttr = title ? ` title="${title}"` : '';
        return `<a href="${resolvedHref}"${titleAttr}>${text}</a>`;
      }
    }
  });

  const tocItemsHtml = chapters
    .map((ch, idx) => {
      const docId = 'doc-' + ch.file.replace(/\.md$/i, '').toLowerCase();
      return `<li><a href="#${docId}"><span class="toc-num">Chapter ${idx + 1}.</span> ${ch.navTitle}</a> <span class="toc-src">(docs/${ch.file})</span></li>`;
    })
    .join('\n');

  const compiledChaptersHtml = chapters
    .map((ch, idx) => {
      const rawMd = fs.readFileSync(path.join(DOCS_DIR, ch.file), 'utf8');
      const docId = 'doc-' + ch.file.replace(/\.md$/i, '').toLowerCase();
      const bodyHtml = marked.parse(rawMd);
      log(`Compiled Markdown chapter ${idx + 1}/${chapters.length} -> PDF section #${docId} (docs/${ch.file})`);
      return `<section class="chapter" id="${docId}">
        <div class="chapter-badge">Chapter ${idx + 1} &bull; Source: docs/${ch.file}</div>
        ${bodyHtml}
      </section>`;
    })
    .join('\n');

  const printHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${bookConfig.title}</title>
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Arial, sans-serif;
      color: #0f172a;
      line-height: 1.55;
      font-size: 10.5pt;
      margin: 0;
    }
    .cover-page {
      min-height: 245mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 2px solid #15803d;
      border-radius: 10px;
      padding: 26mm 20mm;
      background: linear-gradient(180deg, #f0fdf4 0%, #ffffff 42%);
      page-break-after: always;
    }
    .cover-inst {
      text-transform: uppercase;
      letter-spacing: 0.08em;
      font-size: 10pt;
      font-weight: 700;
      color: #15803d;
    }
    .cover-dept {
      font-size: 11pt;
      color: #334155;
      margin-top: 4px;
    }
    .cover-title {
      font-size: 25pt;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.2;
      margin: 18mm 0 6mm 0;
    }
    .cover-subtitle {
      font-size: 12.5pt;
      color: #475569;
      margin-bottom: 10mm;
    }
    .cover-meta {
      border-top: 1px solid #cbd5e1;
      padding-top: 6mm;
      font-size: 10pt;
      color: #1e293b;
    }
    .cover-meta p { margin: 4px 0; }
    .toc-page {
      page-break-after: always;
      padding-top: 4mm;
    }
    .toc-page h2 {
      color: #0f172a;
      border-bottom: 2px solid #16a34a;
      padding-bottom: 6px;
    }
    .toc-list {
      list-style: none;
      padding: 0;
      margin: 14px 0;
    }
    .toc-list li {
      padding: 9px 12px;
      border-bottom: 1px dashed #cbd5e1;
      font-size: 11pt;
    }
    .toc-list a {
      color: #0f172a;
      text-decoration: none;
      font-weight: 600;
    }
    .toc-num { color: #15803d; margin-right: 6px; }
    .toc-src { color: #64748b; font-size: 9pt; margin-left: 6px; font-family: Consolas, monospace; }
    .chapter {
      page-break-before: always;
    }
    .chapter-badge {
      display: inline-block;
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #15803d;
      background: #dcfce7;
      padding: 3px 9px;
      border-radius: 4px;
      margin-bottom: 6px;
    }
    h1 {
      font-size: 18pt;
      color: #0f172a;
      border-bottom: 2px solid #16a34a;
      padding-bottom: 5px;
      margin-top: 4px;
    }
    h2 {
      font-size: 13.5pt;
      color: #1e293b;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 3px;
      margin-top: 18px;
      page-break-after: avoid;
    }
    h3 {
      font-size: 11.5pt;
      color: #334155;
      margin-top: 14px;
      page-break-after: avoid;
    }
    hr {
      border: none;
      border-top: 1px solid #e2e8f0;
      margin: 14px 0;
    }
    blockquote {
      border-left: 4px solid #16a34a;
      background: #f0fdf4;
      margin: 12px 0;
      padding: 9px 14px;
      border-radius: 0 6px 6px 0;
      page-break-inside: avoid;
    }
    blockquote p { margin: 0; }
    code {
      font-family: Consolas, "Courier New", monospace;
      font-size: 9pt;
      background: #f1f5f9;
      padding: 1px 4px;
      border-radius: 3px;
    }
    pre {
      background: #0f172a;
      color: #f8fafc;
      padding: 11px 14px;
      border-radius: 6px;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-word;
      page-break-inside: avoid;
      margin: 10px 0;
    }
    pre code {
      background: transparent;
      color: inherit;
      padding: 0;
      font-size: 8.5pt;
    }
    .hljs-keyword, .hljs-Built_in { color: #93c5fd; font-weight: 600; }
    .hljs-string { color: #86efac; }
    .hljs-comment { color: #94a3b8; font-style: italic; }
    .hljs-variable, .hljs-attr { color: #fde047; }
    .hljs-number, .hljs-literal { color: #f9a8d4; }
    .hljs-title, .hljs-function { color: #67e8f9; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
      font-size: 9.5pt;
      page-break-inside: avoid;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 7px 9px;
      text-align: left;
      vertical-align: top;
    }
    th {
      background: #f1f5f9;
      font-weight: 700;
      color: #0f172a;
    }
    a { color: #15803d; text-decoration: none; }
  </style>
</head>
<body>
  <div class="cover-page">
    <div>
      <div class="cover-inst">J.H. Cerilles State College</div>
      <div class="cover-dept">School of Computing Studies &bull; Systems Administration and Maintenance</div>
      <div class="cover-title">${bookConfig.title}</div>
      <div class="cover-subtitle">Single-Sourced System Administration, Architecture, and User Reference Manual for <code>JHCSC_Ebooks_NAS</code></div>
    </div>
    <div class="cover-meta">
      <p><strong>Laboratory Activity 05:</strong> Authoring Tools and Single-Sourcing Formats</p>
      <p><strong>Group Name:</strong> GLITCH GUARDIAN (BSIT 4A)</p>
      <p><strong>Authors:</strong> Josie G. Oliveros &bull; Jan Carlo B. Rabe &bull; Ronaldo M. Repe Jr.</p>
      <p><strong>Master Source Repository:</strong> Modular Markdown (<code>docs/*.md</code>) + HonKit SSG + Headless Chromium PDF Pipeline</p>
      <p><strong>Date Compiled:</strong> November 30, 2026</p>
    </div>
  </div>

  <div class="toc-page">
    <h2>Table of Contents</h2>
    <p>Compiled automatically from master navigation manifest <code>docs/SUMMARY.md</code>:</p>
    <ul class="toc-list">
      ${tocItemsHtml}
    </ul>
  </div>

  ${compiledChaptersHtml}
</body>
</html>`;

  const tempHtmlPath = path.join(PDF_OUT_DIR, '_print_bundle.html');
  fs.writeFileSync(tempHtmlPath, printHtml, 'utf8');

  const browserExe = findBrowserExecutable();
  log(`Using headless browser engine for PDF export: ${browserExe}`);
  const fileUrl = 'file:///' + tempHtmlPath.replace(/\\/g, '/');

  execFileSync(
    browserExe,
    [
      '--headless',
      '--disable-gpu',
      '--no-pdf-header-footer',
      `--print-to-pdf=${PDF_FILE}`,
      fileUrl
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  fs.unlinkSync(tempHtmlPath);

  if (!fs.existsSync(PDF_FILE)) {
    throw new Error('PDF file failed to generate.');
  }
  const pdfSizeKb = (fs.statSync(PDF_FILE).size / 1024).toFixed(1);
  log(`Successfully compiled PDF manual: dist/pdf/JHCSC_Ebooks_NAS_System_Manual.pdf (${pdfSizeKb} KB)`);

  // Stage 3: Verify Cross-References & Output HTML Files
  log('--- Stage 3: Verifying Output Integrity & Internal Links ---');
  for (const ch of chapters) {
    const expectedHtml = ch.file === 'README.md' ? 'index.html' : ch.file.replace(/\.md$/i, '.html');
    const outHtmlPath = path.join(WEB_OUT_DIR, expectedHtml);
    if (!fs.existsSync(outHtmlPath)) {
      throw new Error(`Expected compiled HTML page missing: ${expectedHtml}`);
    }
    log(`Verified HTML portal page: dist/web-portal/${expectedHtml} (${fs.statSync(outHtmlPath).size} bytes)`);
  }

  log('=== SINGLE-SOURCING BUILD PIPELINE COMPLETED SUCCESSFULLY (EXIT CODE 0) ===');
  fs.writeFileSync(BUILD_LOG_FILE, logLines.join('\n') + '\n', 'utf8');
  console.log(`Saved repository build log to: ${BUILD_LOG_FILE}`);
}

main().catch((err) => {
  log(`FATAL BUILD ERROR: ${err.message}`);
  fs.mkdirSync(LOG_OUT_DIR, { recursive: true });
  fs.writeFileSync(BUILD_LOG_FILE, logLines.join('\n') + '\n', 'utf8');
  process.exit(1);
});
