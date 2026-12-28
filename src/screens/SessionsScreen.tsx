import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FilterChip } from '@/components/FilterChip';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { AppTabParamList, RootStackParamList } from '@/navigation/types';
import { getCurrentCoords } from '@/services/device';
import { useFilterStore } from '@/store/useFilterStore';
import { Category, TutorSession } from '@/types/tutoring';
import { distanceM } from '@/utils/distance';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList>
>;

const CATEGORIES: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export function SessionsScreen({ navigation }: Props) {
  const query = useFilterStore((s) => s.query);
  const category = useFilterStore((s) => s.category);
  const setQuery = useFilterStore((s) => s.setQuery);
  const setCategory = useFilterStore((s) => s.setCategory);
  const clearFilters = useFilterStore((s) => s.clearFilters);

  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const { data: sessions = [], isLoading, isError, error, refetch, isRefetching } = useSessions();
  const { data: bookings = [] } = useBookings();

  const handleToggleNearest = async () => {
    if (userCoords) {
      setUserCoords(null);
      return;
    }
    const loc = await getCurrentCoords();
    if (loc.permission !== 'granted' || !loc.coords) {
      Alert.alert('Location Needed', 'Allow location access to sort by nearest room.');
      return;
    }
    setUserCoords(loc.coords);
  };

  const bookedIds = useMemo(() => new Set(bookings.map((b) => b.session_id)), [bookings]);

  const bookedSessions = useMemo(
    () => sessions.filter((s) => bookedIds.has(s.id)),
    [sessions, bookedIds]
  );

  const filtered = useMemo(() => {
    const base = filterSessions(sessions, query, category);
    if (!userCoords) return base;
    return [...base].sort(
      (a, b) =>
        distanceM(userCoords.latitude, userCoords.longitude, a.lat, a.lng) -
        distanceM(userCoords.latitude, userCoords.longitude, b.lat, b.lng)
    );
  }, [sessions, query, category, userCoords]);

  const handleOpenSession = useCallback(
    (sessionId: number) => navigation.navigate('SessionDetails', { sessionId }),
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: TutorSession }) => {
      const isBooked = bookedIds.has(item.id);
      const conflict = !isBooked && hasConflict(item, bookedSessions) !== null;
      return (
        <SessionCard
          session={item}
          booked={isBooked}
          conflict={conflict}
          onPress={handleOpenSession}
        />
      );
    },
    [bookedIds, bookedSessions, handleOpenSession]
  );

  if (isLoading) return <StatusView loading />;
  if (isError) {
    return (
      <StatusView
        error={error instanceof Error ? error.message : 'Failed to load sessions.'}
        onRetry={refetch}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search subject or tutor"
          placeholderTextColor="#94A3B8"
          value={query}
          onChangeText={setQuery}
        />
        {(query !== '' || category !== 'All') && (
          <Pressable onPress={clearFilters} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((cat) => (
            <FilterChip
              key={cat}
              label={cat}
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshing={isRefetching}
        onRefresh={refetch}
        ListHeaderComponent={
          <View style={styles.headerBar}>
            <Text style={styles.countHeader}>
              {filtered.length} {filtered.length === 1 ? 'session' : 'sessions'} this week
            </Text>
            <Pressable onPress={handleToggleNearest}>
              <Text style={styles.sortLink}>
                {userCoords ? 'Nearest first: ON' : 'Sort: Nearest first'}
              </Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={<StatusView emptyMessage="No sessions match your search." />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  searchRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 14, gap: 8 },
  searchInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    color: '#0F172A',
  },
  clearBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  clearText: { color: '#1E1B4B', fontWeight: '700', fontSize: 14 },
  chipsRow: { paddingHorizontal: 16, paddingVertical: 12 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  countHeader: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  sortLink: { fontSize: 13, fontWeight: '700', color: '#1E1B4B' },
});