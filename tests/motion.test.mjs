// Run: node tests/motion.test.mjs (no browser or new test framework required).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const files = ['src/app/(dashboard)/dashboard/page.tsx', 'src/components/MovieCard.tsx', 'src/components/Sidebar.tsx', 'src/components/ActionLink.tsx'];
for (const path of files) {
  const source = fs.readFileSync(path, 'utf8');
  const result = ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX }, reportDiagnostics: true });
  assert.equal(result.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0, path);
  assert.ok(source.includes('prefers-reduced-motion'), `${path}: reduced motion`);
  assert.ok(source.includes('media.revert()'), `${path}: media cleanup`);
}
const card = fs.readFileSync(files[1], 'utf8');
assert.ok(card.indexOf('</Link>') < card.indexOf('<button'), 'Favorite button must not be nested in link');
assert.ok(card.includes('aria-pressed={movie.isFavorite}'));
const dashboard = fs.readFileSync(files[0], 'utf8');
assert.ok(dashboard.includes('dependencies: [loading]'), 'Entrance waits for loaded data');
assert.ok(dashboard.includes('innerText = String(Math.round(counter.value))'));
console.log('Motion source checks passed; browser behavior still requires verification.');
