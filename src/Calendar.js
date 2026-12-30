import { Image, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { dayKey, fromKey, monthCells, monthsSince } from './dates';
import { Doodle } from './Drawing';
import { mono, useTheme } from './theme';

function Thumb({ entries, size }) {
  const t = useTheme();
  const box = { width: size, height: size, borderRadius: 10 };
  const photo = entries.find((e) => e.photo);
  if (photo) return <Image source={{ uri: photo.photo }} style={box} />;
  const doodle = entries.find((e) => e.drawing.length);
  if (doodle) return <Doodle strokes={doodle.drawing} size={size} paper={t.bg} />;
  return <Text style={{ fontFamily: mono, fontSize: 18, color: t.accent }}>Aa</Text>;
}

export default function Calendar({ byDay, onDay }) {
  const t = useTheme();
  const cell = Math.floor((useWindowDimensions().width - 24) / 7);
  const today = dayKey();
  const oldest = Object.keys(byDay).sort()[0];

  return monthsSince(oldest).map(([y, m]) => (
    <View key={`${y}-${m}`} style={{ marginBottom: 32 }}>
      <Text accessibilityRole="header" style={{ fontFamily: mono, fontSize: 17, color: t.accent, textAlign: 'center', marginBottom: 12 }}>
        {new Date(y, m).toLocaleDateString([], { month: 'long', year: 'numeric' })}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: cell * 7, alignSelf: 'center' }}>
        {monthCells(y, m).map((key, i) => {
          if (!key) return <View key={i} style={{ width: cell, height: cell }} />;
          const entries = byDay[key];
          return (
            <Pressable key={key} disabled={!entries} onPress={() => onDay(key)}
              accessibilityRole="button"
              accessibilityLabel={`${fromKey(key).toDateString()}, ${entries ? `${entries.length} entries` : 'no entries'}`}
              style={{ width: cell, height: cell, alignItems: 'center', justifyContent: 'center',
                borderRadius: 14, backgroundColor: key === today ? t.soft : 'transparent' }}>
              {entries ? <Thumb entries={entries} size={cell - 8} />
                : <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: t.accent }} />}
            </Pressable>
          );
        })}
      </View>
    </View>
  ));
}
