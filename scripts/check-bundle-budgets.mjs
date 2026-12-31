// Fails when measured subpath sizes exceed the versioned bundle budgets.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPORT_PATH = path.join(ROOT, 'data/bundle-sizes/subpath-sizes.json');
const BUDGETS_PATH = path.join(ROOT, 'data/bundle-sizes/budgets.json');

const report = JSON.parse(await readFile(REPORT_PATH, 'utf8'));
const { budgets } = JSON.parse(await readFile(BUDGETS_PATH, 'utf8'));

const violations = [];
const missingBudgets = [];
let checked = 0;
for (const row of report.rows) {
  const budget = budgets[row.importPath];
  if (!budget) {
    missingBudgets.push(row.importPath);
    continue;
  }
  checked += 1;
  if (row.gzipBytes > budget.gzipBytes) {
    violations.push(`${row.importPath}: gzip ${row.gzipBytes} B > budget ${budget.gzipBytes} B`);
  }
  if (row.rawBytes > budget.rawBytes) {
    violations.push(`${row.importPath}: raw ${row.rawBytes} B > budget ${budget.rawBytes} B`);
  }
}

const unusedBudgets = Object.keys(budgets).filter(
  importPath => !report.rows.some(row => row.importPath === importPath),
);

for (const missing of missingBudgets) {
  console.error(`✗ missing budget for ${missing} in data/bundle-sizes/budgets.json`);
}
for (const unused of unusedBudgets) {
  console.error(`✗ budget without a matching subpath: ${unused}`);
}
for (const violation of violations) {
  console.error(`✗ ${violation}`);
}

console.log(
  `bundle-budgets: ${checked}/${report.rows.length} subpaths checked, ` +
  `${violations.length} violations, ${missingBudgets.length} missing, ${unusedBudgets.length} orphaned`,
);
if (violations.length > 0 || missingBudgets.length > 0 || unusedBudgets.length > 0) {
  process.exit(1);
}
