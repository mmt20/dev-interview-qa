import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = process.cwd();
const COMPONENT_DIRS = [path.join(ROOT, 'src', 'components'), path.join(ROOT, 'src', 'features')];
const COMPOUND_EXCEPTION_DIR = path.join(ROOT, 'src', 'components', 'ui');

function listTsxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listTsxFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results;
}

function isExported(node: ts.Node): boolean {
  if (!ts.canHaveModifiers(node)) return false;
  const modifiers = ts.getModifiers(node);
  return Boolean(modifiers?.some((mod) => mod.kind === ts.SyntaxKind.ExportKeyword));
}

function isPascalCase(name: string): boolean {
  return /^[A-Z][A-Za-z0-9]*$/.test(name);
}

function countExportedComponents(filePath: string): string[] {
  const source = fs.readFileSync(filePath, 'utf8');
  const sf = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const exported: string[] = [];

  for (const stmt of sf.statements) {
    if (ts.isFunctionDeclaration(stmt) && stmt.name && isExported(stmt)) {
      if (isPascalCase(stmt.name.text)) {
        exported.push(stmt.name.text);
      }
    } else if (ts.isVariableStatement(stmt) && isExported(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && isPascalCase(decl.name.text)) {
          exported.push(decl.name.text);
        }
      }
    }
  }

  return exported;
}

function main() {
  const errors: string[] = [];

  if (fs.existsSync(path.join(ROOT, 'src', 'content'))) {
    errors.push('src/content/ must not exist — keep content/ at the repository root.');
  }

  for (const dir of COMPONENT_DIRS) {
    for (const file of listTsxFiles(dir)) {
      if (file.startsWith(COMPOUND_EXCEPTION_DIR)) continue;
      const exported = countExportedComponents(file);
      if (exported.length > 1) {
        const rel = path.relative(ROOT, file).replace(/\\/g, '/');
        errors.push(
          `${rel} exports multiple standalone React components (${exported.join(', ')}). Use one component per file.`,
        );
      }
    }
  }

  if (errors.length > 0) {
    console.error('[check-architecture] FAILED:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log('[check-architecture] PASSED.');
}

main();
