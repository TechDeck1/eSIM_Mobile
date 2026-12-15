import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { HtmlContent } from '@/components/HtmlContent';
import { BlogPost, blogImageUrl, formatBlogDate, getBlogPost } from '@/api/blogs';

const GREEN = '#08794f';

export default function BlogDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const id = Number(params.id);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    if (!Number.isInteger(id) || id < 1) {
      setPost(null);
      setLoading(false);
      return () => { active = false; };
    }
    getBlogPost(id).then((result) => { if (active) setPost(result); })
      .catch(() => { if (active) setPost(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const openLink = (url: string) => { void Linking.openURL(url).catch(() => {}); };
  const image = blogImageUrl(post?.imagePath);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <NavBar />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <Pressable onPress={() => router.push('/blogs')} style={styles.back} accessibilityRole="link">
            <Ionicons name="arrow-back" size={17} color={GREEN} /><Text style={styles.backText}>All articles</Text>
          </Pressable>
          {loading ? (
            <View style={styles.state}><ActivityIndicator color={GREEN} /><Text style={styles.stateText}>Loading article…</Text></View>
          ) : !post ? (
            <View style={styles.state}>
              <Text style={styles.missingTitle}>Article not found</Text>
              <Text style={styles.stateText}>This article may have been removed or the link may be incorrect.</Text>
              <Pressable onPress={() => router.push('/blogs')} style={styles.back}><Text style={styles.backText}>Browse all articles</Text></Pressable>
            </View>
          ) : (
            <View style={styles.article}>
              <View style={styles.meta}>
                {!!post.publishedDate && <Text style={styles.metaText}>{formatBlogDate(post.publishedDate)}</Text>}
                {!!post.author && <Text style={styles.metaText}>By {post.author}</Text>}
              </View>
              <Text style={styles.title} accessibilityRole="header">{post.title}</Text>
              {!!post.tags && (
                <View style={styles.tags}>{post.tags.split(',').map((tag) => tag.trim()).filter(Boolean).map((tag) => (
                  <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>
                ))}</View>
              )}
              {!!image && <Image source={{ uri: image }} style={styles.image} contentFit="cover" />}
              <HtmlContent html={post.content ?? ''} color="#53635c" strongColor="#17392e" linkColor={GREEN} onLinkPress={openLink} />
              <Pressable onPress={() => router.push('/blogs')} style={[styles.back, styles.bottomBack]}>
                <Ionicons name="arrow-back" size={17} color={GREEN} /><Text style={styles.backText}>Back to all articles</Text>
              </Pressable>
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
  container: { width: '100%', maxWidth: 900, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 22, paddingBottom: 34 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingVertical: 8 },
  backText: { color: GREEN, fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  state: { minHeight: 260, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  stateText: { color: '#66756f', textAlign: 'center', fontSize: 14, lineHeight: 21, fontFamily: 'Lexend_500Medium' },
  missingTitle: { color: '#17392e', fontSize: 25, fontFamily: 'Lexend_600SemiBold' },
  article: { marginTop: 14, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#e3eae6', backgroundColor: '#fff' },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  metaText: { color: '#71817b', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  title: { color: '#17392e', fontSize: 28, lineHeight: 36, fontFamily: 'Lexend_600SemiBold', marginTop: 12, marginBottom: 14 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tag: { borderRadius: 20, paddingHorizontal: 11, paddingVertical: 6, backgroundColor: '#eaf5ee' },
  tagText: { color: GREEN, fontSize: 11, fontFamily: 'Lexend_600SemiBold' },
  image: { width: '100%', aspectRatio: 1.65, borderRadius: 12, marginBottom: 22, backgroundColor: '#e7f1ec' },
  bottomBack: { marginTop: 24, paddingTop: 17, borderTopWidth: 1, borderTopColor: '#eaece9' },
});
