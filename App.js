import { useEffect, useState } from 'react';
import { AppState, BackHandler, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { DMMono_400Regular, DMMono_500Medium } from '@expo-google-fonts/dm-mono';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Affirmation from './src/Affirmation';
import Board from './src/Board';
import Calendar from './src/Calendar';
import Composer from './src/Composer';
import Icon from './src/Icon';
import Today from './src/Today';
import { recoverPhoto, takePhoto } from './src/camera';
import { dayKey } from './src/dates';
import { allAffirmations, allEntries, allGoals, firstOpenOf } from './src/db';
import { mono, useTheme } from './src/theme';
import { Round } from './src/ui';

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// The first open of a day gets one affirmation, if there are any.
// Milestone 2: skip this when the app is opened from a notification.
function morningCard(day) {
  if (!firstOpenOf(day)) return null;
  const words = allAffirmations();
  if (!words.length) return null;
  return { text: pick(words).text, photo: pick(allGoals())?.photo };
}

export default function App() {
  const t = useTheme();
  const [fontsLoaded, fontError] = useFonts({ DMMono_400Regular, DMMono_500Medium });
  const [entries, setEntries] = useState(allEntries);
  const [today, setToday] = useState(dayKey);
  const [day, setDay] = useState(dayKey);
  const [tab, setTab] = useState('today'); // 'today' | 'calendar' | 'board'
  const [composer, setComposer] = useState(null); // { entry } or { firstPhoto }
  const [card, setCard] = useState(() => morningCard(dayKey()));

  useEffect(() => {
    recoverPhoto().then((firstPhoto) => firstPhoto && setComposer({ firstPhoto })).catch(() => {});
    // Roll over to the new day when the app comes back after midnight.
    let last = dayKey();
    const sub = AppState.addEventListener('change', (s) => {
      const now = dayKey();
      if (s !== 'active' || now === last) return;
      last = now;
      setToday(now);
      setDay(now);
      setCard(morningCard(now));
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab === 'today' && day === today) return false;
      setTab('today');
      setDay(today);
      return true;
    });
    return () => sub.remove();
  }, [tab, day, today]);

  if (!fontsLoaded && !fontError) return null;

  const byDay = {};
  for (const e of entries) (byDay[e.day] ??= []).push(e);

  // Camera first; backing out of it still opens the composer to draw or write.
  const add = async () => {
    setDay(today);
    setComposer({ firstPhoto: await takePhoto() });
  };

  const tabButton = (id, icon, label) => {
    const on = tab === id;
    return (
      <Pressable onPress={() => { setTab(id); setDay(today); }} accessibilityRole="tab" accessibilityState={{ selected: on }}
        style={{ width: 88, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
          backgroundColor: on ? t.accent : 'transparent' }}>
        <Icon name={icon} color={on ? t.onAccent : t.accent} size={28} />
        <Text style={{ fontFamily: mono, fontSize: 12, color: on ? t.onAccent : t.accent }}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
        <View style={{ flex: 1 }}>
          {tab === 'today' && (
            <>
              <Today byDay={byDay} day={day} today={today} onDay={setDay}
                onEntry={(entry) => setComposer({ entry })} onCalendar={() => setTab('calendar')} />
              <View style={{ position: 'absolute', right: 24, bottom: 16 }}>
                <Round icon="plus" label="Add entry" filled size={64} onPress={add} />
              </View>
            </>
          )}
          {tab === 'calendar' && (
            <Calendar byDay={byDay} today={today} onClose={() => setTab('today')}
              onDay={(k) => { setDay(k); setTab('today'); }} />
          )}
          {tab === 'board' && <Board />}
        </View>
        {tab !== 'calendar' && (
          <View style={{ flexDirection: 'row', alignSelf: 'center', gap: 4, padding: 6, marginVertical: 8, borderRadius: 22, backgroundColor: t.soft }}>
            {tabButton('today', 'flower', 'Today')}
            {tabButton('board', 'board', 'Board')}
          </View>
        )}
        {composer && <Composer {...composer} onClose={() => { setComposer(null); setEntries(allEntries()); }} />}
        {card && <Affirmation {...card} onDone={() => setCard(null)} />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
