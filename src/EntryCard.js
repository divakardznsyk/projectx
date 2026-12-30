import { Image, Pressable, Text, View } from 'react-native';
import { Doodle } from './Drawing';
import { mono, tilt, useTheme } from './theme';

// Entries sit straight on the paper: photo as a print, drawing in ink, words below.
export default function EntryCard({ entry, onPress, width }) {
  const t = useTheme();
  const time = new Date(entry.created).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const print = width - 24;
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      accessibilityLabel={`Entry at ${time}. ${entry.photo ? 'Photo. ' : ''}${entry.drawing.length ? 'Drawing. ' : ''}${entry.text}`}
      accessibilityHint="Opens it to edit or delete"
      style={({ pressed }) => ({ alignItems: 'center', gap: 12, opacity: pressed ? 0.7 : 1 })}>
      {entry.photo && (
        <View style={{ backgroundColor: t.card, padding: 8, borderRadius: 32, elevation: 3, transform: [{ rotate: `${tilt(entry.id)}deg` }] }}>
          <Image source={{ uri: entry.photo }} style={{ width: print - 16, height: print - 16, borderRadius: 24 }} />
        </View>
      )}
      {!!entry.drawing.length && <Doodle strokes={entry.drawing} size={entry.photo ? width * 0.6 : width * 0.85} />}
      {!!entry.text && (
        <Text style={{ fontFamily: mono, fontSize: 17, lineHeight: 26, color: t.text, textAlign: 'center', paddingHorizontal: 16 }}>
          {entry.text}
        </Text>
      )}
      <Text style={{ fontFamily: mono, fontSize: 13, color: t.dim }}>{time}</Text>
    </Pressable>
  );
}
