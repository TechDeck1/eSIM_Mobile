import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Keyboard,
  Linking,
  useWindowDimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { HtmlContent } from '@/components/HtmlContent';
import { faqs } from '../../state/faqs';

type Faq = { id: number; heading: string; description: string };

const theme = { ground: '#ffffff', text: '#16201c', textSecondary: '#667085' };
const GREEN = '#208e63';
const BORDER = 'rgba(128,128,128,0.25)';
const BANNER_BG = 'rgba(32,142,99,0.12)';
const BP_MD = 768;

export default function FaqScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { width } = useWindowDimensions();
  const isWide = width >= BP_MD;

  const allFaqs: Faq[] = faqs;
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const sectionY = useRef(0);
  const listY = useRef(0);
  const searchHeight = useRef(0);
  const itemY = useRef<Record<number, number>>({});
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const term = search.trim().toLowerCase();
  const results = useMemo(
    () => (term ? allFaqs.filter((f) => f.heading.toLowerCase().includes(term)) : []),
    [allFaqs, term],
  );

  /** Scroll a question to just below the sticky search bar. Only touches refs. */
  const scrollToItem = useCallback((faqId: number, delay: number) => {
    clearTimeout(scrollTimer.current);
    // Wait for the layout to settle (results close, answers open and shut)
    scrollTimer.current = setTimeout(() => {
      const y = itemY.current[faqId];
      if (y === undefined) return;
      const target = sectionY.current + listY.current + y - searchHeight.current - 8;
      scrollRef.current?.scrollTo({ y: Math.max(0, target), animated: true });
    }, delay);
  }, []);

  /** Used when a search result is tapped. */
  const openAndScroll = (faqId: number) => {
    Keyboard.dismiss();
    setSearch('');
    setExpandedId(faqId);
    scrollToItem(faqId, 250);
  };

  // Deep link, same as the web's ?id=3
  const linkedId = id && allFaqs.some((f) => f.id === Number(id)) ? Number(id) : null;

  // Open the linked question while rendering, when the link changes (no effect needed)
  const [handledId, setHandledId] = useState<number | null>(null);
  if (linkedId !== handledId) {
    setHandledId(linkedId);
    if (linkedId !== null) {
      setSearch('');
      setExpandedId(linkedId);
    }
  }

  // Scrolling is a side effect, so it stays in an effect
  useEffect(() => {
    if (linkedId !== null) scrollToItem(linkedId, 500);
  }, [linkedId, scrollToItem]);

  useEffect(() => () => clearTimeout(scrollTimer.current), []);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.ground }]} edges={['top', 'left', 'right']}>
      <NavBar onSignin={() => router.push('/(auth)/login')} />
      <ScrollView
        ref={scrollRef}
        // Child index 1 (the search bar) stays pinned while scrolling
        stickyHeaderIndices={[1]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* 0: banner and breadcrumb */}
        <View style={[styles.banner, isWide && styles.bannerWide]}>
          <Text style={[styles.title, isWide && styles.titleWide, { color: theme.text }]} accessibilityRole="header">
            FAQs
          </Text>
          <View style={styles.breadcrumb}>
            <Pressable onPress={() => router.push('/')} accessibilityRole="link" hitSlop={12}>
              <Text style={styles.crumbLink}>Home</Text>
            </Pressable>
            <Ionicons name="chevron-forward" size={13} color={theme.textSecondary} />
            <Text style={[styles.crumbCurrent, { color: theme.textSecondary }]}>FAQs</Text>
          </View>
        </View>

        {/* 1: sticky search */}
        <View style={[styles.searchSticky, { backgroundColor: theme.ground }]}>
          <View style={styles.searchContainer}>
            <View
              style={styles.searchBox}
              onLayout={(e) => {
                // input height plus the wrapper's vertical padding
                searchHeight.current = e.nativeEvent.layout.height + 24;
              }}
            >
              <Ionicons name="search-outline" size={19} color={theme.textSecondary} />
              <TextInput
                style={[styles.searchInput, { color: theme.text }]}
                placeholder="Search the knowledge base..."
                placeholderTextColor={theme.textSecondary}
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
              />
              {search.length > 0 && (
                <Pressable onPress={() => setSearch('')} hitSlop={12} accessibilityLabel="Clear search">
                  <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
                </Pressable>
              )}
            </View>

            {/* Results sit inside the header so they stay tappable on Android */}
            {term.length > 0 && (
              <ScrollView style={styles.results} nestedScrollEnabled keyboardShouldPersistTaps="handled">
                {results.length > 0 ? (
                  results.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => openAndScroll(item.id)}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.resultRow, pressed && styles.resultPressed]}
                    >
                      <Text style={[styles.resultText, { color: theme.text }]}>{item.heading}</Text>
                    </Pressable>
                  ))
                ) : (
                  <Text style={[styles.noResults, { color: theme.textSecondary }]}>No matching results found</Text>
                )}
              </ScrollView>
            )}
          </View>
        </View>

        {/* 2: accordion */}
        <View
          style={[styles.section, isWide && styles.sectionWide]}
          onLayout={(e) => {
            sectionY.current = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.sectionLabel}>FAQ</Text>
          <Text style={[styles.sectionHeading, isWide && styles.sectionHeadingWide, { color: theme.text }]}>
            Frequently Asked Questions
          </Text>

          <View
            style={styles.faqBox}
            onLayout={(e) => {
              listY.current = e.nativeEvent.layout.y;
            }}
          >
            {allFaqs.map((item) => {
              const open = expandedId === item.id;
              return (
                <View
                  key={item.id}
                  style={[styles.item, open && styles.itemOpen]}
                  onLayout={(e) => {
                    itemY.current[item.id] = e.nativeEvent.layout.y;
                  }}
                >
                  <Pressable
                    onPress={() => setExpandedId(open ? null : item.id)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: open }}
                    style={[styles.header, open && styles.headerOpen]}
                  >
                    <Text style={[styles.question, { color: open ? GREEN : theme.text }]}>{item.heading}</Text>
                    <Ionicons
                      name={open ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={open ? GREEN : theme.textSecondary}
                    />
                  </Pressable>

                  {open && (
                    <View style={styles.body}>
                      <HtmlContent
                        html={item.description}
                        color={theme.textSecondary}
                        strongColor={theme.text}
                        linkColor={GREEN}
                        onLinkPress={(url) => {
                          Linking.openURL(url).catch(() => {});
                        }}
                      />
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  banner: { alignItems: 'center', backgroundColor: BANNER_BG, paddingVertical: 32, paddingHorizontal: 20 },
  bannerWide: { paddingVertical: 56 },
  title: { fontSize: 28, fontFamily: 'Lexend_600SemiBold' },
  titleWide: { fontSize: 42 },
  breadcrumb: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  crumbLink: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: GREEN },
  crumbCurrent: { fontSize: 14, fontFamily: 'Lexend_500Medium' },

  searchSticky: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: BORDER },
  searchContainer: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 24,
  },
  searchInput: { flex: 1, height: '100%', padding: 0, fontSize: 14, fontFamily: 'Lexend_500Medium' },
  results: { maxHeight: 240, marginTop: 8, borderWidth: 1, borderColor: BORDER, borderRadius: 12 },
  resultRow: { paddingVertical: 12, paddingHorizontal: 16 },
  resultPressed: { backgroundColor: BANNER_BG },
  resultText: { fontSize: 14, lineHeight: 20, fontFamily: 'Lexend_500Medium' },
  noResults: { padding: 16, fontSize: 14, fontFamily: 'Lexend_500Medium' },

  section: { width: '100%', alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 32 },
  sectionWide: { maxWidth: 900, paddingVertical: 56 },
  sectionLabel: {
    textAlign: 'center',
    fontSize: 13,
    letterSpacing: 1.5,
    fontFamily: 'Lexend_600SemiBold',
    color: GREEN,
    marginBottom: 8,
  },
  sectionHeading: { textAlign: 'center', fontSize: 22, lineHeight: 30, fontFamily: 'Lexend_600SemiBold' },
  sectionHeadingWide: { fontSize: 30, lineHeight: 40 },
  faqBox: { marginTop: 28, gap: 12 },

  item: { borderWidth: 1, borderColor: BORDER, borderRadius: 14, overflow: 'hidden' },
  itemOpen: { borderColor: GREEN },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, paddingHorizontal: 16 },
  headerOpen: { backgroundColor: BANNER_BG },
  question: { flex: 1, fontSize: 15, lineHeight: 22, fontFamily: 'Lexend_600SemiBold' },
  body: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 16 },
});