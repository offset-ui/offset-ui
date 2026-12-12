import ts from "typescript";
import type { ComponentEntry } from "@/lib/registry";
import { readSource } from "@/lib/source";

export type PropRow = {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
};

const collapse = (text: string, max = 70) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

const memberName = (member: ts.TypeElement) => (member.name ? member.name.getText() : "");

function findTypeMembers(source: ts.SourceFile, typeName: string): ts.NodeArray<ts.TypeElement> | undefined {
  for (const stmt of source.statements) {
    if (ts.isTypeAliasDeclaration(stmt) && stmt.name.text === typeName && ts.isTypeLiteralNode(stmt.type)) return stmt.type.members;
    if (ts.isInterfaceDeclaration(stmt) && stmt.name.text === typeName) return stmt.members;
  }
}

function resolveConst(source: ts.SourceFile, text: string): string {
  if (!/^[A-Z][A-Z0-9_]*$/.test(text)) return text;
  for (const stmt of source.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    for (const decl of stmt.declarationList.declarations) {
      if (decl.name.getText() === text && decl.initializer) return collapse(decl.initializer.getText());
    }
  }
  return text;
}

function toRows(members: ts.NodeArray<ts.TypeElement>, defaults: Map<string, string>, docs: Record<string, string>): PropRow[] {
  return members.filter(ts.isPropertySignature).map((member) => ({
    name: memberName(member),
    type: collapse(member.type?.getText() ?? "unknown", 90),
    required: !member.questionToken,
    default: defaults.get(memberName(member)),
    description: docs[memberName(member)] ?? "",
  }));
}

export function getProps(entry: Pick<ComponentEntry, "file" | "propDocs" | "controls">): PropRow[] {
  const docs = entry.propDocs ?? {};
  const source = ts.createSourceFile(entry.file, readSource(entry.file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

  const propsType = source.statements
    .filter((s): s is ts.TypeAliasDeclaration | ts.InterfaceDeclaration => ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s))
    .find((s) => s.name.text.endsWith("Props"));
  const members = propsType && findTypeMembers(source, propsType.name.text);
  if (!propsType || !members) return [];

  const defaults = new Map<string, string>();
  for (const stmt of source.statements) {
    if (!ts.isFunctionDeclaration(stmt) || stmt.parameters[0]?.type?.getText() !== propsType.name.text) continue;
    const pattern = stmt.parameters[0].name;
    if (!ts.isObjectBindingPattern(pattern)) continue;
    for (const el of pattern.elements) {
      if (el.initializer) defaults.set((el.propertyName ?? el.name).getText(), resolveConst(source, collapse(el.initializer.getText())));
    }
  }

  const props = toRows(members, defaults, docs);

  const known = new Set(props.map((row) => row.name));
  for (const member of members.filter(ts.isPropertySignature)) {
    const typeText = member.type?.getText() ?? "";
    const named = /^Partial<(\w+)>/.exec(typeText) ?? /keyof (\w+)\]/.exec(typeText);
    const groupMembers = named && findTypeMembers(source, named[1]);
    groupMembers?.filter(ts.isPropertySignature).forEach((groupMember) => known.add(memberName(groupMember)));
  }
  const tuned = Object.keys(entry.controls ?? {}).filter((key) => !entry.controls![key].demoOnly);
  const stale = [...Object.keys(docs), ...tuned].filter((key) => !known.has(key));
  if (stale.length) throw new Error(`propDocs or controls for ${entry.file} mention props that do not exist: ${stale.join(", ")}`);

  return props;
}
