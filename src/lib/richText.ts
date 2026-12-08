import katex from 'katex';

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function renderMath(tex: string, displayMode: boolean, strict: boolean): string {
  return katex.renderToString(tex, { displayMode, throwOnError: strict, strict: false });
}

// Handles $$block$$, $inline$, **bold** and `code`; content is authored in this repo, never user input
function renderInline(text: string, strict: boolean): string {
  return text
    .split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g)
    .map(piece => {
      if (piece.startsWith('$$') && piece.length > 4) return renderMath(piece.slice(2, -2), true, strict);
      if (piece.startsWith('$') && piece.length > 2) return renderMath(piece.slice(1, -1), false, strict);
      if (strict && piece.includes('$')) throw new Error(`Unbalanced math delimiter in: ${text}`);
      // One pass, so asterisks inside code are never read as bold
      return escapeHtml(piece).replace(/`(.+?)`|\*\*(.+?)\*\*/g, (_, code, bold) => (code ? `<code>${code}</code>` : `<strong>${bold}</strong>`));
    })
    .join('');
}

function renderTable(lines: string[], strict: boolean): string {
  const rows = lines.filter(l => !/^\|[\s|:-]+\|$/.test(l)).map(l => l.slice(1, -1).split('|').map(c => renderInline(c.trim(), strict)));
  const head = rows[0].map(c => `<th scope="col">${c}</th>`).join('');
  const body = rows.slice(1).map(row => `<tr>${row.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
  return `<div class="tableWrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

type BlockKind = 'list' | 'table' | 'text';

const blockKind = (line: string): BlockKind =>
  line.startsWith('- ') ? 'list' : line.startsWith('|') && line.endsWith('|') ? 'table' : 'text';

function renderRun(kind: BlockKind, lines: string[], strict: boolean): string {
  if (kind === 'list') return `<ul>${lines.map(l => `<li>${renderInline(l.slice(2), strict)}</li>`).join('')}</ul>`;
  if (kind === 'table') return renderTable(lines, strict);
  return `<p>${renderInline(lines.join(' '), strict)}</p>`;
}

export function renderRich(source: string, strict = false): string {
  return source
    .split(/\n\s*\n/)
    .map(block => {
      const runs: { kind: BlockKind; lines: string[] }[] = [];
      for (const line of block.split('\n').map(l => l.trim()).filter(Boolean)) {
        const kind = blockKind(line);
        const last = runs[runs.length - 1];
        if (last?.kind === kind) last.lines.push(line);
        else runs.push({ kind, lines: [line] });
      }
      return runs.map(run => renderRun(run.kind, run.lines, strict)).join('');
    })
    .join('');
}

export const renderInlineOnly = (source: string, strict = false): string => renderInline(source, strict);
