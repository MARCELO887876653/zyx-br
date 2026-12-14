const fs = require('node:fs');
const ts = require('typescript');
const assert = require('node:assert/strict');
const vm = require('node:vm');
function table(path, name) {
  const source = fs.readFileSync(path, 'utf8');
  const parsed = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  for (const st of parsed.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const decl of st.declarationList.declarations) {
      if (decl.name.getText(parsed) === name && decl.initializer && ts.isObjectLiteralExpression(decl.initializer)) {
        const keys = decl.initializer.properties.map(p => p.name && (ts.isStringLiteral(p.name) ? p.name.text : p.name.getText(parsed)));
        assert.equal(new Set(keys).size, keys.length, 'duplicate keys in '+name);
        return vm.runInNewContext('('+decl.initializer.getText(parsed)+')');
      }
    }
  }
  throw Error('Translation table not found: '+name);
}
const en=table('src/i18n/strings.ts','en');
const vi=table('src/i18n/strings.ts','vi');
const pt=table('src/i18n/pt-BR.ts','ptBR');
const keys=Object.keys(en).sort();
assert.deepEqual(Object.keys(vi).sort(),keys);
assert.deepEqual(Object.keys(pt).sort(),keys);
const vars=s=>(s.match(/\{[^{}]+\}/g)||[]).sort().join('|');
for(const k of keys){
  assert.equal(typeof pt[k], 'string', k);
  assert.ok(pt[k].trim(), k+' empty');
  assert.equal(vars(pt[k]), vars(en[k]), k+' placeholders');
}
const original=fs.readFileSync('LICENSE','utf8');
const bundled=fs.readFileSync('src/data/originalLicense.ts','utf8');
assert.ok(bundled.includes(JSON.stringify(original)), 'original license missing');
assert.ok(original.includes('Copyright (c) 2026 Henry Wizzrd'));
const conf=JSON.parse(fs.readFileSync('app.json','utf8')).expo;
assert.equal(conf.android.package,'com.zyxbr.player');
assert.equal(conf.updates.enabled,false);
assert.ok(!conf.owner && !conf.extra?.eas?.projectId);
assert.match(fs.readFileSync('src/theme/defaultTheme.ts','utf8'),/language: 'pt-BR'/);
console.log('OK: '+keys.length+' keys in each language; non-empty PT-BR; interpolation preserved; license and fork config verified');
const same=keys.filter(k=>pt[k]===en[k]);
console.log('Equal to English (review brands/terms): '+same.length);
console.log(same.map(k=>k+': '+pt[k]).join('\n'));
