import { Image, Text, View } from 'react-native';
import { Doodle } from './Drawing';
import { monoBold, useTheme } from './theme';

// What a day looks like when it is small: its photo, else its drawing, else "Aa", else a dot.
export default function Thumb({ entries, size }) {
  const t = useTheme();
  if (!entries) return <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: t.accent }} />;
  const photo = entries.find((e) => e.photo);
  if (photo) return <Image source={{ uri: photo.photo }} style={{ width: size, height: size, borderRadius: size / 4 }} />;
  const doodle = entries.find((e) => e.drawing.length);
  if (doodle) return <Doodle strokes={doodle.drawing} size={size} />;
  return <Text style={{ fontFamily: monoBold, fontSize: size * 0.55, color: t.accent }}>Aa</Text>;
}
