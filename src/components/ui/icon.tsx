import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';

import { resolveIconGlyph, type IconName } from '@/components/ui/icon-map';

export type { IconName };

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
};

export function Icon({ name, size = 24, color, filled = false }: IconProps) {
  const glyph = resolveIconGlyph(name, filled);

  if (glyph.set === 'community') {
    return <MaterialCommunityIcons name={glyph.name as never} size={size} color={color} />;
  }

  return <MaterialIcons name={glyph.name as never} size={size} color={color} />;
}
