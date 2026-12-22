import type { DirectiveKind, DocNode, TocItem } from '../types';

const VALID_DIRECTIVES = new Set<DirectiveKind>([
  'definition',
  'theorem',
  'lemma',
  'corollary',
  'proposition',
  'example',
  'ai-bridge',
  'warning',
  'insight',
  'exercise',
  'proof',
  'hint',
  'solution',
  'details',
]);

const COLLAPSIBLE_DIRECTIVES = new Set<DirectiveKind>([
  'proof',
  'hint',
  'solution',
  'details',
]);

export function slugifyHeading(text: string): string {
  return text
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/[`*_~]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split(/\r?\n/);
  const items: TocItem[] = [];
  const seen = new Map<string, number>();
  let inFence = false;
  let directiveDepth = 0;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (/^\s*:::\s*[a-z-]+(?:\s+.*)?$/.test(line)) {
      const m = line.match(/^\s*:::\s*([a-z-]+)/);
      if (m && VALID_DIRECTIVES.has(m[1] as DirectiveKind)) {
        directiveDepth += 1;
        continue;
      }
    }
    if (/^\s*:::\s*$/.test(line) && directiveDepth > 0) {
      directiveDepth -= 1;
      continue;
    }

    if (directiveDepth > 0) continue;

    const match = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const rawText = match[2].replace(/\s+#+\s*$/, '').trim();
    const base = slugifyHeading(rawText) || `section-${items.length + 1}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;
    items.push({ id, level, text: rawText });
  }

  return items;
}

export function parseCourseMarkdown(markdown: string): DocNode[] {
  const lines = markdown.split(/\r?\n/);
  let cursor = 0;

  function parseContainer(stopAtClose: boolean): DocNode[] {
    const nodes: DocNode[] = [];
    let proseBuffer: string[] = [];

    const flushProse = () => {
      if (proseBuffer.length === 0) return;
      const joined = proseBuffer.join('\n').trim();
      proseBuffer = [];
      if (joined.length > 0) {
        nodes.push({ type: 'prose', content: joined });
      }
    };

    while (cursor < lines.length) {
      const line = lines[cursor];

      // Check for fenced ```viz block
      if (/^\s*```viz\s*$/.test(line)) {
        flushProse();
        cursor += 1;
        const jsonLines: string[] = [];
        while (cursor < lines.length && !/^\s*```\s*$/.test(lines[cursor])) {
          jsonLines.push(lines[cursor]);
          cursor += 1;
        }
        if (cursor < lines.length) cursor += 1; // consume closing ```
        const raw = jsonLines.join('\n').trim();
        try {
          const parsed = JSON.parse(raw) as { id?: string; caption?: string };
          if (parsed.id) {
            nodes.push({
              type: 'viz',
              id: parsed.id,
              caption: parsed.caption,
            });
          } else {
            nodes.push({
              type: 'prose',
              content: `> [Visualization config missing \`id\`: \`${raw}\`]`,
            });
          }
        } catch {
          nodes.push({
            type: 'prose',
            content: `> [Invalid visualization JSON: \`${raw}\`]`,
          });
        }
        continue;
      }

      // Pass through regular fenced code blocks without interpreting directives inside
      const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
      if (fenceMatch) {
        const fence = fenceMatch[1];
        proseBuffer.push(line);
        cursor += 1;
        const closeRe = new RegExp(`^\\s*${fence[0]}{${fence.length},}\\s*$`);
        while (cursor < lines.length) {
          proseBuffer.push(lines[cursor]);
          if (closeRe.test(lines[cursor])) {
            cursor += 1;
            break;
          }
          cursor += 1;
        }
        continue;
      }

      // Check closing directive :::
      if (stopAtClose && /^\s*:::\s*$/.test(line)) {
        flushProse();
        cursor += 1;
        return nodes;
      }

      // Check opening directive :::kind Title
      const openMatch = line.match(/^\s*:::\s*([a-z-]+)(?:\s+(.*))?\s*$/);
      if (openMatch && VALID_DIRECTIVES.has(openMatch[1] as DirectiveKind)) {
        flushProse();
        const kind = openMatch[1] as DirectiveKind;
        const title = (openMatch[2] ?? '').trim();
        cursor += 1;
        const children = parseContainer(true);
        nodes.push({
          type: 'directive',
          kind,
          title,
          collapsible: COLLAPSIBLE_DIRECTIVES.has(kind),
          defaultOpen: false,
          children,
        });
        continue;
      }

      proseBuffer.push(line);
      cursor += 1;
    }

    flushProse();
    return nodes;
  }

  return parseContainer(false);
}

export function stripMarkdownForSearch(md: string): string {
  return md
    .replace(/```viz[\s\S]*?```/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/:::\s*[a-z-]*/g, ' ')
    .replace(/\$\$/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/[#*_>`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
