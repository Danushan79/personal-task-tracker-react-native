import { describe, expect, it } from 'vitest';

import { tint } from '@/constants/tint';

describe('tint', () => {
  it('appends the default 12% alpha as two hex digits', () => {
    expect(tint('#0058bd')).toBe('#0058bd1f');
  });

  it('appends an explicit alpha', () => {
    expect(tint('#0058bd', 0.12)).toBe('#0058bd1f');
  });

  it('handles alpha 0 and 1', () => {
    expect(tint('#0058bd', 0)).toBe('#0058bd00');
    expect(tint('#0058bd', 1)).toBe('#0058bdff');
  });

  it('appends to an already-8-digit input without stripping the existing alpha', () => {
    expect(tint('#0058bdff', 0.12)).toBe('#0058bdff1f');
  });
});
