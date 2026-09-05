import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';

/**
 * Material Symbols -> @expo/vector-icons mapping (ai/DESIGN_SYSTEM.md §7).
 * Do not improvise a mapping here — several names differ from the design symbol name,
 * and a wrong guess renders an empty box that's easy to miss in review.
 */
const iconMap = {
  task_alt: { set: 'material', name: 'task-alt' },
  checklist: { set: 'material', name: 'checklist' },
  dashboard: { set: 'material', name: 'dashboard' },
  format_list_bulleted: { set: 'material', name: 'format-list-bulleted' },
  category: { set: 'material', name: 'category' },
  add: { set: 'material', name: 'add' },
  check: { set: 'material', name: 'check' },
  close: { set: 'material', name: 'close' },
  arrow_back: { set: 'material', name: 'arrow-back' },
  arrow_forward: { set: 'material', name: 'arrow-forward' },
  arrow_drop_down: { set: 'material', name: 'arrow-drop-down' },
  edit: { set: 'material', name: 'edit' },
  delete: { set: 'material', name: 'delete-outline' },
  delete_forever: { set: 'material', name: 'delete-forever' },
  more_vert: { set: 'material', name: 'more-vert' },
  menu: { set: 'material', name: 'menu' },
  mail: { set: 'material', name: 'mail-outline' },
  lock: { set: 'material', name: 'lock-outline' },
  person: { set: 'material', name: 'person-outline' },
  visibility: { set: 'material', name: 'visibility' },
  visibility_off: { set: 'material', name: 'visibility-off' },
  mic: { set: 'material', name: 'mic' },
  calendar_today: { set: 'material', name: 'calendar-today' },
  schedule: { set: 'material', name: 'schedule' },
  autorenew: { set: 'material', name: 'autorenew' },
  warning: { set: 'material', name: 'warning-amber' },
  error: { set: 'material', name: 'error-outline' },
  check_circle: { set: 'material', name: 'check-circle' },
  event_repeat: { set: 'community', name: 'calendar-refresh-outline' },
  undo: { set: 'material', name: 'undo' },
  save: { set: 'material', name: 'save' },
  work: { set: 'material', name: 'work-outline' },
  shopping_cart: { set: 'material', name: 'shopping-cart' },
  favorite: { set: 'material', name: 'favorite-border' },
  book: { set: 'material', name: 'book' },
  home: { set: 'material', name: 'home' },
  flight: { set: 'material', name: 'flight' },
  fitness_center: { set: 'material', name: 'fitness-center' },
  school: { set: 'material', name: 'school' },
  restaurant: { set: 'material', name: 'restaurant' },
  pets: { set: 'material', name: 'pets' },
} as const;

/**
 * Filled counterparts for symbols the designs toggle between FILL 0 / FILL 1
 * (e.g. the active tab, the FAB vs. the "+ New" pill). Where MaterialIcons ships no
 * distinct filled glyph, the name is left the same as the outlined one.
 */
const filledNames: Partial<Record<IconName, string>> = {
  work: 'work',
  favorite: 'favorite',
  home: 'home-filled',
};

export type IconName = keyof typeof iconMap;

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
};

export function Icon({ name, size = 24, color, filled = false }: IconProps) {
  const mapped = iconMap[name];
  const glyphName = filled ? (filledNames[name] ?? mapped.name) : mapped.name;

  if (mapped.set === 'community') {
    return <MaterialCommunityIcons name={glyphName as never} size={size} color={color} />;
  }

  return <MaterialIcons name={glyphName as never} size={size} color={color} />;
}
