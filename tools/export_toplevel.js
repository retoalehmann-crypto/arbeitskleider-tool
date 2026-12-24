// Erzeugt Export-Code: macht Top-Level-Namen der App-Skripte als window-Properties verfügbar
// (nötig, weil die App seit v1.0.0 in einer IIFE läuft, damit das Update keine Deklarationen kollidieren).
// Aufruf: node export_toplevel.js core.js ui.js > exports.js
const acorn = require('acorn'), fs = require('fs');
const RESERVED = new Set(['window', 'document', 'name', 'top', 'parent', 'self', 'length', 'location', 'status', 'origin', 'close', 'open', 'focus', 'blur', 'frames', 'closed', 'opener', 'event', 'history', 'navigator']);
const out = new Map(); // name -> 'const' | 'let'
for (const f of process.argv.slice(2)) {
  const ast = acorn.parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'script' });
  for (const n of ast.body) {
    if (n.type === 'VariableDeclaration') for (const d of n.declarations) if (d.id.type === 'Identifier') out.set(d.id.name, n.kind);
    if ((n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') && n.id) out.set(n.id.name, 'const');
  }
}
let code = '/* Export für Konsole/Tests */\n';
for (const [name, kind] of out) {
  if (RESERVED.has(name)) continue;
  const set = kind === 'let' ? `,set:v=>{${name}=v}` : '';
  code += `try{Object.defineProperty(window,${JSON.stringify(name)},{get:()=>${name}${set},configurable:true,enumerable:false});}catch(e){}\n`;
}
process.stdout.write(code);
