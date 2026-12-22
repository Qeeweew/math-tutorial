// Loads all module and guide markdown files via Vite raw glob imports.
const moduleFiles = import.meta.glob('../../content/modules/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const guideFiles = import.meta.glob('../../content/guides/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const MODULE_CONTENTS: Record<string, string> = {};
for (const [filepath, raw] of Object.entries(moduleFiles)) {
  const match = filepath.match(/\/(m\d{2})[^/]*\.md$/);
  if (match) {
    MODULE_CONTENTS[match[1]] = raw;
  }
}

const GUIDE_CONTENTS: Record<string, string> = {};
for (const [filepath, raw] of Object.entries(guideFiles)) {
  const match = filepath.match(/\/([^/]+)\.md$/);
  if (match) {
    GUIDE_CONTENTS[match[1]] = raw;
  }
}

export function getModuleContent(id: string): string | null {
  return MODULE_CONTENTS[id] ?? null;
}

export function getGuideContent(id: string): string | null {
  return GUIDE_CONTENTS[id] ?? null;
}

export function getAllLoadedDocs(): Array<{ kind: 'module' | 'guide'; id: string; content: string }> {
  const out: Array<{ kind: 'module' | 'guide'; id: string; content: string }> = [];
  for (const [id, content] of Object.entries(MODULE_CONTENTS)) {
    out.push({ kind: 'module', id, content });
  }
  for (const [id, content] of Object.entries(GUIDE_CONTENTS)) {
    out.push({ kind: 'guide', id, content });
  }
  return out;
}
