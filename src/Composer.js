import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { deleteEntry, saveEntry } from './db';
import { dayKey, fromKey } from './dates';
import { Doodle, DrawPad } from './Drawing';
import { takePhoto } from './camera';
import Icon from './Icon';
import { mono, monoBold, useTheme } from './theme';
import { confirmDelete, Pill, Round, Sheet } from './ui';

// `entry` is set when editing; `firstPhoto` is the shot taken by the + button.
export default function Composer({ entry, firstPhoto, onClose }) {
  const t = useTheme();
  const size = Math.min(useWindowDimensions().width - 48, 400);
  const [photo, setPhoto] = useState(entry?.photo ?? firstPhoto ?? null);
  const [text, setText] = useState(entry?.text ?? '');
  const [drawing, setDrawing] = useState(entry?.drawing ?? []);
  const [drawingOpen, setDrawingOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const empty = !photo && !text.trim() && !drawing.length;
  const dirty = entry ? photo !== entry.photo || text !== entry.text || drawing !== entry.drawing : !empty;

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

  const date = (entry ? fromKey(entry.day) : new Date()).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <Sheet onClose={close} full>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 12 }}>
        {drawingOpen ? <View /> : <Round icon="close" label="Close" onPress={close} />}
        <Round icon="check" filled label={drawingOpen ? 'Done drawing' : 'Save'} disabled={!drawingOpen && (empty || busy)}
          onPress={drawingOpen ? () => setDrawingOpen(false) : save} />
      </View>
      <ScrollView scrollEnabled={!drawingOpen} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24, gap: 16, alignItems: 'center' }}>
        {drawingOpen ? (
          <>
            <Text style={{ fontFamily: monoBold, fontSize: 18, color: t.accent, textAlign: 'center', maxWidth: 200 }}>
              What's happening?
            </Text>
            <DrawPad strokes={drawing} onChange={setDrawing} size={size} />
          </>
        ) : (
          <>
            {photo && <Image source={{ uri: photo }} accessibilityLabel="Your photo" style={{ width: size, height: size, borderRadius: 32 }} />}
            {!!drawing.length && <Doodle strokes={drawing} size={photo ? size * 0.7 : size} />}
            {!photo && !drawing.length && (
              <Pressable onPress={() => setDrawingOpen(true)} accessibilityRole="button" accessibilityLabel="Draw"
                style={{ width: size, height: size * 0.7, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <Icon name="flower" color={t.accent} size={128} width={0.7} />
                <Text style={{ fontFamily: mono, fontSize: 14, color: t.dim }}>tap to doodle</Text>
              </Pressable>
            )}
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Pill icon="camera" label={photo ? 'Retake' : 'Photo'} onPress={() => takePhoto().then((u) => u && setPhoto(u))} />
              <Pill icon="pencil" label={drawing.length ? 'Edit drawing' : 'Draw'} onPress={() => setDrawingOpen(true)} />
              {photo && <Pill icon="close" label="Photo" a11y="Remove photo" onPress={() => setPhoto(null)} />}
            </View>
            <Text style={{ fontFamily: mono, fontSize: 13, color: t.dim }}>{date}</Text>
            <TextInput value={text} onChangeText={setText} multiline placeholder="write a little something"
              placeholderTextColor={t.dim} accessibilityLabel="Entry text"
              style={{ alignSelf: 'stretch', minHeight: 96, textAlign: 'center', textAlignVertical: 'top',
                fontFamily: mono, fontSize: 17, lineHeight: 26, color: t.text }} />
            {entry && (
              <Pill icon="trash" label="Delete" a11y="Delete entry"
                onPress={() => confirmDelete('Delete this entry?', () => { deleteEntry(entry); onClose(); })} />
            )}
          </>
        )}
      </ScrollView>
    </Sheet>
  );
}
