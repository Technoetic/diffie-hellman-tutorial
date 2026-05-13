// @MX:NOTE: HTML 단일 파일 번들러 (file:// 호환 dist/index.html 생성)
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC_HTML = path.join(ROOT, 'index.html');
const DIST_DIR = path.join(ROOT, 'dist');
const OUT = path.join(DIST_DIR, 'index.html');

fs.mkdirSync(DIST_DIR, { recursive: true });

let html = fs.readFileSync(SRC_HTML, 'utf8');

// 1) CSS link → inline <style>
html = html.replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*>/g, (_, href) => {
  const p = path.join(ROOT, href);
  if (!fs.existsSync(p)) return _;
  const css = fs.readFileSync(p, 'utf8');
  return `<style>\n${css}\n</style>`;
});

// 2) ES modules inline. main.js + 의존성을 단일 IIFE로 묶음
const MAIN = 'src/scripts/main.js';
const seen = new Set();
const modules = []; // { id, code }
function resolveImports(file) {
  if (seen.has(file)) return;
  seen.add(file);
  const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
  // import { X } from "./foo.js"
  const re = /import\s+(?:\{[^}]*\}|\*\s+as\s+\w+|\w+)\s+from\s+["']([^"']+)["'];?/g;
  let m;
  while ((m = re.exec(code))) {
    const rel = m[1];
    let dep;
    if (rel.startsWith('.')) {
      dep = path.posix.normalize(path.posix.join(path.posix.dirname(file.replaceAll('\\','/')), rel));
    } else continue;
    if (!dep.endsWith('.js')) dep += '.js';
    resolveImports(dep);
  }
  modules.push({ id: file, code });
}
resolveImports(MAIN);

// 모듈 코드 합치기 — import 제거, export 제거
const bundled = modules.map(({ id, code }) => {
  let c = code;
  c = c.replace(/import\s+(?:\{[^}]*\}|\*\s+as\s+\w+|\w+)\s+from\s+["'][^"']+["'];?/g, '');
  c = c.replace(/^export\s+/gm, '');
  return `// ----- ${id} -----\n${c}`;
}).join('\n\n');

// 3) <script type="module" src="src/scripts/main.js"></script> 치환
html = html.replace(
  /<script\s+type="module"\s+src="src\/scripts\/main\.js"><\/script>/,
  `<script>\n${bundled}\n</script>`
);

fs.writeFileSync(OUT, html, 'utf8');
console.log(`OK dist/index.html (${(fs.statSync(OUT).size / 1024).toFixed(1)} KB)`);
