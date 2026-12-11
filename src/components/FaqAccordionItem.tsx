import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from 'react-native-reanimated';

const GREEN = '#208e63';

export function FaqAccordionItem({
  question,
  expanded,
  onToggle,
  answer,
  onLayout,
}: {
  question: string;
  expanded: boolean;
  onToggle: () => void;
  answer: ReactNode;
  onLayout?: (event: LayoutChangeEvent) => void;
}) {
  return (
    <Animated.View layout={LinearTransition.duration(240)} onLayout={onLayout} style={[s.item, expanded && s.itemOpen]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={[s.header, expanded && s.headerOpen]}
      >
        <Text style={[s.question, expanded && s.questionOpen]}>{question}</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={expanded ? GREEN : '#667085'} />
      </Pressable>
      {expanded && <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOutUp.duration(180)} style={s.answer}>{answer}</Animated.View>}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  item: { borderWidth: 1, borderColor: '#eaece9', borderRadius: 14, overflow: 'hidden', backgroundColor: '#fff' },
  itemOpen: { borderColor: GREEN },
  header: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15, paddingHorizontal: 16 },
  headerOpen: { backgroundColor: 'rgba(32,142,99,0.12)' },
  question: { flex: 1, fontSize: 15, lineHeight: 22, fontFamily: 'Lexend_600SemiBold', color: '#16201c' },
  questionOpen: { color: GREEN },
  answer: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 16 },
});
