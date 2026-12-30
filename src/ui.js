import { Pressable, Text } from 'react-native';
import { mono, useTheme } from './theme';

export function Pill({ label, onPress, filled, a11y, disabled }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y || label}
      accessibilityState={{ disabled: !!disabled, selected: !!filled }}
      style={({ pressed }) => ({
        minHeight: 48, paddingHorizontal: 20, borderRadius: 24, justifyContent: 'center', alignItems: 'center',
        backgroundColor: filled ? t.accent : t.soft, opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Text style={{ fontFamily: mono, fontSize: 16, color: filled ? t.onAccent : t.text }}>{label}</Text>
    </Pressable>
  );
}
