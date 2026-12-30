import { useEffect, useState } from 'react';
import { AppState, BackHandler, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Calendar from './src/Calendar';
import Composer from './src/Composer';
import EntryCard from './src/EntryCard';
import { recoverPhoto, takePhoto } from './src/camera';
import { dayKey, fromKey } from './src/dates';
import { allEntries } from './src/db';
import { mono, useTheme } from './src/theme';
import { Pill } from './src/ui';

export default function App() {
  const t = useTheme();
  const cardWidth = useWindowDimensions().width - 40;
  const [entries, setEntries] = useState(allEntries);
  const [view, setView] = useState('today'); // 'today' | 'calendar' | a past day key
  const [composer, setComposer] = useState(null); // { entry } or { firstPhoto }
  const [today, setToday] = useState(dayKey);

  useEffect(() => {
    recoverPhoto().then((firstPhoto) => firstPhoto && setComposer({ firstPhoto })).catch(() => {});
    // Roll over to the new day when the app comes back after midnight.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setToday(dayKey()));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (view === 'today') return false;
      setView(view === 'calendar' ? 'today' : 'calendar');
      return true;
    });
    return () => sub.remove();
  }, [view]);

  const byDay = {};
  for (const e of entries) (byDay[e.day] ??= []).push(e);

  const isDay = view !== 'today' && view !== 'calendar';
  const day = isDay ? view : today;
  const list = [...(byDay[day] ?? [])].reverse();
  const title = view === 'today' ? 'Today' : view === 'calendar' ? 'Calendar'
    : fromKey(day).toLocaleDateString([], { day: 'numeric', month: 'long' });

  // Camera first; backing out of it still opens the composer to draw or write.
  const add = async () => setComposer({ firstPhoto: await takePhoto() });
  const closeComposer = () => {
    setComposer(null);
    setEntries(allEntries());
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
        <Text accessibilityRole="header" style={{ fontSize: 34, fontWeight: '700', color: t.text, padding: 20 }}>{title}</Text>
        <ScrollView key={view} contentContainerStyle={{ paddingBottom: 32 }}>
          {view === 'calendar' ? (
            <Calendar byDay={byDay} onDay={(k) => setView(k === today ? 'today' : k)} />
          ) : (
            <View style={{ paddingHorizontal: 20, gap: 20 }}>
              {list.map((entry) => (
                <EntryCard key={entry.id} entry={entry} width={cardWidth} onPress={() => setComposer({ entry })} />
              ))}
              {!list.length && (
                <Text style={{ fontFamily: mono, fontSize: 18, color: t.dim, textAlign: 'center', marginTop: 120 }}>
                  {isDay ? 'No entries on this day' : 'Nothing yet today'}
                </Text>
              )}
            </View>
          )}
        </ScrollView>
        <View style={{ alignItems: 'center', gap: 16, paddingVertical: 12 }}>
          {view === 'today' && <Pill label="+ Add" a11y="Add entry" filled onPress={add} />}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pill label="Today" filled={view === 'today'} onPress={() => setView('today')} />
            <Pill label="Calendar" filled={view !== 'today'} onPress={() => setView('calendar')} />
          </View>
        </View>
        {composer && <Composer {...composer} onClose={closeComposer} />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
