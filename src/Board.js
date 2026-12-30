import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { pickPicture } from './camera';
import * as db from './db';
import Icon from './Icon';
import { mono, monoBold, tilt, useTheme } from './theme';
import { confirmDelete, Pill, Sheet } from './ui';

export default function Board() {
  const t = useTheme();
  const col = (useWindowDimensions().width - 48 - 16) / 2;
  const [goals, setGoals] = useState(db.allGoals);
  const [words, setWords] = useState(db.allAffirmations);
  // { goal } or { affirmation }, where an affirmation without an id is new.
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');

  const refresh = () => {
    setGoals(db.allGoals());
    setWords(db.allAffirmations());
    setEditing(null);
  };
  const open = (item, text) => {
    setDraft(text);
    setEditing(item);
  };
  const addPicture = async () => {
    const uri = await pickPicture();
    if (!uri) return;
    try {
      await db.addGoal(uri);
      refresh();
    } catch (e) {
      Alert.alert("Couldn't save the picture", String(e.message || e));
    }
  };
  const save = () => {
    const text = draft.trim();
    if (editing.goal) db.setCaption(editing.goal.id, text);
    else if (text) db.saveAffirmation(text, editing.affirmation.id);
    refresh();
  };
  const remove = () =>
    confirmDelete(editing.goal ? 'Delete this picture?' : 'Delete this affirmation?', () => {
      if (editing.goal) db.deleteGoal(editing.goal);
      else db.deleteAffirmation(editing.affirmation.id);
      refresh();
    });

  const heading = { fontFamily: monoBold, fontSize: 18, color: t.accent, textAlign: 'center' };
  const hint = { fontFamily: mono, fontSize: 16, color: t.dim, textAlign: 'center' };

  return (
    <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48, gap: 24 }}>
      <Text accessibilityRole="header" style={heading}>Board</Text>
      {goals.length ? (
        <View style={{ flexDirection: 'row', gap: 16 }}>
          {[0, 1].map((side) => (
            <View key={side} style={{ width: col, gap: 16, paddingTop: side * 32 }}>
              {goals.filter((_, i) => i % 2 === side).map((g) => (
                <Pressable key={g.id} onPress={() => open({ goal: g }, g.caption)} accessibilityRole="button"
                  accessibilityLabel={g.caption || 'Goal picture'} accessibilityHint="Opens it to edit or delete"
                  style={{ backgroundColor: t.card, padding: 8, borderRadius: 24, elevation: 3, transform: [{ rotate: `${tilt(g.id)}deg` }] }}>
                  <Image source={{ uri: g.photo }} style={{ width: col - 16, height: (col - 16) * 1.25, borderRadius: 16 }} />
                  {!!g.caption && <Text style={{ fontFamily: mono, fontSize: 14, color: t.text, textAlign: 'center', paddingTop: 8 }}>{g.caption}</Text>}
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      ) : (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
          <Icon name="board" color={t.accent} size={112} width={0.8} />
          <Text style={hint}>Pin what you're working toward</Text>
        </View>
      )}
      <View style={{ alignItems: 'center' }}><Pill icon="plus" label="Add picture" onPress={addPicture} /></View>

      <Text accessibilityRole="header" style={[heading, { marginTop: 24 }]}>Affirmations</Text>
      {words.map((w) => (
        <Pressable key={w.id} onPress={() => open({ affirmation: w }, w.text)} accessibilityRole="button" accessibilityHint="Opens it to edit or delete"
          style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text style={{ fontFamily: mono, fontSize: 20, lineHeight: 30, color: t.text, textAlign: 'center' }}>{w.text}</Text>
        </Pressable>
      ))}
      {!words.length && <Text style={hint}>Write a line you want to hear each morning</Text>}
      <View style={{ alignItems: 'center' }}><Pill icon="plus" label="Add affirmation" onPress={() => open({ affirmation: {} }, '')} /></View>

      {editing && (
        <Sheet onClose={() => setEditing(null)}>
          <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 24, gap: 16 }}>
            {editing.goal && <Image source={{ uri: editing.goal.photo }} style={{ width: 160, height: 200, borderRadius: 24, alignSelf: 'center' }} />}
            <TextInput value={draft} onChangeText={setDraft} autoFocus={!editing.goal} multiline
              placeholder={editing.goal ? 'caption (optional)' : 'I am…'} placeholderTextColor={t.dim}
              accessibilityLabel={editing.goal ? 'Caption' : 'Affirmation'}
              style={{ fontFamily: mono, fontSize: 20, color: t.text, textAlign: 'center', minHeight: 64 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
              {(editing.goal || editing.affirmation.id) && <Pill icon="trash" label="Delete" onPress={remove} />}
              <Pill icon="check" label="Save" filled disabled={!editing.goal && !draft.trim()} onPress={save} />
            </View>
          </ScrollView>
        </Sheet>
      )}
    </ScrollView>
  );
}
