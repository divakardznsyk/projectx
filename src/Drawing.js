import { useRef, useState } from 'react';
import { PanResponder, Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { inkNames, useTheme } from './theme';
import { Pill } from './ui';

// A stroke is { c: ink index, or -1 for eraser, p: [x, y, x, y...] } on a 1000x1000 page.
const toPath = (p) => {
  let d = `M${p[0]} ${p[1]} L${p[0] + 0.1} ${p[1]}`;
  for (let i = 2; i < p.length; i += 2) d += ` L${p[i]} ${p[i + 1]}`;
  return d;
};

export function Doodle({ strokes, size, paper }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 1000 1000">
      {strokes.map((s, i) => (
        <Path key={i} d={toPath(s.p)} fill="none" strokeLinecap="round" strokeLinejoin="round"
          stroke={s.c < 0 ? paper || t.card : t.inks[s.c]} strokeWidth={s.c < 0 ? 70 : 16} />
      ))}
    </Svg>
  );
}

export function DrawPad({ strokes, onChange, size }) {
  const t = useTheme();
  const [ink, setInk] = useState(2);
  // The responder is created once, so it reads current values through a ref.
  const live = useRef();
  live.current = { strokes, onChange, size, ink };

  const [pan] = useState(() => {
    const point = (e) => {
      const k = 1000 / live.current.size;
      return [Math.round(e.nativeEvent.locationX * k), Math.round(e.nativeEvent.locationY * k)];
    };
    let base = [];
    let stroke;
    const push = () => live.current.onChange([...base, stroke]);
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        base = live.current.strokes;
        stroke = { c: live.current.ink, p: point(e) };
        push();
      },
      onPanResponderMove: (e) => {
        stroke = { c: stroke.c, p: [...stroke.p, ...point(e)] };
        push();
      },
    });
  });

  return (
    <View style={{ alignItems: 'center', gap: 16 }}>
      <View {...pan.panHandlers} accessible accessibilityLabel="Drawing area"
        style={{ width: size, height: size, backgroundColor: t.card, borderRadius: 28, overflow: 'hidden' }}>
        <View pointerEvents="none"><Doodle strokes={strokes} size={size} /></View>
      </View>
      <View style={{ flexDirection: 'row', backgroundColor: t.soft, borderRadius: 32, padding: 6 }}>
        {t.inks.map((color, i) => (
          <Pressable key={color} onPress={() => setInk(i)} accessibilityRole="button"
            accessibilityLabel={`${inkNames[i]} pen`} accessibilityState={{ selected: ink === i }}
            style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
              backgroundColor: ink === i ? t.card : 'transparent' }}>
            <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: color }} />
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Pill label="Eraser" filled={ink === -1} onPress={() => setInk(ink === -1 ? 2 : -1)} />
        <Pill label="Undo" disabled={!strokes.length} onPress={() => onChange(strokes.slice(0, -1))} />
      </View>
    </View>
  );
}
