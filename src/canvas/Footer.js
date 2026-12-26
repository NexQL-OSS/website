// Generated from the NexQL design canvas (Footer.dc.html) by dc2preact. Edit the canvas or this file, not both.
import { h, Fragment } from 'preact';
import { DCLogic, R } from './runtime.js';
import { desktopPrimaryAsset } from '../data/desktopDownloads.ts';


class Component extends DCLogic {
  renderVals() {
    const site = this.props.site || 'vsc';
    const fam = { h: 'NexQL family', links: [{ t: 'All products', href: '/' }, { t: 'NexQL for VS Code', href: 'Main.dc.html' }, { t: 'NexQL MCP', href: 'McpHome.dc.html' }, { t: 'NexQL Desktop', href: 'DeskHome.dc.html' }, { t: 'NexQL Themes', href: 'ThemesHome.dc.html' }, { t: 'Compare', href: '/compare' }, { t: 'Blog', href: '/blog' }, { t: 'astrx.dev ↗', href: 'https://astrx.dev' }] };
    const S = {
      home: { name: 'NexQL', blurb: 'Calm, open-source PostgreSQL tools for your editor, your desktop and your AI apps.', legal: '© NexQL · open source',
        cols: [{ h: 'Principles', links: [{ t: 'Writing is deliberate', href: '#principles' }, { t: 'You choose what AI sees', href: '#principles' }, { t: 'See it before it runs', href: '#principles' }, { t: 'Open by default', href: '#principles' }] },
          { h: 'Open source', links: [{ t: 'NexQL-OSS on GitHub ↗', href: 'https://github.com/NexQL-OSS' }, { t: 'NexQL for VS Code on GitHub ↗', href: 'https://github.com/NexQL-OSS/core' }] }] },
      vsc: { name: 'NexQL for VS Code', blurb: 'Postgres in the editor you already use. MIT-licensed core.', legal: '© NexQL · MIT core',
        cols: [{ h: 'Product', links: [{ t: 'Tour', href: 'Tour.dc.html' }, { t: 'Playground', href: 'Playground.dc.html' }, { t: 'MCP server', href: 'Mcp.dc.html' }, { t: 'Speed', href: '/vscode/performance' }, { t: 'Pricing', href: 'Pricing.dc.html' }] },
          { h: 'Resources', links: [{ t: 'Docs', href: '/vscode/docs' }, { t: 'Changelog ↗', href: 'https://github.com/NexQL-OSS/core/blob/main/CHANGELOG.md' }, { t: 'Open VSX ↗', href: 'https://open-vsx.org/extension/ric-v/postgres-explorer' }, { t: 'Report a problem ↗', href: 'https://github.com/NexQL-OSS/core/issues' }] }] },
      mcp: { name: 'NexQL MCP', blurb: 'A Postgres MCP server that runs on your computer. GPL-3.0-only.', legal: '© NexQL · GPL-3.0-only',
        cols: [{ h: 'Server', links: [{ t: 'Tour', href: 'McpTour.dc.html' }, { t: 'See a session', href: 'McpHome.dc.html#session' }, { t: 'Speed', href: '/mcp/performance' }, { t: 'Docs', href: '/mcp/docs' }, { t: 'All tools ↗', href: '/mcp/docs/tools' }] },
          { h: 'Community', links: [{ t: 'GitHub ↗', href: 'https://github.com/NexQL-OSS/mcp' }, { t: 'MCP Registry ↗', href: 'https://registry.modelcontextprotocol.io' }, { t: 'Report a problem ↗', href: 'https://github.com/NexQL-OSS/mcp/issues' }] }] },
      themes: { name: 'NexQL Themes', blurb: '27 colour themes for VS Code, made for SQL. MIT licensed.', legal: '© NexQL · MIT',
        cols: [{ h: 'Themes', links: [{ t: 'Gallery', href: 'ThemesGallery.dc.html' }, { t: 'Families', href: 'ThemesHome.dc.html#families' }, { t: 'Syntax', href: 'ThemesHome.dc.html#syntax' }, { t: 'Install', href: 'ThemesHome.dc.html#install' }] },
          { h: 'Get it', links: [{ t: 'Marketplace ↗', href: 'https://marketplace.visualstudio.com/items?itemName=ric-v.nexql-themes' }, { t: 'Open VSX ↗', href: 'https://open-vsx.org/extension/ric-v/nexql-themes' }, { t: 'GitHub ↗', href: 'https://github.com/NexQL-OSS/vsc-themes' }, { t: 'Report a problem ↗', href: 'https://github.com/NexQL-OSS/vsc-themes/issues' }] }] }
      ,desk: { name: 'NexQL Desktop', blurb: 'A native PostgreSQL workbench in Rust. Public beta. Apache-2.0 or GPL-3.0.', legal: '© NexQL · Apache-2.0 OR GPL-3.0-only',
        cols: [{ h: 'Desktop', links: [{ t: 'Try the keys', href: 'DeskHome.dc.html#keys' }, { t: 'Safety', href: 'DeskHome.dc.html#safe' }, { t: 'Privacy', href: 'DeskHome.dc.html#privacy' }, { t: 'Compare', href: '/desktop/compare' }, { t: 'Download', href: 'DeskGet.dc.html' }, { t: 'macOS', href: desktopPrimaryAsset('macos', 'arm64').href }, { t: 'Windows', href: desktopPrimaryAsset('windows', 'x86_64').href }, { t: 'Linux', href: desktopPrimaryAsset('linux', 'x86_64').href }] },
          { h: 'Project', links: [{ t: 'GitHub ↗', href: 'https://github.com/NexQL-OSS/desktop' }, { t: 'Releases ↗', href: 'https://github.com/NexQL-OSS/desktop/releases' }, { t: 'Report a problem ↗', href: 'https://github.com/NexQL-OSS/desktop/issues' }] }] }
    }[site] || null;
    const s = S || { name: 'NexQL', blurb: '', legal: '', cols: [] };
    return { rootCls: this.props.inPage ? '' : 'th', name: s.name, blurb: s.blurb, legal: s.legal, cols: s.cols.concat([fam]) };
  }
}

Component.defaultProps = {"site":"vsc"};
Component.displayName = "Footer";
Component.__tpl = function (v, self) { return h("footer", {"class": v.rootCls, "style": "border-top: 1px solid var(--line); background: transparent"}, "\n", h("div", {"style": "max-width: 1180px; margin: 0 auto; padding: 56px 28px 64px; display: flex; gap: 48px; flex-wrap: wrap; font-size: 14px"}, "\n", h("div", {"style": "flex: 2 1 260px; color: var(--faint); line-height: 1.7; display: flex; flex-direction: column; gap: 14px"}, "\n", h("span", {"style": "display: flex; align-items: center; gap: 10px; color: var(--fg); font-weight: 600"}, h("img", {"src": "/assets/nexql-mark.png", "alt": "", "width": "22", "height": "22", "style": "width: 22px; height: 22px"}), v.name), "\n", h("span", {"style": "max-width: 300px"}, v.blurb), "\n", h("span", {"class": "mono", "style": "font-size: 13px"}, "astrx:~$ ", h("a", {"href": R("https://astrx.dev")}, "ls products")), "\n"), "\n", (v.cols || []).map(($c, $$k) => h(Fragment, { key: $$k }, "\n", h("div", {"style": "flex: 1 1 150px; display: flex; flex-direction: column; gap: 10px"}, h("span", {"style": "color: var(--fg)"}, $c.h), ($c.links || []).map(($l, $$k) => h(Fragment, { key: $$k }, h("a", {"class": "nl", "style": "padding: 0", "href": R($l.href)}, $l.t)))), "\n")), "\n"), "\n", h("div", {"style": "max-width: 1180px; margin: 0 auto; padding: 0 28px 40px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; font-size: 13px; color: var(--faint)"}, h("span", null, v.legal), h("span", {"style": "display: flex; gap: 18px"}, h("a", {"class": "nl", "style": "padding: 0", "href": R("/terms")}, "Terms"), h("a", {"class": "nl", "style": "padding: 0", "href": R("/privacy")}, "Privacy"))), "\n"); };
export default Component;
