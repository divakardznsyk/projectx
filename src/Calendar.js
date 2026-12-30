import { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { fromKey, monthCells, monthsSince, yearDays } from './dates';
import Thumb from './Thumb';
import { monoBold, useTheme } from './theme';
import { Pill, Round } from './ui';

const COLUMNS = 13;

// Year: every day as a dot that turns into its doodle. Month: the same days, bigger.
export default function Calendar({ byDay, today, onDay, onClose }) {
  const t = useTheme();
  const width = useWindowDimensions().width - 24;
  const [mode, setMode] = useState('year');
  const thisYear = fromKey(today).getFullYear();
  const [year, setYear] = useState(thisYear);
  const oldest = Object.keys(byDay).sort()[0];
  const firstYear = oldest ? fromKey(oldest).getFullYear() : thisYear;

  const Day = ({ day, w, h, thumb }) => (
    <Pressable disabled={!byDay[day]} onPress={() => onDay(day)} accessibilityRole="button"
      accessible={!!byDay[day] || day === today}
      accessibilityLabel={`${fromKey(day).toDateString()}, ${byDay[day]?.length ?? 'no'} entries`}
      style={{ width: w, height: h, alignItems: 'center', justifyContent: 'center', borderRadius: 8,
        backgroundColor: day === today ? t.soft : 'transparent' }}>
      <Thumb entries={byDay[day]} size={thumb} />
    </Pressable>
  );

  const cell = Math.floor(width / COLUMNS);
  const big = Math.floor(width / 7);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 8 }}>
        <Round icon="close" label="Close calendar" onPress={onClose} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pill label="Year" filled={mode === 'year'} onPress={() => setMode('year')} />
          <Pill label="Month" filled={mode === 'month'} onPress={() => setMode('month')} />
        </View>
        <View style={{ width: 48 }} />
      </View>
      {mode === 'year' ? (
        <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 32, gap: 16 }}>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {Array.from({ length: thisYear - firstYear + 1 }, (_, i) => firstYear + i).map((y) => (
              <Pill key={y} label={String(y)} filled={y === year} onPress={() => setYear(y)} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: cell * COLUMNS }}>
            {yearDays(year).map((day) => <Day key={day} day={day} w={cell} h={cell - 6} thumb={cell - 2} />)}
          </View>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ alignItems: 'center', paddingTop: 16, paddingBottom: 32, gap: 32 }}>
          {monthsSince(oldest, fromKey(today)).map(([y, m]) => (
            <View key={`${y}-${m}`} style={{ width: big * 7 }}>
              <Text accessibilityRole="header" style={{ fontFamily: monoBold, fontSize: 16, color: t.accent, textAlign: 'center', marginBottom: 12 }}>
                {new Date(y, m).toLocaleDateString([], { month: 'long', year: 'numeric' })}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {monthCells(y, m).map((day, i) => day
                  ? <Day key={day} day={day} w={big} h={big} thumb={big - 8} />
                  : <View key={i} style={{ width: big, height: big }} />)}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
