import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { BlogPost, blogExcerpt, blogImageUrl, formatBlogDate, getBlogPage } from '@/api/blogs';

const GREEN = '#08794f';
const INK = '#17392e';
const MUTED = '#62716c';
const PAGE_SIZE = 9;

export default function BlogsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 3 : width >= 620 ? 2 : 1;
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const loadPage = useCallback(async (page: number, refresh = false) => {
    setError(false);
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const result = await getBlogPage(page, PAGE_SIZE);
      setPosts(result.items ?? []);
      setTotalPages(Math.max(1, result.totalPages ?? Math.ceil((result.totalCount ?? 0) / PAGE_SIZE)));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void loadPage(1); }, [loadPage]);

  const changePage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === pageNumber) return;
    setPageNumber(nextPage);
    void loadPage(nextPage);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <NavBar />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadPage(pageNumber, true)} tintColor={GREEN} />}
      >
        <View style={styles.hero}>
          <View style={styles.heroInner}>
            <Text style={styles.eyebrow}>THE eSIMIFY JOURNAL</Text>
            <Text style={styles.heroTitle}>Travel smarter, wherever you go.</Text>
            <Text style={styles.heroDescription}>Guides, inspiration, and practical tips for staying connected around the world.</Text>
          </View>
        </View>

        <View style={[styles.content, width >= 900 && styles.contentWide]}>
          <Text style={styles.sectionTitle}>Latest articles</Text>
          {loading ? (
            <View style={styles.state}><ActivityIndicator color={GREEN} /><Text style={styles.stateText}>Loading articles…</Text></View>
          ) : error ? (
            <View style={styles.state}>
              <Text style={styles.stateText}>We couldn’t load the articles.</Text>
              <Pressable onPress={() => void loadPage(pageNumber)} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable>
            </View>
          ) : posts.length === 0 ? (
            <View style={styles.state}><Text style={styles.stateText}>No articles have been published yet. Please check back soon.</Text></View>
          ) : (
            <View style={styles.grid}>
              {posts.map((post) => {
                const image = blogImageUrl(post.imagePath);
                return (
                  <Pressable
                    key={post.id}
                    onPress={() => router.push(`/blogs/${post.id}`)}
                    accessibilityRole="link"
                    accessibilityLabel={`Read ${post.title}`}
                    style={({ pressed }) => [styles.card, { width: columns === 1 ? '100%' : `${100 / columns - 2}%` }, pressed && styles.cardPressed]}
                  >
                    {image ? <Image source={{ uri: image }} style={styles.cardImage} resizeMode="cover" /> : (
                      <View style={[styles.cardImage, styles.imagePlaceholder]}><Text style={styles.placeholderText}>eSIMIFY</Text></View>
                    )}
                    <View style={styles.cardBody}>
                      <View style={styles.meta}>
                        {!!post.publishedDate && <Text style={styles.metaText}>{formatBlogDate(post.publishedDate)}</Text>}
                        {!!post.author && <Text style={styles.metaText}>{post.author}</Text>}
                      </View>
                      <Text style={styles.cardTitle} numberOfLines={3}>{post.title}</Text>
                      <Text style={styles.excerpt} numberOfLines={4}>{blogExcerpt(post.content)}</Text>
                      <View style={styles.readLink}><Text style={styles.readText}>Read article</Text><Ionicons name="arrow-forward" size={16} color={GREEN} /></View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          {!loading && !error && totalPages > 1 && (
            <View style={styles.pagination}>
              <Pressable disabled={pageNumber === 1} onPress={() => changePage(pageNumber - 1)} style={[styles.pageButton, pageNumber === 1 && styles.disabled]}><Text style={styles.pageButtonText}>Previous</Text></Pressable>
              <Text style={styles.pageLabel}>Page {pageNumber} of {totalPages}</Text>
              <Pressable disabled={pageNumber === totalPages} onPress={() => changePage(pageNumber + 1)} style={[styles.pageButton, pageNumber === totalPages && styles.disabled]}><Text style={styles.pageButtonText}>Next</Text></Pressable>
            </View>
          )}
        </View>
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f7f9f8' },
  hero: { backgroundColor: '#07513b', paddingHorizontal: 22, paddingVertical: 54 },
  heroInner: { width: '100%', maxWidth: 1160, alignSelf: 'center' },
  eyebrow: { color: '#a8e4c9', fontSize: 11, letterSpacing: 2, fontFamily: 'Lexend_600SemiBold', marginBottom: 13 },
  heroTitle: { color: '#fff', fontSize: 36, lineHeight: 43, fontFamily: 'Lexend_600SemiBold', maxWidth: 680 },
  heroDescription: { color: '#e4f4ec', fontSize: 15, lineHeight: 23, fontFamily: 'Lexend_500Medium', marginTop: 14, maxWidth: 620 },
  content: { width: '100%', paddingHorizontal: 18, paddingTop: 30, paddingBottom: 42, alignSelf: 'center' },
  contentWide: { maxWidth: 1200, paddingHorizontal: 24, paddingTop: 44 },
  sectionTitle: { color: INK, fontSize: 21, fontFamily: 'Lexend_600SemiBold', marginBottom: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 18 },
  card: { overflow: 'hidden', borderWidth: 1, borderColor: '#e3eae6', borderRadius: 14, backgroundColor: '#fff', marginBottom: 2 },
  cardPressed: { opacity: 0.85 },
  cardImage: { width: '100%', height: 205, backgroundColor: '#e7f1ec' },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#d8efe1' },
  placeholderText: { color: '#138158', fontSize: 20, letterSpacing: 2, fontFamily: 'Lexend_600SemiBold' },
  cardBody: { padding: 18 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metaText: { color: '#71817b', fontSize: 11, fontFamily: 'Lexend_500Medium' },
  cardTitle: { color: INK, fontSize: 18, lineHeight: 25, fontFamily: 'Lexend_600SemiBold', marginTop: 11 },
  excerpt: { color: MUTED, fontSize: 13, lineHeight: 21, fontFamily: 'Lexend_500Medium', marginTop: 9 },
  readLink: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 15 },
  readText: { color: GREEN, fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  state: { minHeight: 190, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  stateText: { color: MUTED, textAlign: 'center', fontSize: 14, lineHeight: 21, fontFamily: 'Lexend_500Medium' },
  retry: { padding: 8 },
  retryText: { color: GREEN, textDecorationLine: 'underline', fontFamily: 'Lexend_600SemiBold' },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 14, marginTop: 26 },
  pageButton: { paddingVertical: 10, paddingHorizontal: 13, borderWidth: 1, borderColor: '#cbd8d1', borderRadius: 8, backgroundColor: '#fff' },
  pageButtonText: { color: INK, fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  pageLabel: { color: MUTED, fontSize: 12, fontFamily: 'Lexend_500Medium' },
  disabled: { opacity: 0.45 },
});
