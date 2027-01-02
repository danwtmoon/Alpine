/**
 * Tests the actual exported app, not a mocked React component.
 * Run npm run build:web, then npx playwright install chromium (once),
 * then npm run test:web. An existing Chromium executable can be supplied
 * as PLAYWRIGHT_CHROMIUM_EXECUTABLE.
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';

const root = resolve('dist/web');
const mime = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
};

await stat(resolve(root, 'index.html'));
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let file = resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + sep)) {
      response.writeHead(403).end();
      return;
    }
    // Expo single-output web build uses client-side routing.
    if (!extname(pathname)) file = resolve(root, 'index.html');
    const bytes = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream' });
    response.end(bytes);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
let browser;
try {
  const base = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
    args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const errors = [];
  const pack = JSON.parse(await readFile(resolve('src/maps/data/tignes-val-disere.json'),'utf8'));
  const hasData=pack.geojson.features.length>0;
  for (const viewport of [{ width: 390, height: 844 }, { width: 320, height: 667 }]) {
    const page = await browser.newPage({ viewport });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/*',route=>{const url=route.request().url();return /^https?:/.test(url)&&!url.startsWith(base) ? route.abort() : route.continue();});
    await page.goto(base);
    await page.getByText("Map preview · Session storage unavailable", { exact: true }).waitFor();
    await page.getByRole('heading', { name: pack.resort.name, exact: true }).waitFor();
    if(hasData){
      const frame=page.frameLocator('iframe[title="Interactive resort map"]');
      await frame.locator('html[data-map-ready="true"]').waitFor({timeout:30000});
      await frame.getByRole('button',{name:'Zoom in',exact:true}).click();
      await frame.getByRole('button',{name:'Zoom out',exact:true}).click();
      for (const [kind,label] of [['piste','Pistes'],['lift','Lifts'],['marker','Places']]) {
        await frame.getByRole('button',{name:label,exact:true}).click();
        const f=pack.geojson.features.find(f=>f.properties.kind===kind&&f.properties.name);
        assert.ok(f,'No named '+kind);
        const search=frame.getByRole('searchbox',{name:'Find a piste, lift or place'});
        await search.fill(f.properties.name);
        await frame.locator('.result').first().click();
        await frame.locator('#detail-title').waitFor();
        assert.ok((await frame.locator('#detail-title').textContent()).length>0);
        const expectedWarning = kind === 'marker'
          ? 'Mapped information only · availability unverified.'
          : 'Live opening status unknown. Follow resort signs.';
        await frame.locator('#detail-warning').waitFor({state:'visible'});
        assert.equal(await frame.locator('#detail-warning').textContent(), expectedWarning, kind + ' availability warning');
        assert.equal(await frame.locator('#detail-kind').textContent(),
          kind === 'piste' ? 'Piste' : kind === 'lift' ? 'Ski lift' : 'Resort marker');
        await frame.getByRole('button',{name:'Close feature details'}).click();
      }
      await frame.getByRole('button',{name:'All',exact:true}).click();
      await frame.getByRole('button',{name:'Reset resort view'}).click();
      console.log('MapLibre renderer, zoom, filters and three selectable feature kinds passed at '+viewport.width+'px');
    }else await page.getByText('Resort data unavailable',{exact:true}).waitFor();

    for (const [route, label, message] of [
      ['statistics', 'Statistics', 'No tracked statistics yet'],
      ['navigation', 'Navigation', 'No resort routes available'],
      ['friends', 'Friends', 'Location sharing is not available'],
      ['activity', 'Activity', 'Session storage unavailable'],
      ['index', pack.resort.name, hasData ? 'BUNDLED MAP' : 'Resort data unavailable'],
    ]) {
      const tab = page.getByTestId('tab-' + route);
      const target = await tab.boundingBox();
      assert.ok(target && target.height >= 44 && target.width >= 44, label + ' tab target too small');
      const tabLabel = await tab.getByText(route === 'index' ? 'Map' : label, { exact: true }).boundingBox();
      assert.ok(tabLabel && tabLabel.y + tabLabel.height <= viewport.height + 1, label + ' tab label outside viewport');
      const expectedPath = route === 'index' ? '/' : '/' + route;
      // Expo Router can keep a previously visited screen mounted during an
      // asynchronous transition (especially while the large resort map loads).
      // Wait for the URL, not merely a heading that may already exist.
      await Promise.all([
        page.waitForURL(url => url.pathname === expectedPath, { timeout: 30000 }),
        tab.click(),
      ]);
      await page.getByRole('heading', { name: label, exact: true }).waitFor();
      await page.getByText(message, { exact: true }).waitFor();
      assert.equal(new URL(page.url()).pathname, expectedPath);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ' horizontally overflowed');
    }


    await page.goto(base + '/friends');
    await page.getByRole('heading', { name: 'Friends', exact: true }).waitFor();

    await page.goto(base + '/does-not-exist');
    await page.getByRole('heading', { name: 'Page not found', exact: true }).waitFor();
    await Promise.all([
      page.waitForURL(url => url.pathname === '/', { timeout: 30000 }),
      page.getByText('Return to map', { exact: true }).click(),
    ]);
    await page.getByRole('heading', { name: pack.resort.name, exact: true }).waitFor();

    if (process.env.ALPINE_SCREENSHOT_DIR && viewport.width === 390) {
      await page.screenshot({ path: resolve(process.env.ALPINE_SCREENSHOT_DIR, 'alpine-map.png') });
      await page.getByTestId('tab-statistics').click();
      await page.getByRole('heading', { name: 'Statistics', exact: true }).waitFor();
      await page.screenshot({ path: resolve(process.env.ALPINE_SCREENSHOT_DIR, 'alpine-statistics.png') });
    }
    await page.close();
    console.log('Passed tab, deep-link and missing-route checks at ' + viewport.width + 'px');
  }
  assert.deepEqual(errors, [], 'Uncaught browser errors');
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}
