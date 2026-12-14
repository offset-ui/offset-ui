import type { ComponentEntry } from "@/lib/registry";
import { SITE } from "@/lib/site";
import { readSource } from "@/lib/source";

const UTILS_FILE = "lib/utils.ts";
const LICENCE_NOTE = "Keep the MIT licence notice at the top of the file when you copy it.";

export function describeBaseSetup() {
  return { requirements: "React 19 and Tailwind CSS v4", install: SITE.install, utilsFile: UTILS_FILE, utils: readSource(UTILS_FILE), licenceNote: LICENCE_NOTE };
}

export function describeSetup(entry: ComponentEntry) {
  const base = describeBaseSetup();
  return {
    requirements: base.requirements,
    install: [base.install, ...(entry.dependencies ?? [])].join(" "),
    utilsFile: base.utilsFile,
    utils: base.utils,
    source: readSource(entry.file),
    assets: entry.assets,
    notes: [...(entry.notes ?? []), LICENCE_NOTE],
  };
}
