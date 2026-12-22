// Fixes CommonMark's CJK punctuation flanking quirk where spans like
// `**语言（Language）**是` or `**“语义”**二字` fail to parse as `strong`
// and leave literal `**` markers in rendered prose.
// Works directly on mdast phrasing containers so inlineMath / inlineCode / links
// inside the bold span remain completely intact.

interface MdastNode {
  type: string;
  value?: string;
  children?: MdastNode[];
}

const SKIP_CONTAINER_TYPES = new Set([
  'code',
  'inlineCode',
  'math',
  'inlineMath',
  'html',
]);

function splitTextAtMarkers(node: MdastNode): MdastNode[] {
  if (node.type !== 'text' || !node.value || !node.value.includes('**')) {
    return [node];
  }
  const parts: MdastNode[] = [];
  const val = node.value;
  let last = 0;
  let idx = val.indexOf('**', last);
  while (idx !== -1) {
    if (idx > last) {
      parts.push({ type: 'text', value: val.slice(last, idx) });
    }
    parts.push({ type: '__bold_marker__', value: '**' });
    last = idx + 2;
    idx = val.indexOf('**', last);
  }
  if (last < val.length) {
    parts.push({ type: 'text', value: val.slice(last) });
  }
  return parts;
}

function fixPhrasingChildren(children: MdastNode[]): MdastNode[] {
  // First recurse into children (except skipped types)
  const recursed = children.map((child) => {
    if (SKIP_CONTAINER_TYPES.has(child.type)) return child;
    if (child.children && Array.isArray(child.children)) {
      return { ...child, children: fixPhrasingChildren(child.children) };
    }
    return child;
  });

  // Fast path: skip if no text child contains '**'
  if (!recursed.some((c) => c.type === 'text' && c.value && c.value.includes('**'))) {
    return recursed;
  }

  // Split text nodes on '**' markers
  const flat: MdastNode[] = [];
  for (const child of recursed) {
    flat.push(...splitTextAtMarkers(child));
  }

  // Pair markers greedily within the same phrasing container
  const out: MdastNode[] = [];
  let i = 0;
  while (i < flat.length) {
    if (flat[i].type === '__bold_marker__') {
      // Find matching closing marker
      let close = -1;
      for (let j = i + 1; j < flat.length; j++) {
        if (flat[j].type === '__bold_marker__') {
          close = j;
          break;
        }
      }
      if (close > i + 1) {
        out.push({
          type: 'strong',
          children: flat.slice(i + 1, close),
        });
        i = close + 1;
        continue;
      }
      // Unpaired marker: restore as literal text
      out.push({ type: 'text', value: '**' });
      i += 1;
      continue;
    }
    out.push(flat[i]);
    i += 1;
  }

  // Merge adjacent text nodes for clean output
  const merged: MdastNode[] = [];
  for (const node of out) {
    const prev = merged[merged.length - 1];
    if (prev && prev.type === 'text' && node.type === 'text') {
      prev.value = (prev.value ?? '') + (node.value ?? '');
    } else {
      merged.push(node);
    }
  }
  return merged;
}

export function remarkCjkStrong() {
  return (tree: MdastNode) => {
    if (!tree || !Array.isArray(tree.children)) return;
    tree.children = fixPhrasingChildren(tree.children);
  };
}
