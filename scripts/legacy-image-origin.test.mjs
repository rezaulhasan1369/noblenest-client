import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const tr = f => ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const manifestText = fs.readFileSync('src/lib/event-image-manifest.ts', 'utf8');
const prefix = 'export const eventImageManifest = ';
const manifest = JSON.parse(manifestText.slice(manifestText.indexOf(prefix) + prefix.length, manifestText.indexOf(' as const satisfies')));
const variants = tr('src/lib/event-image-variants.ts').replace(/import \{ eventImageManifest \} from "\.\/event-image-manifest";/, `const eventImageManifest=${JSON.stringify(manifest)};`);
const variantsUrl = 'data:text/javascript;base64,' + Buffer.from(variants).toString('base64');
const loc = tr('src/lib/legacy-image-origin.ts').replace('"./event-image-variants"', JSON.stringify(variantsUrl));
const { localizeLegacyEventImage } = await import('data:text/javascript;base64,' + Buffer.from(loc).toString('base64'));
const origin = 'https://noblenest-web.onrender.com';

test('approved artwork stored on the retired origin becomes a same-origin path', () => {
  for (const a of manifest) {
    assert.equal(localizeLegacyEventImage(origin + a.src), a.src);
    assert.equal(localizeLegacyEventImage(a.src), a.src);
  }
});
test('anything not approved artwork on the exact legacy origin is returned unchanged', () => {
  const p = manifest[0].src;
  for (const s of ['https://other.example' + p, origin + '.evil.example' + p, 'http://noblenest-web.onrender.com' + p, origin + '/not-approved.webp', 'https://evil.example@noblenest-web.onrender.com' + p, '', 'javascript:alert(1)'])
    assert.equal(localizeLegacyEventImage(s), s, s);
});
