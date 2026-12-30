import { useRef } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { fromKey, lastDays } from './dates';
import EntryCard from './EntryCard';
import Icon from './Icon';
import Thumb from './Thumb';
import { mono, monoBold, useTheme } from './theme';
import { Round } from './ui';

export default function Today({ byDay, day, today, onDay, onEntry, onCalendar }) {
  const t = useTheme();
  const width = useWindowDimensions().width - 48;
  const strip = useRef(null);
  const list = [...(byDay[day] ?? [])].reverse();
  const title = day === today ? 'Today'
    : fromKey(day).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 8 }}>
        <View style={{ width: 48 }} />
        <Text accessibilityRole="header" style={{ flex: 1, textAlign: 'center', fontFamily: monoBold, fontSize: 18, color: t.accent }}>{title}</Text>
        <Round icon="grid" label="Calendar" onPress={onCalendar} />
      </View>
      <View>
        <ScrollView ref={strip} horizontal showsHorizontalScrollIndicator={false}
          onContentSizeChange={() => strip.current?.scrollToEnd({ animated: false })}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 4, paddingVertical: 8 }}>
          {lastDays(14, fromKey(today)).map((key) => (
            <Pressable key={key} onPress={() => onDay(key)} accessibilityRole="button"
              accessibilityState={{ selected: key === day }}
              accessibilityLabel={`${fromKey(key).toDateString()}, ${byDay[key]?.length ?? 'no'} entries`}
              style={{ width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
                backgroundColor: key === day ? t.soft : 'transparent' }}>
              <Thumb entries={byDay[key]} size={42} />
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <ScrollView key={day} contentContainerStyle={{ padding: 24, paddingBottom: 104, gap: 40 }}>
        {list.map((entry) => <EntryCard key={entry.id} entry={entry} width={width} onPress={() => onEntry(entry)} />)}
        {!list.length && (
          <View style={{ alignItems: 'center', gap: 16, marginTop: 88 }}>
            <Icon name="flower" color={t.accent} size={128} width={0.7} />
            <Text style={{ fontFamily: mono, fontSize: 16, color: t.dim }}>
              {day === today ? 'Nothing yet today' : 'Nothing on this day'}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
