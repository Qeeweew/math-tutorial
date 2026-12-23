import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';

const ROOT = process.cwd();
const CONTENT_DIRS = [
  path.join(ROOT, 'content/modules'),
  path.join(ROOT, 'content/guides'),
];

const EXPECTED_VIZ = new Set([
  'diagonalization-matrix',
  'hierarchy-growth',
  'circuit-cook-levin',
  'random-sat-phase',
  'cls-landscape',
  'circuit-hierarchy-explorer',
  'cot-depth-time',
  'poly-approx-parity',
  'attention-threshold',
  'fine-grained-domino',
  'communication-matrix',
  'pointer-chasing',
  'schwartz-zippel-grid',
  'bpp-amplification',
  'permanent-vs-det',
  'sum-check-protocol',
  'debate-game-tree',
  'impagliazzo-worlds',
  'stat-comp-gap',
  'prf-watermark',
  'kolmogorov-gap',
  'barriers-matrix',
  'bqp-grover',
  'capstone-planner',
]);

const VALID_DIRECTIVES = new Set([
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

function extractMathAndCheck(filePath, content) {
  const errors = [];
  const warnings = [];
  const foundViz = [];

  const lines = content.split(/\r?\n/);
  let inFence = false;
  let fenceMarker = '';
  let isVizFence = false;
  let vizBuffer = [];
  let inDisplayMath = false;
  let displayBuffer = [];
  let displayStartLine = 0;
  const dirStack = [];

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const line = lines[i];

    // Inside code fence
    if (inFence) {
      const closeRe = new RegExp(`^\\s*${fenceMarker[0]}{${fenceMarker.length},}\\s*$`);
      if (closeRe.test(line)) {
        if (isVizFence) {
          const raw = vizBuffer.join('\n').trim();
          try {
            const parsed = JSON.parse(raw);
            if (!parsed.id) {
              errors.push(`${filePath}:${lineNum} viz block missing "id"`);
            } else {
              foundViz.push(parsed.id);
              if (!EXPECTED_VIZ.has(parsed.id)) {
                errors.push(`${filePath}:${lineNum} unknown viz id "${parsed.id}"`);
              }
            }
          } catch (e) {
            errors.push(`${filePath}:${lineNum} invalid viz JSON: ${e.message}`);
          }
          vizBuffer = [];
          isVizFence = false;
        }
        inFence = false;
        fenceMarker = '';
      } else if (isVizFence) {
        vizBuffer.push(line);
      }
      continue;
    }

    // Open code fence
    const fm = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (fm && !inDisplayMath) {
      inFence = true;
      fenceMarker = fm[1];
      if (fm[2].trim() === 'viz') {
        isVizFence = true;
        vizBuffer = [];
      }
      continue;
    }

    // Display math block
    if (line.trim() === '$$') {
      if (!inDisplayMath) {
        inDisplayMath = true;
        displayBuffer = [];
        displayStartLine = lineNum;
      } else {
        const tex = displayBuffer.join('\n').trim();
        try {
          katex.renderToString(tex, { displayMode: true, throwOnError: true, strict: false });
        } catch (e) {
          errors.push(`${filePath}:${displayStartLine} display KaTeX error: ${e.message} | tex=${tex.slice(0, 80)}`);
        }
        inDisplayMath = false;
        displayBuffer = [];
      }
      continue;
    }
    if (inDisplayMath) {
      displayBuffer.push(line);
      continue;
    }

    // Directives
    if (/^\s*:::\s*$/.test(line)) {
      if (dirStack.length === 0) {
        errors.push(`${filePath}:${lineNum} unmatched closing ":::"`);
      } else {
        dirStack.pop();
      }
      continue;
    }
    const dm = line.match(/^\s*:::\s*([a-z-]+)(?:\s+(.*))?$/);
    if (dm) {
      const kind = dm[1];
      if (!VALID_DIRECTIVES.has(kind)) {
        errors.push(`${filePath}:${lineNum} invalid directive ":::${kind}"`);
      }
      dirStack.push({ kind, lineNum });
      continue;
    }

    // Inline math (strip inline code spans first)
    const stripped = line.replace(/`[^`]*`/g, '');
    // Also handle single-line $$...$$
    const withoutSingleDisplay = stripped.replace(/\$\$([^$]+)\$\$/g, (_, tex) => {
      try {
        katex.renderToString(tex.trim(), { displayMode: true, throwOnError: true, strict: false });
      } catch (e) {
        errors.push(`${filePath}:${lineNum} inline-display KaTeX error: ${e.message} | tex=${tex.slice(0, 60)}`);
      }
      return '';
    });

    // Scan unescaped single $
    let idx = 0;
    while (idx < withoutSingleDisplay.length) {
      if (withoutSingleDisplay[idx] === '\\' && idx + 1 < withoutSingleDisplay.length) {
        idx += 2;
        continue;
      }
      if (withoutSingleDisplay[idx] === '$') {
        let end = idx + 1;
        while (end < withoutSingleDisplay.length) {
          if (withoutSingleDisplay[end] === '\\' && end + 1 < withoutSingleDisplay.length) {
            end += 2;
            continue;
          }
          if (withoutSingleDisplay[end] === '$') break;
          end += 1;
        }
        if (end >= withoutSingleDisplay.length) {
          warnings.push(`${filePath}:${lineNum} possible unclosed "$" in line: ${line.slice(0, 80)}`);
          break;
        }
        const tex = withoutSingleDisplay.slice(idx + 1, end);
        if (tex.trim().length > 0) {
          try {
            katex.renderToString(tex, { displayMode: false, throwOnError: true, strict: false });
          } catch (e) {
            errors.push(`${filePath}:${lineNum} inline KaTeX error: ${e.message} | tex=${tex.slice(0, 80)}`);
          }
        }
        idx = end + 1;
        continue;
      }
      idx += 1;
    }
  }

  if (inFence) errors.push(`${filePath}: unclosed code fence`);
  if (inDisplayMath) errors.push(`${filePath}:${displayStartLine} unclosed "$$" display math`);
  if (dirStack.length > 0) {
    for (const d of dirStack) {
      errors.push(`${filePath}:${d.lineNum} unclosed directive ":::${d.kind}"`);
    }
  }

  return { errors, warnings, foundViz };
}

let allErrors = [];
let allWarnings = [];
const allFoundViz = new Set();
let fileCount = 0;

for (const dir of CONTENT_DIRS) {
  if (!fs.existsSync(dir)) continue;
  for (const entry of fs.readdirSync(dir).sort()) {
    if (!entry.endsWith('.md')) continue;
    fileCount += 1;
    const fp = path.join(dir, entry);
    const content = fs.readFileSync(fp, 'utf8');
    const rel = path.relative(ROOT, fp);
    const { errors, warnings, foundViz } = extractMathAndCheck(rel, content);
    const kb = (Buffer.byteLength(content, 'utf8') / 1024).toFixed(1);
    console.log(`✓ ${rel} (${kb} KB, ${foundViz.length} viz, ${errors.length} err, ${warnings.length} warn)`);
    foundViz.forEach((v) => allFoundViz.add(v));
    allErrors.push(...errors);
    allWarnings.push(...warnings);
  }
}

const missingViz = [...EXPECTED_VIZ].filter((v) => !allFoundViz.has(v));
console.log(`\nChecked ${fileCount} markdown files. Viz coverage: ${allFoundViz.size}/${EXPECTED_VIZ.size}`);
if (missingViz.length > 0) {
  console.log('Missing viz IDs in content:', missingViz.join(', '));
}

if (allWarnings.length > 0) {
  console.log(`\nWarnings (${allWarnings.length}):`);
  for (const w of allWarnings.slice(0, 30)) console.log('  WARN:', w);
}

if (allErrors.length > 0) {
  console.error(`\nERRORS (${allErrors.length}):`);
  for (const e of allErrors.slice(0, 80)) console.error('  ERR:', e);
  process.exit(1);
}
console.log('\nALL CONTENT CHECKS PASSED.');
