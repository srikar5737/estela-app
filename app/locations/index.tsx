import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { BrandHeader } from '@/components/brand/BrandHeader';
import { AppText } from '@/components/common/AppText';
import { FadeIn } from '@/components/common/FadeIn';
import { Icon } from '@/components/common/Icon';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SegmentedTabs } from '@/components/common/SegmentedTabs';
import { EmptyState } from '@/components/common/States';
import { Touchable } from '@/components/common/Touchable';
import { LocationCard } from '@/components/locations/LocationCard';
import { SimulatedMap } from '@/components/locations/SimulatedMap';
import { LOCATIONS } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { DEMO_LOCATIONS } from '@/data/locations';
import { useAppointments } from '@/hooks/AppointmentProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { minTouchTarget, radius, space } from '@/theme/tokens';
import { type } from '@/theme/typography';

type Filter = 'all' | 'open' | 'walk_ins';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open now' },
  { id: 'walk_ins', label: 'Walk-ins' },
];

/**
 * Find an ESTELA location.
 *
 * The list is the primary interface and the map is a visual aid on top of it —
 * that ordering is deliberate, since the map is illustrative and cannot be read
 * by a screen reader.
 */
export default function LocationsRoute() {
  const router = useRouter();
  const { palette } = useTheme();
  const { startBooking } = useAppointments();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [focused, setFocused] = useState(false);
  const [selectedId, setSelectedId] = useState<string | undefined>(DEMO_LOCATIONS[0]?.id);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return DEMO_LOCATIONS.filter((location) => {
      if (filter === 'open' && location.status !== 'open') return false;
      if (filter === 'walk_ins' && !location.features.includes('walk_ins')) return false;
      if (!needle) return true;
      return [location.name, location.city, location.region, location.postalCode]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [query, filter]);

  const book = (locationId: string) => {
    startBooking(locationId);
    router.push(ROUTES.booking.service);
  };

  return (
    <ScreenContainer>
      <BrandHeader
        title={LOCATIONS.title}
        showBack
        right={
          <Touchable
            onPress={() => setFilter(filter === 'all' ? 'open' : 'all')}
            pressScale={0.94}
            focusRadius={radius.pill}
            style={[styles.filterButton, { borderColor: palette.border }]}
            accessibilityRole="button"
            accessibilityLabel={LOCATIONS.filter}
          >
            <Icon name="sliders" size={19} color={palette.ink} />
          </Touchable>
        }
      />

      <View
        style={[
          styles.search,
          {
            backgroundColor: palette.surface,
            borderColor: focused ? palette.accent : palette.border,
            borderWidth: focused ? 1.5 : StyleSheet.hairlineWidth,
          },
        ]}
      >
        <Icon name="search" size={17} color={palette.inkMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={LOCATIONS.searchPlaceholder}
          placeholderTextColor={palette.inkMuted}
          style={[type.body, styles.input, { color: palette.ink }]}
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel={LOCATIONS.searchPlaceholder}
        />
        {query.length > 0 ? (
          <Touchable
            onPress={() => setQuery('')}
            pressScale={0.9}
            focusRadius={radius.pill}
            accessibilityRole="button"
            accessibilityLabel={LOCATIONS.clearSearch}
          >
            <Icon name="x" size={17} color={palette.inkMuted} />
          </Touchable>
        ) : null}
      </View>

      <View style={styles.filters}>
        <SegmentedTabs options={FILTERS} value={filter} onChange={setFilter} variant="pill" />
      </View>

      <View style={styles.map}>
        <SimulatedMap
          locations={visible}
          selectedId={selectedId}
          onSelect={(id) => {
            setSelectedId(id);
            router.push(ROUTES.location(id));
          }}
        />
      </View>

      <AppText variant="title3" style={styles.listTitle}>
        {LOCATIONS.nearYou}
      </AppText>

      {visible.length === 0 ? (
        <EmptyState
          icon="map-pin"
          title={LOCATIONS.emptyTitle}
          body={LOCATIONS.emptyBody}
          actionLabel={LOCATIONS.clearSearch}
          onAction={() => {
            setQuery('');
            setFilter('all');
          }}
        />
      ) : (
        <View style={styles.list}>
          {visible.map((location, index) => (
            <FadeIn key={location.id} delay={index * 50}>
              <LocationCard
                location={location}
                highlighted={location.id === selectedId}
                onPress={() => router.push(ROUTES.location(location.id))}
                onBook={() => book(location.id)}
              />
            </FadeIn>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  filterButton: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: minTouchTarget + 4,
    marginTop: space[4],
    paddingHorizontal: space[4],
    borderRadius: radius.lg,
  },
  input: {
    flex: 1,
    paddingVertical: space[3],
    outlineWidth: 0,
  },
  filters: {
    marginTop: space[3],
  },
  map: {
    marginTop: space[4],
  },
  listTitle: {
    marginTop: space[6],
    marginBottom: space[3],
  },
  list: {
    gap: space[3],
  },
});
