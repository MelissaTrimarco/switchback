import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/tokens.css', import.meta.url), 'utf8');
const tokens = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
const hex = (name) => {
  const value = tokens[name];
  const ref = value?.match(/^var\(--([\w-]+)\)$/);
  return ref ? hex(ref[1]) : value;
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const luminance = (h) => {
  const [r, g, b] = rgb(h).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(hex(a)), luminance(hex(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const TEXT = [
  ['ink', 'page'], ['ink', 'white'], ['ink', 'slate-200'], ['ink', 'evergreen-200'], ['ink', 'van'], ['ink', 'oat'], ['ink', 'marker'],
  ['white', 'ink'], ['white', 'evergreen-deep'], ['on-ground', 'ground'], ['on-rider', 'rider'], ['on-stop', 'stop'], ['rosewood-deep', 'white'],
];
const SHAPES = [
  ['rider', 'white'], ['van', 'ink'], ['trail', 'hill'], ['ink', 'sea-glass'], ['marker', 'ground'], ['taupe', 'page'], ['rider', 'page'], ['evergreen-300', 'evergreen-deep'],
];

for (const [a, b] of TEXT) test(`text: ${a} on ${b} is at least 4.5:1`, () => assert.ok(contrast(a, b) >= 4.5, contrast(a, b).toFixed(2)));
for (const [a, b] of SHAPES) test(`shape: ${a} on ${b} is at least 3:1`, () => assert.ok(contrast(a, b) >= 3, contrast(a, b).toFixed(2)));

test('no color in the palette is yellow', () => {
  for (const [name, value] of Object.entries(tokens)) {
    if (!value.startsWith('#')) continue;
    const [r, g, b] = rgb(value);
    const max = Math.max(r, g, b);
    const span = max - Math.min(r, g, b);
    if (span / max < 0.2) continue; // neutrals
    const hue = ((max === r ? (g - b) / span : max === g ? 2 + (b - r) / span : 4 + (r - g) / span) * 60 + 360) % 360;
    assert.ok(hue < 35 || hue > 80, `${name} ${value} has hue ${hue.toFixed(0)}`);
  }
});
