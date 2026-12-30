import { Alert, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from './Icon';
import { mono, useTheme } from './theme';

export function Pill({ label, icon, onPress, filled, a11y, disabled }) {
  const t = useTheme();
  const color = filled ? t.onAccent : t.accent;
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y || label}
      accessibilityState={{ disabled: !!disabled, selected: !!filled }}
      style={({ pressed }) => ({
        flexDirection: 'row', gap: 8, minHeight: 48, paddingHorizontal: 20, borderRadius: 24,
        justifyContent: 'center', alignItems: 'center', backgroundColor: filled ? t.accent : t.soft,
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}>
      {icon && <Icon name={icon} color={color} size={20} />}
      {!!label && <Text style={{ fontFamily: mono, fontSize: 15, color }}>{label}</Text>}
    </Pressable>
  );
}

export function Round({ icon, label, onPress, filled, disabled, selected, size = 48 }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, selected: !!selected }}
      style={({ pressed }) => ({
        width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center',
        backgroundColor: filled ? t.accent : t.soft, opacity: disabled ? 0.35 : pressed ? 0.7 : 1,
      })}>
      <Icon name={icon} color={filled ? t.onAccent : t.accent} size={size * 0.5} />
    </Pressable>
  );
}

// Bottom sheet with a grab handle, used for everything that edits.
export function Sheet({ onClose, children, full }) {
  const t = useTheme();
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <SafeAreaProvider>
        <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: t.scrim, justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1, minHeight: 24 }} onPress={onClose} accessibilityLabel="Close" />
          <SafeAreaView edges={['bottom']} style={{ backgroundColor: t.bg, borderTopLeftRadius: 40, borderTopRightRadius: 40,
            ...(full ? { flex: 30 } : null) }}>
            <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: t.soft, marginTop: 12 }} />
            {children}
          </SafeAreaView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

export const confirmDelete = (title, onDelete) =>
  Alert.alert(title, "This can't be undone.", [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onDelete },
  ]);
