// Make ".th.light" rules also follow the sites' existing theme script:
// html[data-theme="light"] (chosen) and prefers-color-scheme: light when no choice is stored.
// usage: node lightcss.mjs IN.css OUT.css
import fs from 'node:fs';
import postcss from 'postcss';

const [, , inFile, outFile, flag] = process.argv;
const SCOPE = flag === '--scope';
const root = postcss.parse(fs.readFileSync(inFile, 'utf8'));
const sys = postcss.atRule({ name: 'media', params: '(prefers-color-scheme: light)' });

root.walkRules((rule) => {
  if (rule.parent && rule.parent.type === 'atrule' && /keyframes/.test(rule.parent.name)) return;
  if (SCOPE) {
    // shared class names (.card, .mono, .tb…) only apply inside a .th root, at their original specificity
    rule.selectors = rule.selectors.map(s => /(^|\s|,)\.th[.\s:\[]|^\.th$|^html/.test(s) || s.startsWith('.th') ? s : /^\.(still|site-|ac-)/.test(s) ? ':where(.th)' + s : ':where(.th) ' + s);
  }
  if (!rule.selector.includes('.th.light')) return;
  const inMedia = rule.parent && rule.parent.type === 'atrule' && /media/.test(rule.parent.name);
  const sels = rule.selectors;
  const chosen = sels.filter(s => s.includes('.th.light')).map(s => s.replace(/\.th\.light/g, 'html[data-theme="light"] .th'));
  rule.selectors = [...sels, ...chosen];
  if (inMedia) return; // keep it simple: nested media rules only get the explicit-choice form
  const sysRule = rule.clone();
  sysRule.selectors = sels.filter(s => s.includes('.th.light')).map(s => s.replace(/\.th\.light/g, 'html:not([data-theme]) .th'));
  sys.append(sysRule);
});
if (sys.nodes && sys.nodes.length) root.append(sys);
fs.writeFileSync(outFile, root.toString());
console.log('light rules mirrored:', sys.nodes ? sys.nodes.length : 0);
