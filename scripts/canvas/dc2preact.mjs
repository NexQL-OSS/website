// Convert a Design Component page (.dc.html) into a Preact component module.
// usage: node dc2preact.mjs IN.dc.html OUT_DIR
// Emits OUT_DIR/<Name>.js (plain ES module, no JSX) and OUT_DIR/<Name>.css (helmet styles).
import fs from 'node:fs';
import path from 'node:path';
import { parseDocument } from 'htmlparser2';

const [, , inFile, outDir] = process.argv;
const name = path.basename(inFile).replace(/\.dc\.html$/, '');
const src = fs.readFileSync(inFile, 'utf8');

// ---- script (component logic) ----
const sm = src.match(/<script type="text\/x-dc" data-dc-script(?: data-props='([^']*)')?>([\s\S]*?)<\/script>/);
if (!sm) throw new Error(name + ': no component script');
const propsSpec = sm[1] ? JSON.parse(sm[1]) : {};
let code = sm[2];
// brand(): use the shared helper wired to each site's existing theme script
const bi = code.indexOf('  brand() {');
if (bi >= 0) {
  let d = 0, j = code.indexOf('{', bi);
  for (; j < code.length; j++) { if (code[j] === '{') d++; else if (code[j] === '}' && --d === 0) break; }
  code = code.slice(0, bi) + '  brand() { return brandOf(this); }' + code.slice(j + 1);
}
const defaults = {};
for (const [k, v] of Object.entries(propsSpec)) if (!k.startsWith('$') && v && 'default' in v) defaults[k] = v.default;

// ---- template ----
const xs = src.indexOf('<x-dc>'), xe = src.lastIndexOf('</x-dc>');
const body = src.slice(xs + 6, xe);
const helmet = (body.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1];
const css = [...helmet.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/^\s*body\s*\{\s*margin:\s*0;?\s*\}\s*$/m, '');
const tplHtml = body.replace(/<helmet>[\s\S]*?<\/helmet>/, '');
const doc = parseDocument(tplHtml, { lowerCaseAttributeNames: false, lowerCaseTags: false, recognizeSelfClosing: true, decodeEntities: true });

const BOOL = new Set(['disabled', 'checked', 'readonly', 'autofocus', 'hidden', 'open', 'multiple', 'selected', 'required', 'novalidate', 'async', 'defer']);
const imports = new Set();
const J = (s) => JSON.stringify(s);
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

function hole(expr, scope) {
  const e = expr.trim();
  if (/^(true|false|null|undefined|-?\d+(\.\d+)?)$/.test(e) || /^'.*'$/.test(e) || /^".*"$/.test(e)) return e;
  const root = e.match(/^[A-Za-z_$][\w$]*/);
  if (!root) throw new Error(name + ': odd hole {{' + e + '}}');
  return scope.has(root[0]) ? scope.get(root[0]) + e.slice(root[0].length) : 'v.' + e;
}
function interp(str, scope, wantString) {
  const parts = [];
  let last = 0;
  for (const m of str.matchAll(/\{\{([\s\S]*?)\}\}/g)) {
    if (m.index > last) parts.push({ s: str.slice(last, m.index) });
    parts.push({ e: hole(m[1], scope) });
    last = m.index + m[0].length;
  }
  if (last < str.length) parts.push({ s: str.slice(last) });
  if (parts.length === 1 && parts[0].e && !wantString) return parts[0].e;
  if (parts.every(p => p.s !== undefined)) return J(str);
  return '`' + parts.map(p => p.s !== undefined ? p.s.replace(/[`\\]/g, '\\$&').replace(/\$\{/g, '\\${') : '${' + p.e + ' ?? ""}').join('') + '`';
}
function attrsToProps(attribs, scope, isImport) {
  const out = [];
  for (let [k, val] of Object.entries(attribs)) {
    if (k.startsWith('hint-')) continue;
    if (isImport && (k === 'name' || k === 'path')) continue;
    let key = isImport ? camel(k.startsWith('on-') ? 'on' + k.slice(3, 4).toUpperCase() + k.slice(4) : k) : k;
    let expr;
    if (val === '' && BOOL.has(k)) expr = 'true';
    else expr = interp(val, scope, false);
    if (!isImport && (k === 'href' || k === 'action')) expr = 'R(' + expr + ')';
    out.push(J(key) + ': ' + expr);
  }
  return out.length ? '{' + out.join(', ') + '}' : 'null';
}
function kids(nodes, scope) {
  return nodes.map(n => node(n, scope)).filter(Boolean);
}
function node(n, scope) {
  if (n.type === 'text') {
    if (!n.data.includes('{{')) return n.data.length ? J(n.data) : null;
    return interp(n.data, scope, false);
  }
  if (n.type === 'comment' || n.type === 'directive') return null;
  if (n.type === 'script' || n.type === 'style') throw new Error(name + ': inline ' + n.type + ' in template');
  const tag = n.name;
  if (tag === 'sc-for') {
    const list = hole(n.attribs.list.replace(/^\{\{|\}\}$/g, ''), scope);
    const as = n.attribs.as;
    const js = '$' + as;
    const inner = new Map(scope); inner.set(as, js);
    const ch = kids(n.children, inner);
    return `(${list} || []).map((${js}, $$k) => h(Fragment, { key: $$k }, ${ch.join(', ')}))`;
  }
  if (tag === 'sc-if') {
    const cond = hole(n.attribs.value.replace(/^\{\{|\}\}$/g, ''), scope);
    const ch = kids(n.children, scope);
    return `(${cond}) ? h(Fragment, null, ${ch.join(', ')}) : null`;
  }
  if (tag === 'dc-import') {
    const comp = n.attribs.name;
    imports.add(comp);
    return `h(${comp}, ${attrsToProps(n.attribs, scope, true)})`;
  }
  const ch = kids(n.children, scope);
  return `h(${J(tag)}, ${attrsToProps(n.attribs, scope, false)}${ch.length ? ', ' + ch.join(', ') : ''})`;
}
const roots = doc.children.filter(n => !(n.type === 'text' && !n.data.trim()));
const rootExpr = roots.length === 1 ? node(roots[0], new Map()) : `h(Fragment, null, ${kids(roots, new Map()).join(', ')})`;

// import only what this component uses
const uses = (re, text) => re.test(text);
const preactNames = ['h', ...(uses(/\bFragment\b/, rootExpr) ? ['Fragment'] : [])];
const rtNames = ['DCLogic', ...(uses(/\bR\(/, rootExpr) ? ['R'] : []), ...(uses(/\bbrandOf\b/, code) ? ['brandOf'] : [])];
const out = `// Generated from the NexQL design canvas (${name}.dc.html) by dc2preact. Edit the canvas or this file, not both.
import { ${preactNames.join(', ')} } from 'preact';
import { ${rtNames.join(', ')} } from './runtime.js';
${[...imports].map(c => `import ${c} from './${c}.js';`).join('\n')}

${code.trim()}

Component.defaultProps = ${JSON.stringify(defaults)};
Component.displayName = ${J(name)};
Component.__tpl = function (v, self) { return ${rootExpr}; };
export default Component;
`;
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, name + '.js'), out);
fs.writeFileSync(path.join(outDir, name + '.css'), css.trim() + '\n');
console.log(name, 'ok', 'imports:', [...imports].join(',') || '-', 'css:', css.trim().length);
