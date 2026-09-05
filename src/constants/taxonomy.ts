/**
 * The 10 category icons and 7 category colours (ai/API_CONTRACT.md §3, closed enums).
 * Must match the backend's `src/constants/taxonomy.ts` exactly — both render from the
 * same lists so the client never stores an icon or colour it cannot draw.
 */
export const CATEGORY_ICONS = [
  'work',
  'shopping_cart',
  'favorite',
  'book',
  'home',
  'flight',
  'fitness_center',
  'school',
  'restaurant',
  'pets',
] as const;

export type CategoryIcon = (typeof CATEGORY_ICONS)[number];

export const CATEGORY_COLORS = [
  '#0058bd',
  '#ba1a1a',
  '#388e3c',
  '#fbc02d',
  '#8e24aa',
  '#00acc1',
  '#e64a19',
] as const;

export type CategoryColor = (typeof CATEGORY_COLORS)[number];

/** Human-readable names for accessibility labels on the colour swatches (M8.2). */
export const CATEGORY_COLOR_NAMES: Record<CategoryColor, string> = {
  '#0058bd': 'Blue',
  '#ba1a1a': 'Red',
  '#388e3c': 'Green',
  '#fbc02d': 'Yellow',
  '#8e24aa': 'Purple',
  '#00acc1': 'Teal',
  '#e64a19': 'Orange',
};
