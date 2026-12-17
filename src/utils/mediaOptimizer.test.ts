import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSavingsPercent,
  formatBytes,
  getNextHeroSlideIndex,
  isLikelyVideoUrl,
  isSafeMediaUrl,
  parseBulkMediaLines,
  titleFromFilename,
} from './mediaOptimizer';

test('formatBytes and calculateSavingsPercent compute accurate compression metrics', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1024 * 96), '96 KB');
  assert.equal(formatBytes(1024 * 1024 * 3.5), '3,5 MB');
  assert.equal(calculateSavingsPercent(4_000_000, 120_000), 97);
  assert.equal(calculateSavingsPercent(1000, 1200), 0);
});

test('getNextHeroSlideIndex cycles hero banner slides forward and backward without bounds errors', () => {
  assert.equal(getNextHeroSlideIndex(0, 1, 1), 0);
  assert.equal(getNextHeroSlideIndex(0, 3, 1), 1);
  assert.equal(getNextHeroSlideIndex(2, 3, 1), 0);
  assert.equal(getNextHeroSlideIndex(0, 3, -1), 2);
});

test('titleFromFilename turns camera filenames into clean kids product titles', () => {
  assert.equal(
    titleFromFilename('conjunto_tubarao_verao_2026.jpg'),
    'Conjunto Tubarao Verao 2026',
  );
  assert.equal(titleFromFilename('IMG_WA0042.mp4'), 'Conjunto Infantil Afeto Kids');
});

test('isSafeMediaUrl rejects javascript and data URIs while allowing uploads and https links', () => {
  assert.equal(isSafeMediaUrl('/uploads/abc123.webp'), true);
  assert.equal(isSafeMediaUrl('https://cdn.example.com/look.mp4'), true);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('data:text/html,<script>'), false);
  assert.equal(isLikelyVideoUrl('https://cdn.example.com/story.mp4?v=1'), true);
  assert.equal(isLikelyVideoUrl('/uploads/foto.webp'), false);
});

test('parseBulkMediaLines handles mixed URLs and semicolon catalog lines', () => {
  const input = [
    'Conjunto Safari Leão; 74,90; TEMATICOS; https://cdn.exemplo.com/safari.webp',
    'https://cdn.exemplo.com/video_verao.mp4',
    'Inválido; 50; VERAO; javascript:evil()',
  ].join('\n');

  const res = parseBulkMediaLines(input, {
    price: 69.9,
    collection: 'VERAO',
    colorName: 'Azul Marinho',
    colorHex: '#1D3557',
  });

  assert.equal(res.items.length, 2);
  assert.equal(res.errors.length, 1);
  assert.equal(res.items[0].title, 'Conjunto Safari Leão');
  assert.equal(res.items[0].price, 74.9);
  assert.equal(res.items[0].collection, 'TEMATICOS');
  assert.equal(res.items[0].kind, 'image');
  assert.equal(res.items[1].kind, 'video');
});
