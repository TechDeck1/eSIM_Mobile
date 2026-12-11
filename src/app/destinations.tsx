import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  useWindowDimensions,
  LayoutChangeEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { getCountries, searchDestinations } from '@/services/countryService';
import type { Country, DestinationSearchResult } from '@/types/country';
import { countryImageUrl, countrySlug } from '@/utils/country';

// Same flag artwork as the web (the flag-icons library), 4:3 SVG
const FLAG_URL = 'https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/flags/4x3';

// Same colors as the web SCSS
const C = {
  green: '#16a34a',
  textDark: '#000000',
  textLight: '#666666',
  textMuted: '#999999',
  border: '#e5e5e5',
  bgLight: '#f9f9f9',
  white: '#ffffff',
};

// Same breakpoints as the web SCSS
const BP_MOBILE = 480;
const BP_TABLET = 768;
const BP_DESKTOP = 1024;
const BP_WIDE = 1600;

const ALL = 'All Destinations';
const POPULAR = 'Popular Destinations';
const FILTERS = [ALL, POPULAR];

const POPULAR_COUNTRY_NAMES = new Set([
  'united kingdom', 'usa', 'united states', 'australia', 'france', 'switzerland',
  'canada', 'singapore', 'united arab emirates', 'thailand', 'india',
  'japan', 'italy', 'spain', 'germany', 'turkey', 'indonesia',
  'mexico', 'malaysia', 'vietnam', 'south korea', 'saudi arabia',
]);

/** Regions send a list ("au,cn,hk"), so only a single 2-letter code gets a flag. */
function toFlagUrl(iso2?: string | null): string | null {
  const code = iso2?.trim().toLowerCase();
  return code && /^[a-z]{2}$/.test(code) ? `${FLAG_URL}/${code}.svg` : null;
}

function getLayout(width: number) {
  const isMobile = width <= BP_MOBILE;
  const isTablet = width <= BP_TABLET;

  let columns = 5;
  if (isMobile) columns = 1;
  else if (isTablet) columns = 2;
  else if (width <= BP_DESKTOP) columns = 3;
  else if (width <= BP_WIDE) columns = 4;

  return {
    isTablet,
    columns,
    gridPadding: isMobile ? 16 : isTablet ? 24 : 40,
    gap: isMobile ? 12 : isTablet ? 16 : 20,
    sidePadding: isTablet ? 24 : 40,
    cardHeight: isTablet ? 240 : 280,
    cardRadius: isTablet ? 12 : 16,
  };
}

function Flag({ iso2, compact }: { iso2?: string; compact: boolean }) {
  const [failed, setFailed] = useState(false);
  const uri = toFlagUrl(iso2);
  const size = compact ? s.flagCompact : s.flag;

  if (!uri || failed) {
    return (
      <View style={[size, s.flagFallback]}>
        <Ionicons name="globe-outline" size={18} color={C.white} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={size}
      contentFit="cover"
      cachePolicy="memory-disk"
      onError={() => setFailed(true)}
    />
  );
}

type CardProps = {
  country: Country;
  displayName?: string;
  width: number;
  height: number;
  radius: number;
  compact: boolean;
  onPress: () => void;
};

function CountryCard({ country, displayName = country.countryName, width, height, radius, compact, onPress }: CardProps) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const photo = countryImageUrl(country.countryImage);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${displayName} eSIM plans`}
      style={({ pressed }) => [
        s.cardShadow,
        { width, height, borderRadius: radius },
        pressed && s.cardPressed,
      ]}
    >
      {({ pressed }) => (
        <View style={[s.card, { borderRadius: radius }]}>
          {/* Background photo (CSS: background-size cover, position center) */}
          {photo && !photoFailed ? (
            <Image
              source={{ uri: photo }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              contentPosition="center"
              cachePolicy="memory-disk"
              transition={200}
              onError={() => setPhotoFailed(true)}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, s.photoFallback]} />
          )}

          {/* .image-scrim */}
          <LinearGradient
            colors={
              pressed
                ? ['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.4)']
                : ['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.3)']
            }
            style={StyleSheet.absoluteFill}
          />

          {/* .card-image-top */}
          <View style={[s.cardTop, compact && s.cardTopCompact]}>
            <Flag iso2={country.isO2Code ?? country.iso2Code} compact={compact} />
            <Text style={[s.countryName, compact && s.countryNameCompact]} numberOfLines={2}>
              {displayName}
            </Text>
          </View>

          {/* .card-footer */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.6)']}
            style={[s.cardFooter, compact && s.cardFooterCompact]}
          >
            <Text style={[s.countryCode, compact && s.countryCodeCompact]}>
              {country.countryCode}
            </Text>
            <View style={s.goArrow}>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={C.white}
                style={pressed ? s.arrowPressed : undefined}
              />
            </View>
          </LinearGradient>
        </View>
      )}
    </Pressable>
  );
}

type DestinationCardItem = {
  key: string;
  country: Country;
  displayName: string;
  routeCountryName: string;
};

export default function DestinationsScreen() {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const [listWidth, setListWidth] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeFilter, setActiveFilter] = useState(ALL);
  const [countries, setCountries] = useState<Country[]>([]);
  const [searchResults, setSearchResults] = useState<DestinationSearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getCountries()
      .then((data) => {
        if (cancelled) return;
        setCountries(data.filter((country) => country.productExists));
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const term = searchTerm.trim();
    if (term.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError(false);
      return;
    }

    let cancelled = false;
    setSearchResults([]);
    setSearchLoading(true);
    setSearchError(false);
    const timeout = setTimeout(() => {
      searchDestinations(term)
        .then((results) => { if (!cancelled) setSearchResults(results); })
        .catch(() => {
          if (!cancelled) {
            setSearchResults([]);
            setSearchError(true);
          }
        })
        .finally(() => { if (!cancelled) setSearchLoading(false); });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [searchTerm]);

  const filteredDestinations = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (term.length >= 2) {
      return searchResults
        .filter((result) => result.productExists)
        .filter((result) => activeFilter === ALL || POPULAR_COUNTRY_NAMES.has(result.country.toLowerCase()))
        .map((result, index): DestinationCardItem => {
          const country = countries.find((item) =>
            item.countryName.toLowerCase() === result.country.toLowerCase() ||
            (!!result.countryCode && (item.iso2Code?.toLowerCase() === result.countryCode.toLowerCase() || item.countryCode.toLowerCase() === result.countryCode.toLowerCase())),
          ) ?? {
            countryId: 0,
            countryName: result.country,
            countryCode: result.countryCode ?? '',
            iso2Code: result.countryCode ?? undefined,
            productExists: true,
          };

          return {
            key: `${result.city ?? 'country'}-${result.countryCode ?? result.country}-${index}`,
            country,
            displayName: result.displayName,
            routeCountryName: result.country,
          };
        });
    }

    return countries
      .filter((country) => activeFilter === ALL || POPULAR_COUNTRY_NAMES.has(country.countryName.toLowerCase()))
      .sort((a, b) => a.countryName.localeCompare(b.countryName))
      .map((country) => ({
        key: `country-${country.countryId}`,
        country,
        displayName: country.countryName,
        routeCountryName: country.countryName,
      }));
  }, [countries, searchResults, activeFilter, searchTerm]);

  // Breakpoints follow the screen width; card width follows the real list width
  const layout = getLayout(windowWidth);
  const { isTablet, columns, gridPadding, gap, sidePadding, cardHeight, cardRadius } = layout;
  const availableWidth = listWidth || windowWidth;
  const cardWidth = Math.floor(
    (availableWidth - gridPadding * 2 - gap * (columns - 1)) / columns,
  );

  const onLayout = (e: LayoutChangeEvent) => setListWidth(e.nativeEvent.layout.width);

  const renderItem = useCallback(
    ({ item }: { item: DestinationCardItem }) => (
      // With one column there is no row wrapper, so the side padding goes here
      <View style={columns === 1 && { paddingHorizontal: gridPadding }}>
        <CountryCard
          country={item.country}
          displayName={item.displayName}
          width={cardWidth}
          height={cardHeight}
          radius={cardRadius}
          compact={isTablet}
          onPress={() => router.push(`/travel-esim-${countrySlug(item.routeCountryName)}` as never)}
        />
      </View>
    ),
    [columns, gridPadding, cardWidth, cardHeight, cardRadius, isTablet, router],
  );

  // Passed as an element (not a component) so the search box keeps focus while typing
  const header = (
    <View>
      {/* .destinations-header */}
      <View style={[s.hero, isTablet ? s.heroCompact : s.heroWide]}>
        <View style={!isTablet && s.heroColumn}>
          <Text style={[s.h1, isTablet && s.h1Compact]}>
            Stay Connected{'\n'}
            <Text style={s.accent}>in 200+</Text> Destinations
          </Text>
          <Text style={[s.lead, isTablet && s.leadCompact]}>
            Choose your destination and get started with affordable eSIM plans in minutes.
          </Text>
        </View>
        {!isTablet && (
          <View style={s.heroColumn}>
            <Image
              source={require('@/assets/images/global.png')}
              style={s.heroImage}
              contentFit="contain"
            />
          </View>
        )}
      </View>

      {/* .controls-bar */}
      <View style={[s.controls, isTablet ? s.controlsCompact : s.controlsWide]}>
        <View
          style={[s.search, !isTablet && s.searchWide, searchFocused && s.searchFocused]}
        >
          <Ionicons name="search-outline" size={19} color={C.textMuted} />
          <TextInput
            style={s.searchInput}
            placeholder="Search a country or destination"
            placeholderTextColor={C.textMuted}
            value={searchTerm}
            onChangeText={setSearchTerm}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
          />
        </View>

        <View style={s.tabs} accessibilityRole="tablist">
          {FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[s.tab, active && s.tabActive]}
              >
                <Text style={[s.tabText, active && s.tabTextActive]}>{filter}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* .section-label */}
      <Text
        style={[
          s.sectionLabel,
          isTablet && s.sectionLabelCompact,
          { paddingHorizontal: sidePadding },
        ]}
      >
        {activeFilter}
      </Text>
    </View>
  );

  let emptyView;
  if (searchLoading) {
    emptyView = (
      <View style={s.state}>
        <Text style={s.stateText}>Searching destinationsâ€¦</Text>
      </View>
    );
  } else if (loading) {
    emptyView = (
      <View style={s.state}>
        <Text style={s.stateText}>Loading destinations…</Text>
      </View>
    );
  } else {
    const message = searchError
      ? "We couldn't search destinations right now. Please try again."
      : loadError
      ? "We couldn't load destinations right now. Please try again shortly."
      : searchTerm
        ? `No destinations match "${searchTerm}". Try another city or country name.`
        : 'No destinations in this category yet.';
    emptyView = (
      <View style={[s.state, s.emptyBox, { marginHorizontal: sidePadding }]}>
        <Text style={s.stateText}>{message}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <NavBar />
      <FlatList
        // FlatList needs a new key when the column count changes (rotation, tablets)
        key={`grid-${columns}`}
        onLayout={onLayout}
        data={filteredDestinations}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { gap, paddingHorizontal: gridPadding } : undefined}
        ItemSeparatorComponent={() => <View style={{ height: gap }} />}
        contentContainerStyle={{ paddingBottom: isTablet ? 24 : 40 }}
        ListHeaderComponent={header}
        ListEmptyComponent={emptyView}
        ListFooterComponent={<Footer />}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        windowSize={7}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.white },

  // Hero
  hero: { backgroundColor: C.white },
  heroWide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 60,
    paddingVertical: 60,
    paddingHorizontal: 150,
  },
  heroCompact: { paddingVertical: 40, paddingHorizontal: 24 },
  heroColumn: { flex: 1 },
  heroImage: { width: '100%', height: 320 },
  h1: {
    fontSize: 60,
    lineHeight: 72,
    letterSpacing: -0.5,
    fontFamily: 'Lexend_600SemiBold',
    color: C.textDark,
    marginBottom: 20,
  },
  h1Compact: { fontSize: 36, lineHeight: 44 },
  accent: { color: C.green },
  lead: {
    fontSize: 20,
    lineHeight: 32,
    maxWidth: 450,
    fontFamily: 'Lexend_500Medium',
    color: C.textLight,
  },
  leadCompact: { fontSize: 15, lineHeight: 24 },

  // Search and filters
  controls: { backgroundColor: C.white },
  controlsWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 24,
    paddingVertical: 32,
    paddingHorizontal: 40,
  },
  controlsCompact: { gap: 16, paddingVertical: 20, paddingHorizontal: 24 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 24,
    backgroundColor: C.white,
  },
  searchWide: { flexGrow: 1, flexBasis: 320, maxWidth: 800 },
  searchFocused: { borderColor: C.green },
  searchInput: {
    flex: 1,
    height: '100%',
    padding: 0,
    fontSize: 14,
    fontFamily: 'Lexend_500Medium',
    color: C.textDark,
  },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 24,
    backgroundColor: C.white,
  },
  tabActive: { backgroundColor: C.green, borderColor: C.green },
  tabText: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: C.textDark },
  tabTextActive: { color: C.white },

  sectionLabel: {
    fontSize: 18,
    paddingBottom: 20,
    fontFamily: 'Lexend_600SemiBold',
    color: C.green,
  },
  sectionLabelCompact: { fontSize: 16, paddingBottom: 16 },

  // Card
  cardShadow: {
    backgroundColor: C.bgLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardPressed: { transform: [{ scale: 0.98 }] },
  card: { flex: 1, overflow: 'hidden', justifyContent: 'space-between' },
  photoFallback: { backgroundColor: '#9ca3af' },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  cardTopCompact: { gap: 10, padding: 12 },
  flag: { width: 32, height: 24, borderRadius: 2 },
  flagCompact: { width: 28, height: 21, borderRadius: 2 },
  flagFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  countryName: {
    flex: 1,
    fontSize: 18,
    lineHeight: 22,
    fontFamily: 'Lexend_600SemiBold',
    color: C.white,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  countryNameCompact: { fontSize: 16, lineHeight: 20 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: 16,
  },
  cardFooterCompact: { padding: 12 },
  countryCode: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: C.white },
  countryCodeCompact: { fontSize: 13 },
  goArrow: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  arrowPressed: { transform: [{ translateX: 3 }] },

  // Loading / empty / error
  state: { paddingVertical: 40, paddingHorizontal: 24, alignItems: 'center' },
  emptyBox: { backgroundColor: C.bgLight, borderRadius: 12 },
  stateText: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    fontFamily: 'Lexend_500Medium',
    color: C.textLight,
  },
});
