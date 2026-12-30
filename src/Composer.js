import { useState } from 'react';
import { Alert, Image, Modal, ScrollView, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { deleteEntry, saveEntry } from './db';
import { dayKey } from './dates';
import { Doodle, DrawPad } from './Drawing';
import { takePhoto } from './camera';
import { mono, useTheme } from './theme';
import { Pill } from './ui';

// `entry` is set when editing; `firstPhoto` is the shot taken by the + button.
export default function Composer({ entry, firstPhoto, onClose }) {
  const t = useTheme();
  const size = Math.min(useWindowDimensions().width - 40, 420);
  const [photo, setPhoto] = useState(entry?.photo ?? firstPhoto ?? null);
  const [text, setText] = useState(entry?.text ?? '');
  const [drawing, setDrawing] = useState(entry?.drawing ?? []);
  const [drawingOpen, setDrawingOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const empty = !photo && !text.trim() && !drawing.length;
  const dirty = entry
    ? photo !== entry.photo || text !== entry.text || drawing !== entry.drawing
    : !empty;

  const close = () => {
    if (drawingOpen) return setDrawingOpen(false);
    if (!dirty) return onClose();
    Alert.alert('Discard changes?', undefined, [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: onClose },
    ]);
  };

  const save = async () => {
    setBusy(true);
    try {
      await saveEntry({ day: entry?.day ?? dayKey(), text: text.trim(), photo, drawing }, entry);
      onClose();
    } catch (e) {
      setBusy(false);
      Alert.alert("Couldn't save", String(e.message || e));
    }
  };

  const remove = () =>
    Alert.alert('Delete this entry?', "This can't be undone.", [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteEntry(entry); onClose(); } },
    ]);

  return (
    <Modal visible animationType="slide" onRequestClose={close}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 }}>
            <Pill label={drawingOpen ? 'Back' : 'Close'} onPress={close} />
            {drawingOpen
              ? <Pill label="Done" filled onPress={() => setDrawingOpen(false)} />
              : <Pill label="Save" filled disabled={empty || busy} onPress={save} />}
          </View>
          {drawingOpen ? (
            <DrawPad strokes={drawing} onChange={setDrawing} size={size} />
          ) : (
            <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
              contentContainerStyle={{ padding: 20, gap: 16, alignItems: 'center' }}>
              {photo && (
                <Image source={{ uri: photo }} accessibilityLabel="Your photo"
                  style={{ width: size, height: size, borderRadius: 28 }} />
              )}
              {!!drawing.length && (
                <View style={{ backgroundColor: t.card, borderRadius: 28, overflow: 'hidden' }}>
                  <Doodle strokes={drawing} size={size} />
                </View>
              )}
              <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                <Pill label={photo ? 'Retake' : 'Camera'} onPress={() => takePhoto().then((u) => u && setPhoto(u))} />
                <Pill label={drawing.length ? 'Edit drawing' : 'Draw'} onPress={() => setDrawingOpen(true)} />
                {photo && <Pill label="Remove photo" onPress={() => setPhoto(null)} />}
              </View>
              <TextInput value={text} onChangeText={setText} multiline placeholder="What's happening?"
                placeholderTextColor={t.dim} accessibilityLabel="Entry text"
                style={{ alignSelf: 'stretch', minHeight: 120, textAlign: 'center', textAlignVertical: 'top',
                  fontFamily: mono, fontSize: 18, lineHeight: 26, color: t.text }} />
              {entry && <Pill label="Delete entry" onPress={remove} />}
            </ScrollView>
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}
