// Four measured numbers for the MCP and VS Code landing pages. Not generated from the canvas:
// the values come from data/perf-*.json, written by scripts/bench.
import { h } from 'preact';
import mcp from '../data/perf-mcp.json';
import ext from '../data/perf-ext.json';

const ms = (n) => `${Math.round(n)} ms`;
const SITES = {
  mcp: {
    title: 'Fast enough', em: 'to forget it’s there.',
    lede: `nexql-mcp ${mcp.version.split(' ').pop()} on one Linux laptop, with a local database of 502 tables.`,
    href: '/mcp/performance', link: 'Every number, and how it was measured →',
    tiles: [
      ['Start to tool list', ms(mcp.ready_ms.median), 'Your app sees the tools.'],
      ['Finding a table', `${mcp.calls[0].median.toFixed(1)} ms`, 'From the local index, without a query.'],
      ['Reading one row', ms(mcp.calls.find((x) => x.tool === 'run_select').median), 'Checks and masking included.'],
      ['Memory while idle', `${Math.round(mcp.idle_rss_mb)} MB`, 'And no measurable CPU.'],
    ],
  },
  vsc: {
    title: 'Light until you', em: 'need it.',
    lede: `NexQL ${ext.version} in VS Code ${ext.vscode} on one Linux laptop, with a local database.`,
    href: '/vscode/performance', link: 'Every number, and how it was measured →',
    tiles: [
      ['Until you open it', 'Not loaded', 'VS Code starts without running NexQL.'],
      ['Waking up', `${(ext.activate_ms.median / 1000).toFixed(2)} s`, 'Once per window, on first use.'],
      ['Memory added', `${Math.round(ext.memory_added_mb.median)} MB`, 'In the extension host, after waking up.'],
      ['Reading one row', ms(ext.one_row_ms.median), 'From pressing Run to a finished cell.'],
    ],
  },
};

export default function Speed({ site }) {
  const s = SITES[site];
  return h('section', { id: 'speed', style: 'max-width: 1180px; margin: 0 auto; padding: 150px 28px 0' },
    h('div', { class: 'sr', style: 'display: flex; flex-direction: column; gap: 16px; max-width: 760px' },
      h('h2', { style: 'margin: 0; font-weight: 400; font-size: clamp(34px, 4.4vw, 54px); line-height: 1.06; letter-spacing: -0.03em' }, s.title + ' ', h('span', { class: 'em' }, s.em)),
      h('p', { style: 'margin: 0; font-size: 17px; line-height: 1.65; color: var(--muted)' }, s.lede)),
    h('div', { class: 'sr', style: 'margin-top: 36px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 14px' },
      s.tiles.map(([label, value, note]) => h('div', { key: label, class: 'card', style: 'display: flex; flex-direction: column; gap: 8px; padding: 24px' },
        h('span', { style: 'font-size: 14px; color: var(--muted)' }, label),
        h('span', { style: 'font-size: 34px; font-weight: 500; letter-spacing: -0.03em; line-height: 1.1; color: var(--fg)' }, value),
        h('span', { style: 'font-size: 14px; line-height: 1.55; color: var(--muted)' }, note)))),
    h('p', { style: 'margin: 26px 0 0; font-size: 15px' }, h('a', { href: s.href, style: 'color: var(--accent)' }, s.link)));
}
