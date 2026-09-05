/**
 * Low-opacity fill of a category's own colour. Raise alpha to 0.22 in dark mode.
 * Pure — no React Native import — so it can be unit-tested directly (ai/TESTING.md).
 */
export const tint = (hex: string, alpha = 0.12) =>
  `${hex}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0')}`;
