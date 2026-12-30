import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import { mono, monoBold, useTheme } from './theme';

export default function Affirmation({ text, photo, onDone }) {
  const t = useTheme();
  const color = photo ? '#FFFFFF' : t.accent;
  return (
    <Modal visible animationType="fade" onRequestClose={onDone} statusBarTranslucent navigationBarTranslucent>
      <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel={`${text}. Tap to continue`}
        style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        {photo && (
          <>
            <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,8,24,0.55)' }]} />
          </>
        )}
        {!photo && <Icon name="flower" color={color} size={160} width={0.6} />}
        <Text style={{ fontFamily: monoBold, fontSize: 30, lineHeight: 42, color, textAlign: 'center', marginTop: 24 }}>{text}</Text>
        <Text style={{ position: 'absolute', bottom: 56, fontFamily: mono, fontSize: 14, color }}>tap to continue</Text>
      </Pressable>
    </Modal>
  );
}
