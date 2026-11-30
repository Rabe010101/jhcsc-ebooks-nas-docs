import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('dist/web-portal');
const htmlFiles = fs.readdirSync(dir).filter((f) => f.endsWith('.html'));
let totalLinks = 0;
let hljsTokens = 0;

for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(dir, file), 'utf8');
  hljsTokens += (html.match(/hljs-/g) || []).length;
  const hrefRegex = /href="([^"#]+)(?:#([^"]+))?"/g;
  let match;
  while ((match = hrefRegex.exec(html)) !== null) {
    const [, target, hash] = match;
    if (/^(https?:|mailto:|javascript:)/.test(target)) continue;
    const cleanTarget = target.replace(/^\.\//, '');
    const targetPath = path.join(dir, cleanTarget);
    if (!fs.existsSync(targetPath)) {
      throw new Error(`Broken link in ${file}: ${target}`);
    }
    if (hash && cleanTarget.endsWith('.html')) {
      const targetHtml = fs.readFileSync(targetPath, 'utf8');
      if (!targetHtml.includes(`id="${hash}"`)) {
        throw new Error(`Missing anchor #${hash} in ${cleanTarget} (linked from ${file})`);
      }
    }
    totalLinks++;
  }
}

console.log(
  `VERIFICATION PASSED: ${htmlFiles.length} HTML pages, ${totalLinks} internal links & cross-reference anchors valid, ${hljsTokens} syntax-highlighted code tokens.`
);
