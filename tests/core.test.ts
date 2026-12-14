import { describe, expect, it } from 'vitest';
import { animated, defaults, detect, dimensions, safeStem, uniqueNames } from '../src/core';
import { ads, chooseAdIds } from '../src/ads';
describe('image core', () => {
  it('detects signatures', () => {
    expect(detect(new Uint8Array([137, 80, 78, 71, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]))).toBe(
      'png',
    );
    expect(detect(new Uint8Array(16))).toBeNull();
  });
  it('sanitizes names and resolves collisions', () => {
    expect(safeStem('../bad:file.png')).toBe('_bad_file');
    expect(uniqueNames(['photo.jpg', 'photo.jpg', 'photo.jpg'])).toEqual([
      'photo.jpg',
      'photo (2).jpg',
      'photo (3).jpg',
    ]);
  });
  it('calculates independent batch percentages', () => {
    expect(dimensions(100, 50, { ...defaults, sizeMode: 'percent', percent: 50 })).toEqual([
      50, 25,
    ]);
  });
  it('handles fit, exact size, rotation and no-enlarge conflicts', () => {
    expect(dimensions(100, 50, { ...defaults, width: 40, height: 40, fit: 'fit' })).toEqual([
      40, 20,
    ]);
    expect(dimensions(100, 50, { ...defaults, width: 40, height: 40, fit: 'fill' })).toEqual([
      40, 40,
    ]);
    expect(
      dimensions(100, 50, { ...defaults, sizeMode: 'percent', percent: 50, rotate: 90 }),
    ).toEqual([25, 50]);
    expect(() => dimensions(100, 50, { ...defaults, fit: 'fill', noEnlarge: true })).toThrow(
      /conflicts/,
    );
  });
  it('detects an actual second GIF frame', () => {
    const header = [71, 73, 70, 56, 57, 97, 1, 0, 1, 0, 128, 0, 0, 255, 255, 255, 0, 0, 0];
    const frame = [44, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 68, 1, 0];
    expect(animated(new Uint8Array([...header, ...frame, 59]), 'gif')).toBe(false);
    expect(animated(new Uint8Array([...header, ...frame, ...frame, 59]), 'gif')).toBe(true);
  });
  it('avoids collisions with already suffixed names', () => {
    expect(uniqueNames(['photo.jpg', 'photo (2).jpg', 'photo.jpg'])).toEqual([
      'photo.jpg',
      'photo (2).jpg',
      'photo (3).jpg',
    ]);
  });
  it('keeps ten distinct fictional ads', () => {
    expect(ads).toHaveLength(10);
    expect(new Set(ads.map((a) => a.headline)).size).toBe(10);
    expect(
      ads.every((a) => a.enabled && a.accessibleCopy.startsWith('Fictional advertisement:')),
    ).toBe(true);
  });
  it('chooses unique ad IDs and avoids the preceding selection', () => {
    const first = chooseAdIds([], () => 0);
    const second = chooseAdIds([first], () => 0);
    expect(new Set(first).size).toBe(3);
    expect(new Set(second).size).toBe(3);
    expect([...second].sort()).not.toEqual([...first].sort());
  });
});
