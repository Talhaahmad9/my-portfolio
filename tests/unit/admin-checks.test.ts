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

function firstCall(node: ts.Node): ts.CallExpression | undefined {
  if (ts.isCallExpression(node)) return node;
  return ts.forEachChild(node, firstCall);
}

/** The first call must be this helper, and awaited: without await it throws or redirects too late. */
function awaitsFirst(body: ts.Node, helper: string): boolean {
  const call = firstCall(body);
  return call?.expression.getText() === helper && ts.isAwaitExpression(call.parent);
}

/** checkAdmin only returns the error, so the function must open by returning when there is one. */
function returnsOnCheckError(body: ts.Block): boolean {
  const [first, second] = body.statements;
  if (!first || !ts.isVariableStatement(first) || !second || !ts.isIfStatement(second)) return false;

  const { name, initializer } = first.declarationList.declarations[0];
  if (!initializer || !ts.isAwaitExpression(initializer) || initializer.expression.getText() !== "checkAdmin()") return false;
  if (!ts.isObjectBindingPattern(name)) return false;

  const error = name.elements.find((e) => (e.propertyName ?? e.name).getText() === "error")?.name.getText();
  if (!error || ![error, `${error} !== null`].includes(second.expression.getText())) return false;

  const then = second.thenStatement;
  return ts.isReturnStatement(ts.isBlock(then) ? (then.statements.at(-1) ?? then) : then);
}

const isGuarded = (body: ts.Block): boolean => awaitsFirst(body, "requireAdmin") || returnsOnCheckError(body);

type Exported = { name: string; body: ts.Block; isDefault: boolean };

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
    expect(page && awaitsFirst(page.body, "requireAdminPage")).toBe(true);
  });

  const guarded = [
    ...files("lib/admin/queries", (name) => name.endsWith(".ts")),
    ...files("actions", (name) => name.endsWith(".ts") && name !== SIGN_IN_AND_OUT),
  ];

  test.each(guarded)("every function in %s checks for an admin first", (file) => {
    const functions = exportedFunctions(read(file));
    expect(functions.length).toBeGreaterThan(0);

    const unchecked = functions.filter((f) => !isGuarded(f.body)).map((f) => f.name);
    expect(unchecked).toEqual([]);
  });

  const body = (code: string) =>
    exportedFunctions(ts.createSourceFile("x.ts", `export async function f() { ${code} }`, ts.ScriptTarget.Latest, true))[0].body;

  test.each([
    "await requireAdmin();",
    "try { await requireAdmin(); } catch {}",
    "const { error } = await checkAdmin(); if (error) { return error; }",
    "const { error: e } = await checkAdmin(); if (e !== null) return e;",
  ])("accepts: %s", (code) => {
    expect(isGuarded(body(code))).toBe(true);
  });

  test.each([
    "requireAdmin();",
    "const { error } = checkAdmin(); if (error) return error;",
    "await checkAdmin();",
    "const { error } = await checkAdmin(); save();",
    "const { error } = await checkAdmin(); if (error) log(error);",
    "const { error } = await checkAdmin(); if (error === null) return 1;",
    "const { session } = await checkAdmin(); if (session) return 1;",
    "save(); await requireAdmin();",
  ])("rejects: %s", (code) => {
    expect(isGuarded(body(code))).toBe(false);
  });
});
