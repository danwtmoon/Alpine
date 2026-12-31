/** Generate self-contained local map renderer assets from the pinned npm distribution. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);
const root = dirname(require.resolve('maplibre-gl/package.json'));
const read = name => readFile(join(root,'dist',name),'utf8');
const stripSourceMap = code => code.replace(/\n\/\/# sourceMappingURL=.*$/m,'');
const assets = {
  js: stripSourceMap(await read('maplibre-gl.mjs')),
  worker: stripSourceMap(await read('maplibre-gl-worker.mjs')),
  css: await read('maplibre-gl.css'),
};
await mkdir('src/maps/generated',{recursive:true});
await writeFile('src/maps/generated/runtime.ts','// Generated from the pinned MapLibre GL JS dependency. Do not edit.\nexport const runtime = '+JSON.stringify(assets)+';\n');
console.log('Generated offline MapLibre assets');
