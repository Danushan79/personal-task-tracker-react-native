import { describe, expect, it } from 'vitest';

import { iconMap, resolveIconGlyph, type IconName } from '@/components/ui/icon-map';

const materialGlyphs: Record<string, number> = require('@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialIcons.json');
const communityGlyphs: Record<string, number> = require('@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json');

const names = Object.keys(iconMap) as IconName[];

describe('icon-map', () => {
  it('maps all 41 design symbols', () => {
    expect(names).toHaveLength(41);
  });

  it.each(names)('%s resolves to a real glyph in its declared set', (name) => {
    const { set, name: glyphName } = resolveIconGlyph(name, false);
    const glyphs = set === 'community' ? communityGlyphs : materialGlyphs;
    expect(glyphs[glyphName]).toBeDefined();
  });

  it.each(names)('%s resolves to a real glyph when filled', (name) => {
    const { set, name: glyphName } = resolveIconGlyph(name, true);
    const glyphs = set === 'community' ? communityGlyphs : materialGlyphs;
    expect(glyphs[glyphName]).toBeDefined();
  });

  it('event_repeat is the sole entry resolved via MaterialCommunityIcons', () => {
    const communityNames = names.filter((name) => iconMap[name].set === 'community');
    expect(communityNames).toEqual(['event_repeat']);
  });

  it('filled visibly changes work, favorite, and home', () => {
    for (const name of ['work', 'favorite', 'home'] as const) {
      expect(resolveIconGlyph(name, true).name).not.toBe(resolveIconGlyph(name, false).name);
    }
  });
});
