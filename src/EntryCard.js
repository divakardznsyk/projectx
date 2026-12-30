import { Image, Pressable, Text, View } from 'react-native';
import { Doodle } from './Drawing';
import { mono, useTheme } from './theme';

export default function EntryCard({ entry, onPress, width }) {
  const t = useTheme();
  const time = new Date(entry.created).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      accessibilityLabel={`Entry at ${time}. ${entry.photo ? 'Photo. ' : ''}${entry.drawing.length ? 'Drawing. ' : ''}${entry.text}`}
      accessibilityHint="Opens it to edit or delete"
      style={({ pressed }) => ({ backgroundColor: t.card, borderRadius: 28, overflow: 'hidden', opacity: pressed ? 0.8 : 1 })}>
      {entry.photo && <Image source={{ uri: entry.photo }} style={{ width, height: width }} />}
      {!!entry.drawing.length && <Doodle strokes={entry.drawing} size={width} />}
      <View style={{ padding: 16, gap: 8 }}>
        {!!entry.text && (
          <Text style={{ fontFamily: mono, fontSize: 17, lineHeight: 25, color: t.text, textAlign: 'center' }}>{entry.text}</Text>
        )}
        <Text style={{ fontFamily: mono, fontSize: 14, color: t.dim, textAlign: 'center' }}>{time}</Text>
      </View>
    </Pressable>
  );
}
