import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { sections, placeholderContent } from '../src/domain/sections.ts';
import { sampleResort } from '../src/domain/sampleResort.ts';
import { colors } from '../src/theme/tokens.ts';

test('five unique routes exist and Map is first', () => {
  assert.deepEqual(sections.map(({ label }) => label), ['Map', 'Statistics', 'Navigation', 'Friends', 'Activity']);
  assert.equal(new Set(sections.map(({ route }) => route)).size, 5);
  for (const { route } of sections) {
    assert.ok(existsSync(new URL('../src/app/(tabs)/' + route + '.tsx', import.meta.url)));
  }
});

test('all unavailable features have explicit placeholder content', () => {
  assert.deepEqual(Object.keys(placeholderContent), sections.slice(1).map(({ route }) => route));
  for (const content of Object.values(placeholderContent)) {
    assert.match(content.status, /^Planned for Stage/);
    assert.ok(content.heading.length > 0 && content.description.length > 0);
  }
});

test('sample resort fixture cannot imply a map is available', () => {
  assert.equal(sampleResort.source, 'sample');
  assert.equal(sampleResort.mapAvailable, false);
  assert.equal(sampleResort.label, 'Example resort');
  assert.equal('coordinates' in sampleResort, false);
  assert.equal('open' in sampleResort, false);
});

function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map((c) => parseInt(c, 16) / 255)
    .map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrast(a, b) {
  const [bright, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (bright + 0.05) / (dark + 0.05);
}

test('primary text, muted text and interactive accents meet 4.5:1 token contrast', () => {
  for (const foreground of [colors.text, colors.muted, colors.accent, colors.notice]) {
    for (const background of [colors.background, colors.surface, colors.surfaceRaised]) {
      assert.ok(contrast(foreground, background) >= 4.5, foreground + ' on ' + background);
    }
  }
  assert.ok(contrast(colors.accentInk, colors.accent) >= 4.5);
});
