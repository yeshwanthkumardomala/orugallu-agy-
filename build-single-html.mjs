import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(__dirname, 'src', 'main.js');
const htmlPath = path.join(__dirname, 'index.html');
const cssPath = path.join(__dirname, 'styles', 'game.css');
const outPath = path.join(__dirname, 'ORUGALLU-The-Last-Empire.html');

console.log('Bundling src/main.js as single self-contained IIFE...');
const result = await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  write: false,
  platform: 'browser',
  logLevel: 'info'
});

const jsCode = result.outputFiles[0].text;
const cssCode = fs.readFileSync(cssPath, 'utf8');
let html = fs.readFileSync(htmlPath, 'utf8');

// Replace external stylesheet link with inline <style>
html = html.replace(
  /<link\s+rel="stylesheet"\s+href="\.\/styles\/game\.css"\s*\/?>/i,
  () => `<style>\n${cssCode}\n</style>`
);

// Replace ES module script tag with inline classic IIFE <script> (works directly via file://!)
// Escape </script so HTML parser never terminates the inline script early.
const safeJs = jsCode.replace(/<\/script/gi, '<\\/script');
html = html.replace(
  /<script\s+type="module"\s+src="\.\/src\/main\.js"\s*><\/script>/i,
  () => `<script>\n${safeJs}\n</script>`
);

fs.writeFileSync(outPath, html, 'utf8');
const stat = fs.statSync(outPath);
console.log(`SUCCESS: Wrote ${outPath} (${(stat.size / 1024).toFixed(1)} KB)`);
