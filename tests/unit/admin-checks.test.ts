// Reads the source files, so a new page, query or action without an admin check fails here.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, test } from "vitest";

// Signing in and out cannot require an admin. Everything else in actions/ is a content action.
const SIGN_IN_AND_OUT = "auth.ts";

function files(folder: string, keep: (name: string) => boolean): string[] {
  const found = readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter(keep)
    .map((name) => join(folder, name));
  if (found.length === 0) throw new Error(`No files found in ${folder}`);
  return found;
}

function firstCall(node: ts.Node): string | undefined {
  if (ts.isCallExpression(node)) return node.expression.getText();
  return ts.forEachChild(node, firstCall);
}

type Exported = { name: string; body: ts.Node; isDefault: boolean };

/** Every exported function. Any other kind of exported value is an error, so none slips past. */
function exportedFunctions(source: ts.SourceFile): Exported[] {
  const found: Exported[] = [];

  for (const statement of source.statements) {
    if (ts.isExportDeclaration(statement) && !statement.isTypeOnly) {
      throw new Error(`${source.fileName}: cannot check a re-export`);
    }
    if (ts.isExportAssignment(statement)) throw new Error(`${source.fileName}: cannot check "export default x"`);

    const modifiers = ts.canHaveModifiers(statement) ? (ts.getModifiers(statement) ?? []) : [];
    if (!modifiers.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) continue;

    if (!ts.isFunctionDeclaration(statement) || !statement.body) {
      throw new Error(`${source.fileName}: export functions with "export function", so they can be checked`);
    }
    found.push({
      name: statement.name?.text ?? "default",
      body: statement.body,
      isDefault: modifiers.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword),
    });
  }

  return found;
}

const read = (file: string) => ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);

describe("admin checks", () => {
  test.each(files("app/admin/dashboard", (name) => name.endsWith("page.tsx")))("%s calls requireAdminPage first", (file) => {
    const page = exportedFunctions(read(file)).find((f) => f.isDefault);
    expect(page && firstCall(page.body)).toBe("requireAdminPage");
  });

  const guarded = [
    ...files("lib/admin/queries", (name) => name.endsWith(".ts")),
    ...files("actions", (name) => name.endsWith(".ts") && name !== SIGN_IN_AND_OUT),
  ];

  test.each(guarded)("every function in %s checks for an admin first", (file) => {
    const functions = exportedFunctions(read(file));
    expect(functions.length).toBeGreaterThan(0);

    const unchecked = functions
      .filter((f) => !["requireAdmin", "checkAdmin"].includes(firstCall(f.body) ?? ""))
      .map((f) => f.name);
    expect(unchecked).toEqual([]);
  });
});
